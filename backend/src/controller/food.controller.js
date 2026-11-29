const foodModel = require("../models/food.model");
const likeModel = require("../models/likes.model");
const saveModel = require("../models/save.model");
const commentModel = require("../models/comment.model");
const storageService = require("../services/storage.service");
const { ApiError, asyncHandler, assertId, isValidId, escapeRegex } = require("../utils/http");
const { validate, rules } = require("../validators");

const PARTNER_FIELDS = "name address";
const clampLimit = (v, def = 10, max = 30) => Math.min(Math.max(parseInt(v, 10) || def, 1), max);

const toPlain = (doc) => {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.fileId;
  return obj;
};

/** Adds isLiked / isSaved flags for the current user to a list of food docs. */
async function withViewerState(foods, user) {
  const items = foods.map(toPlain);
  if (!user || items.length === 0) {
    return items.map((f) => ({ ...f, isLiked: false, isSaved: false }));
  }
  const ids = items.map((f) => f._id);
  const [likes, saves] = await Promise.all([
    likeModel.find({ user: user._id, food: { $in: ids } }).select("food").lean(),
    saveModel.find({ user: user._id, food: { $in: ids } }).select("food").lean(),
  ]);
  const liked = new Set(likes.map((l) => String(l.food)));
  const saved = new Set(saves.map((s) => String(s.food)));
  return items.map((f) => ({
    ...f,
    isLiked: liked.has(String(f._id)),
    isSaved: saved.has(String(f._id)),
  }));
}

async function findOwnedFood(req) {
  const id = assertId(req.params.id, "food id");
  const food = await foodModel.findById(id).select("+fileId");
  if (!food) throw new ApiError(404, "Food item not found");
  if (String(food.foodPartner) !== String(req.foodPartner._id)) {
    throw new ApiError(403, "You can only manage your own food items");
  }
  return food;
}

const createFood = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Video file is required");
  const data = validate(req.body, rules.foodCreate);

  const { url, fileId } = await storageService.uploadFile(req.file);
  try {
    const food = await foodModel.create({
      ...data,
      video: url,
      fileId,
      foodPartner: req.foodPartner._id,
    });
    await food.populate("foodPartner", PARTNER_FIELDS);
    res.status(201).json({ message: "Food item created", food: toPlain(food) });
  } catch (err) {
    await storageService.deleteFile(fileId);
    throw err;
  }
});

/**
 * GET /api/food
 *   ?limit=10&cursor=<id|offset>&q=search&partner=<id>&category=x&sort=latest|popular
 * Latest uses _id keyset pagination; popular uses offset pagination.
 */
