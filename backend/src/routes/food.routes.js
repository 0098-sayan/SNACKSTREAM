const express = require("express");
const foodController = require("../controller/food.controller");
const {
  authAnyMiddleware,
  authUserMiddleware,
  authFoodPartnerMiddleware,
} = require("../middlewares/auth.middleware");
const { videoUpload } = require("../middlewares/upload.middleware");

const router = express.Router();

// Feed & discovery (public; viewer state is added when logged in)
router.get("/", authAnyMiddleware, foodController.getFoodItems);
router.get("/categories", foodController.getCategories);

// Likes & saves (users)
router.post("/like", authUserMiddleware, foodController.likeFood);
router.post("/save", authUserMiddleware, foodController.saveFood);
router.get("/save", authUserMiddleware, foodController.getSaveFood);

// Comments
router.delete("/comments/:commentId", authUserMiddleware, foodController.deleteComment);
router.get("/:id/comments", foodController.getComments);
router.post("/:id/comments", authUserMiddleware, foodController.addComment);

// Views
router.post("/:id/view", foodController.recordView);

// Food CRUD (partners manage their own items)
router.post("/", authFoodPartnerMiddleware, videoUpload, foodController.createFood);
router.get("/:id", authAnyMiddleware, foodController.getFoodById);
router.patch("/:id", authFoodPartnerMiddleware, foodController.updateFood);
router.delete("/:id", authFoodPartnerMiddleware, foodController.deleteFood);

module.exports = router;
