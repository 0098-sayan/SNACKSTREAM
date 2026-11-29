const foodPartnerModel = require("../models/foodpartner.model");
const foodModel = require("../models/food.model");
const { ApiError, asyncHandler, assertId } = require("../utils/http");
const { validate, rules } = require("../validators");

async function buildProfile(partner, { includePrivate = false } = {}) {
  const foodItems = await foodModel.find({ foodPartner: partner._id }).sort({ _id: -1 }).lean();
  const stats = foodItems.reduce(
    (acc, f) => {
      acc.totalLikes += f.likeCount || 0;
      acc.totalSaves += f.savesCount || 0;
      acc.totalComments += f.commentCount || 0;
      acc.totalViews += f.viewCount || 0;
      return acc;
    },
    { totalMeals: foodItems.length, totalLikes: 0, totalSaves: 0, totalComments: 0, totalViews: 0 }
  );
  return { ...partner.toPublic({ includePrivate }), stats, foodItems };
}

/** Public: anyone can view a store's profile. */
const getFoodPartnerById = asyncHandler(async (req, res) => {
  const id = assertId(req.params.id, "food partner id");
  const foodPartner = await foodPartnerModel.findById(id);
  if (!foodPartner) throw new ApiError(404, "Food partner not found");
  const isOwner = Boolean(req.foodPartner) && String(req.foodPartner._id) === id;
  res.json({
    message: "Food partner retrieved",
    foodPartner: await buildProfile(foodPartner, { includePrivate: isOwner }),
  });
});

const getMyProfile = asyncHandler(async (req, res) => {
  res.json({ foodPartner: await buildProfile(req.foodPartner, { includePrivate: true }) });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const data = validate(req.body, rules.partnerUpdate);
  for (const [k, v] of Object.entries(data)) if (v !== undefined) req.foodPartner[k] = v;
  await req.foodPartner.save();
  res.json({
    message: "Profile updated",
    foodPartner: req.foodPartner.toPublic({ includePrivate: true }),
  });
});

module.exports = { getFoodPartnerById, getMyProfile, updateMyProfile };
