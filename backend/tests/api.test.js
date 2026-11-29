// Integration tests. Requires a running MongoDB; uses a throwaway database.
process.env.NODE_ENV = "test";
process.env.STORAGE_DRIVER = "local";
process.env.UPLOADS_DIR = require("path").join(require("os").tmpdir(), "snackstream-test-uploads");
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");

const TEST_DB = process.env.TEST_MONGODB_URI || "mongodb://localhost:27017/snackstream_test";

const app = require("../src/app");
const connectdb = require("../src/db/db");

const user = request.agent(app);
const user2 = request.agent(app);
const partner = request.agent(app);
const partner2 = request.agent(app);
const anon = request(app);

const fakeVideo = Buffer.from("00000020667479706d703432", "hex"); // tiny fake mp4 header

let foodId;
let partnerId;

before(async () => {
  await connectdb(TEST_DB);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

test("health check reports db connected", async () => {
  const res = await anon.get("/api/health").expect(200);
  assert.equal(res.body.db, "connected");
});

test("unknown routes return JSON 404", async () => {
  const res = await anon.get("/api/nope").expect(404);
  assert.match(res.body.message, /Route not found/);
});

test("user registration validates input", async () => {
  const res = await anon.post("/api/auth/user/register").send({ fullName: "A", email: "bad", password: "1" }).expect(400);
  assert.ok(res.body.errors.fullName && res.body.errors.email && res.body.errors.password);
});

test("user can register, duplicate is rejected, and /me works", async () => {
  const res = await user
    .post("/api/auth/user/register")
    .send({ fullName: "Test User", email: "User@Example.com", password: "secret123" })
    .expect(201);
  assert.equal(res.body.user.email, "user@example.com");
  assert.equal(res.body.user.password, undefined);
  const cookie = res.headers["set-cookie"][0];
  assert.match(cookie, /HttpOnly/);

  await anon
    .post("/api/auth/user/register")
    .send({ fullName: "Test User", email: "user@example.com", password: "secret123" })
    .expect(409);

  const me = await user.get("/api/auth/me").expect(200);
  assert.equal(me.body.type, "user");

  await user2
    .post("/api/auth/user/register")
    .send({ fullName: "Second User", email: "two@example.com", password: "secret123" })
    .expect(201);
});

test("login rejects bad credentials with 401", async () => {
  await anon.post("/api/auth/user/login").send({ email: "user@example.com", password: "wrong" }).expect(401);
  await anon.post("/api/auth/user/login").send({ email: "user@example.com", password: "secret123" }).expect(200);
});

test("food partner can register and login", async () => {
  const body = {
    name: "Spice Hub",
    contactName: "Asha",
    phone: "+91 9000000000",
    address: "12 MG Road, Bengaluru",
    email: "store@example.com",
    password: "secret123",
  };
  const res = await partner.post("/api/auth/food-partner/register").send(body).expect(201);
  partnerId = res.body.foodPartner._id;
  assert.equal(res.body.type, "foodPartner");
  await partner.post("/api/auth/food-partner/login").send({ email: body.email, password: body.password }).expect(200);

  await partner2
    .post("/api/auth/food-partner/register")
    .send({ ...body, name: "Other Store", email: "other@example.com" })
    .expect(201);
});

test("role checks: users cannot upload, partners cannot like", async () => {
  await user.post("/api/food").attach("video", fakeVideo, { filename: "a.mp4", contentType: "video/mp4" }).field("name", "X").expect(403);
  await anon.post("/api/food").expect(401);
  await partner.post("/api/food/like").send({ foodId: new mongoose.Types.ObjectId().toString() }).expect(403);
});

test("partner uploads a video (validation, file type)", async () => {
  await partner.post("/api/food").field("name", "No video").expect(400);
  await partner
    .post("/api/food")
    .field("name", "Text file")
    .attach("video", Buffer.from("hello"), { filename: "a.txt", contentType: "text/plain" })
    .expect(400);

  const res = await partner
    .post("/api/food")
    .field("name", "Paneer Wrap")
    .field("description", "Spicy and smoky")
    .field("price", "149")
    .field("category", "Wraps")
    .attach("Video", fakeVideo, { filename: "wrap.mp4", contentType: "video/mp4" })
    .expect(201);
  foodId = res.body.food._id;
  assert.equal(res.body.food.price, 149);
  assert.equal(res.body.food.fileId, undefined);
  assert.equal(res.body.food.foodPartner.name, "Spice Hub");

  // the stored file is served
  const path = new URL(res.body.food.video).pathname;
  await anon.get(path).expect(200);

  for (let i = 0; i < 3; i++) {
    await partner
      .post("/api/food")
      .field("name", `Dish ${i}`)
      .attach("video", fakeVideo, { filename: `d${i}.mp4`, contentType: "video/mp4" })
      .expect(201);
  }
});

test("feed is public, paginates, and searches", async () => {
  const page1 = await anon.get("/api/food?limit=3").expect(200);
  assert.equal(page1.body.fooditems.length, 3);
  assert.ok(page1.body.nextCursor);
  assert.equal(page1.body.fooditems[0].isLiked, false);
  const page2 = await anon.get(`/api/food?limit=3&cursor=${page1.body.nextCursor}`).expect(200);
  assert.equal(page2.body.fooditems.length, 1);
  assert.equal(page2.body.nextCursor, null);

  const search = await anon.get("/api/food?q=paneer").expect(200);
  assert.equal(search.body.fooditems.length, 1);
  const regexSafe = await anon.get("/api/food?q=" + encodeURIComponent("(.*")).expect(200);
  assert.equal(regexSafe.body.fooditems.length, 0);

  await anon.get("/api/food?cursor=notanid").expect(400);

  const cats = await anon.get("/api/food/categories").expect(200);
  assert.deepEqual(cats.body.categories, [{ name: "Wraps", count: 1 }]);
});

test("like toggles with accurate counts and viewer state", async () => {
  let res = await user.post("/api/food/like").send({ foodId }).expect(201);
  assert.deepEqual([res.body.liked, res.body.likeCount], [true, 1]);
  res = await user2.post("/api/food/like").send({ foodId }).expect(201);
  assert.equal(res.body.likeCount, 2);

  const feed = await user.get("/api/food?q=paneer").expect(200);
  assert.equal(feed.body.fooditems[0].isLiked, true);

  res = await user.post("/api/food/like").send({ foodId }).expect(200);
  assert.deepEqual([res.body.liked, res.body.likeCount], [false, 1]);

  await user.post("/api/food/like").send({ foodId: "bad" }).expect(400);
  await user.post("/api/food/like").send({ foodId: new mongoose.Types.ObjectId().toString() }).expect(404);

  // concurrent double-tap must not double count
  await Promise.all([1, 2, 3].map(() => user.post("/api/food/like").send({ foodId })));
  const { body } = await anon.get(`/api/food/${foodId}`).expect(200);
  const likes = await mongoose.model("like").countDocuments({ food: foodId });
  assert.equal(body.food.likeCount, likes);
});

test("saved list is empty (200) then contains the saved item", async () => {
  const empty = await user.get("/api/food/save").expect(200);
  assert.deepEqual(empty.body.savedFoods, []);
  const res = await user.post("/api/food/save").send({ foodId }).expect(201);
  assert.equal(res.body.savesCount, 1);
  const list = await user.get("/api/food/save").expect(200);
  assert.equal(list.body.savedFoods.length, 1);
  assert.equal(list.body.savedFoods[0].food.isSaved, true);
  assert.equal(list.body.savedFoods[0].food.foodPartner.name, "Spice Hub");
});

test("comments: add, list, delete own only", async () => {
  await anon.post(`/api/food/${foodId}/comments`).send({ text: "hi" }).expect(401);
  await user.post(`/api/food/${foodId}/comments`).send({ text: "   " }).expect(400);
  const c = await user.post(`/api/food/${foodId}/comments`).send({ text: "Looks delicious!" }).expect(201);
  assert.equal(c.body.commentCount, 1);
  assert.equal(c.body.comment.user.fullName, "Test User");

  const list = await anon.get(`/api/food/${foodId}/comments`).expect(200);
  assert.equal(list.body.comments.length, 1);

  await user2.delete(`/api/food/comments/${c.body.comment._id}`).expect(403);
  const del = await user.delete(`/api/food/comments/${c.body.comment._id}`).expect(200);
  assert.equal(del.body.commentCount, 0);
});

test("public partner profile includes stats, hides private fields from others", async () => {
  const res = await anon.get(`/api/food-partner/${partnerId}`).expect(200);
  assert.equal(res.body.foodPartner.stats.totalMeals, 4);
  assert.equal(res.body.foodPartner.email, undefined);
  assert.equal(res.body.foodPartner.phone, undefined);
  const own = await partner.get(`/api/food-partner/${partnerId}`).expect(200);
  assert.equal(own.body.foodPartner.email, "store@example.com");
  await anon.get("/api/food-partner/123").expect(400);
  await anon.get(`/api/food-partner/${new mongoose.Types.ObjectId()}`).expect(404);
});

test("partner can update profile and own food; not others'", async () => {
  const me = await partner.patch("/api/food-partner/me").send({ bio: "Best wraps in town" }).expect(200);
  assert.equal(me.body.foodPartner.bio, "Best wraps in town");
  const upd = await partner.patch(`/api/food/${foodId}`).send({ name: "Paneer Tikka Wrap" }).expect(200);
  assert.equal(upd.body.food.name, "Paneer Tikka Wrap");
  const num = await partner.patch(`/api/food/${foodId}`).send({ price: 199, category: "" }).expect(200);
  assert.equal(num.body.food.price, 199);
  assert.equal(num.body.food.category, "");
  await partner.patch(`/api/food/${foodId}`).send({ price: -5 }).expect(400);
  await partner2.patch(`/api/food/${foodId}`).send({ name: "Hijack" }).expect(403);
  await partner2.delete(`/api/food/${foodId}`).expect(403);
});

test("deleting food cascades likes, saves and comments", async () => {
  await user.post(`/api/food/${foodId}/comments`).send({ text: "bye" }).expect(201);
  await partner.delete(`/api/food/${foodId}`).expect(200);
  await anon.get(`/api/food/${foodId}`).expect(404);
  const saved = await user.get("/api/food/save").expect(200);
  assert.equal(saved.body.savedFoods.length, 0);
  assert.equal(await mongoose.model("comment").countDocuments({ food: foodId }), 0);
  assert.equal(await mongoose.model("like").countDocuments({ food: foodId }), 0);
});

test("logout clears the session", async () => {
  await user.post("/api/auth/logout").expect(200);
  const me = await user.get("/api/auth/me").expect(200);
  assert.equal(me.body.user, null);
  await user.get("/api/food/save").expect(401);
});

test("NoSQL operator payloads are rejected as invalid input", async () => {
  await anon.post("/api/auth/user/login").send({ email: { $gt: "" }, password: { $gt: "" } }).expect(400);
});

test("tampered token is rejected", async () => {
  await anon.get("/api/food/save").set("Cookie", "token=abc.def.ghi").expect(401);
});
