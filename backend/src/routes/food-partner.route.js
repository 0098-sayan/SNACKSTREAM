const express = require("express");
const foodPartnerController = require("../controller/food-partner.controller");
const { authAnyMiddleware, authFoodPartnerMiddleware } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/me", authFoodPartnerMiddleware, foodPartnerController.getMyProfile);
router.patch("/me", authFoodPartnerMiddleware, foodPartnerController.updateMyProfile);

/* /api/food-partner/:id — public store profile */
router.get("/:id", authAnyMiddleware, foodPartnerController.getFoodPartnerById);

module.exports = router;