const getFoodItems = asyncHandler(async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const sort = req.query.sort === "popular" ? "popular" : "latest";
  const cursor = typeof req.query.cursor === "string" ? req.query.cursor : "";
  const filter = {};

  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: re }, { description: re }, { category: re }];
  }
  if (req.query.partner) filter.foodPartner = assertId(req.query.partner, "partner id");
  if (typeof req.query.category === "string" && req.query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(req.query.category.trim())}$`, "i");
  }

  let docs;
  let nextCursor = null;

  if (sort === "popular") {
    const offset = Math.max(parseInt(cursor, 10) || 0, 0);
    docs = await foodModel
      .find(filter)
      .sort({ likeCount: -1, _id: -1 })
      .skip(offset)
      .limit(limit + 1)
      .populate("foodPartner", PARTNER_FIELDS)
      .lean();
    if (docs.length > limit) nextCursor = String(offset + limit);
  } else {
    if (cursor) filter._id = { $lt: assertId(cursor, "cursor") };
    docs = await foodModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .populate("foodPartner", PARTNER_FIELDS)
      .lean();
    if (docs.length > limit) nextCursor = String(docs[limit - 1]._id);
  }

  const fooditems = await withViewerState(docs.slice(0, limit), req.user);
  res.json({ message: "Food fetched", fooditems, nextCursor });
});

const getCategories = asyncHandler(async (req, res) => {
  const rows = await foodModel.aggregate([
    { $match: { category: { $nin: [null, ""] } } },
    { $group: { _id: { $toLower: "$category" }, label: { $first: "$category" }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]);
  res.json({ categories: rows.map((r) => ({ name: r.label, count: r.count })) });
});

const getFoodById = asyncHandler(async (req, res) => {
  const id = assertId(req.params.id, "food id");
  const food = await foodModel.findById(id).populate("foodPartner", PARTNER_FIELDS).lean();
  if (!food) throw new ApiError(404, "Food item not found");
  const [item] = await withViewerState([food], req.user);
  res.json({ food: item });
});

const updateFood = asyncHandler(async (req, res) => {
  const food = await findOwnedFood(req);
  const data = validate(req.body, rules.foodUpdate);
  for (const [k, v] of Object.entries(data)) if (v !== undefined) food[k] = v;
  await food.save();
  await food.populate("foodPartner", PARTNER_FIELDS);
  res.json({ message: "Food item updated", food: toPlain(food) });
});

const deleteFood = asyncHandler(async (req, res) => {
  const food = await findOwnedFood(req);
  await Promise.all([
    likeModel.deleteMany({ food: food._id }),
    saveModel.deleteMany({ food: food._id }),
    commentModel.deleteMany({ food: food._id }),
  ]);
  await food.deleteOne();
  await storageService.deleteFile(food.fileId);
  res.json({ message: "Food item deleted" });
});

/**
 * Shared toggle for likes and saves. Relies on the unique (user, food) index so
 * concurrent double-taps cannot create duplicates or skew the counter.
 */
async function toggle(model, counter, req) {
  const foodId = String(req.body?.foodId ?? req.params.id ?? "");
  if (!isValidId(foodId)) throw new ApiError(400, "Invalid food id");
  if (!(await foodModel.exists({ _id: foodId }))) throw new ApiError(404, "Food item not found");

  const key = { user: req.user._id, food: foodId };
  const removed = await model.deleteOne(key);
  let active;
  if (removed.deletedCount) {
    await foodModel.updateOne(
      { _id: foodId, [counter]: { $gt: 0 } },
      { $inc: { [counter]: -1 } }
    );
    active = false;
  } else {
    try {
      await model.create(key);
      await foodModel.updateOne({ _id: foodId }, { $inc: { [counter]: 1 } });
    } catch (err) {
      if (err.code !== 11000) throw err; // a concurrent request already created it
    }
    active = true;
  }
  const food = await foodModel.findById(foodId).select(counter).lean();
  return { active, count: food?.[counter] ?? 0 };
}

const likeFood = asyncHandler(async (req, res) => {
  const { active, count } = await toggle(likeModel, "likeCount", req);
  res.status(active ? 201 : 200).json({
    message: active ? "Food liked" : "Food unliked",
    liked: active,
    likeCount: count,
  });
});

const saveFood = asyncHandler(async (req, res) => {
  const { active, count } = await toggle(saveModel, "savesCount", req);
  res.status(active ? 201 : 200).json({
    message: active ? "Food saved" : "Food removed from saved",
    saved: active,
    savesCount: count,
  });
});

const getSaveFood = asyncHandler(async (req, res) => {
  const saves = await saveModel
    .find({ user: req.user._id })
    .sort({ _id: -1 })
    .populate({ path: "food", populate: { path: "foodPartner", select: PARTNER_FIELDS } })
    .lean();

  // Drop saves whose food was deleted, and clean them up in the background.
  const orphaned = saves.filter((s) => !s.food).map((s) => s._id);
  if (orphaned.length) saveModel.deleteMany({ _id: { $in: orphaned } }).catch(() => {});

  const valid = saves.filter((s) => s.food);
  const foods = await withViewerState(
    valid.map((s) => s.food),
    req.user
  );
  const savedFoods = valid.map((s, i) => ({ _id: s._id, savedAt: s.createdAt, food: foods[i] }));
  res.json({ message: "Saved foods retrieved", savedFoods });
});

const recordView = asyncHandler(async (req, res) => {
  const id = assertId(req.params.id, "food id");
  await foodModel.updateOne({ _id: id }, { $inc: { viewCount: 1 } });
  res.status(204).end();
});

/* ---------- Comments ---------- */

const getComments = asyncHandler(async (req, res) => {
  const id = assertId(req.params.id, "food id");
  const limit = clampLimit(req.query.limit, 20, 50);
  const filter = { food: id };
  if (req.query.cursor) filter._id = { $lt: assertId(String(req.query.cursor), "cursor") };
  const docs = await commentModel
    .find(filter)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .populate("user", "fullName")
    .lean();
  const nextCursor = docs.length > limit ? String(docs[limit - 1]._id) : null;
  res.json({ comments: docs.slice(0, limit), nextCursor });
});

const addComment = asyncHandler(async (req, res) => {
  const id = assertId(req.params.id, "food id");
  const { text } = validate(req.body, rules.comment);
  if (!(await foodModel.exists({ _id: id }))) throw new ApiError(404, "Food item not found");
  const comment = await commentModel.create({ user: req.user._id, food: id, text });
  const food = await foodModel
    .findByIdAndUpdate(id, { $inc: { commentCount: 1 } }, { new: true })
    .select("commentCount")
    .lean();
  await comment.populate("user", "fullName");
  res.status(201).json({
    message: "Comment added",
    comment,
    commentCount: food?.commentCount ?? 0,
  });
});

const deleteComment = asyncHandler(async (req, res) => {
  const commentId = assertId(req.params.commentId, "comment id");
  const comment = await commentModel.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (String(comment.user) !== String(req.user._id)) {
    throw new ApiError(403, "You can only delete your own comments");
  }
  await comment.deleteOne();
  const food = await foodModel
    .findOneAndUpdate(
      { _id: comment.food, commentCount: { $gt: 0 } },
      { $inc: { commentCount: -1 } },
      { new: true }
    )
    .select("commentCount")
    .lean();
  res.json({ message: "Comment deleted", commentCount: food?.commentCount ?? 0 });
});

module.exports = {
  createFood,
  getFoodItems,
  getCategories,
  getFoodById,
  updateFood,
  deleteFood,
  likeFood,
  saveFood,
  getSaveFood,
  recordView,
  getComments,
  addComment,
  deleteComment,
};
