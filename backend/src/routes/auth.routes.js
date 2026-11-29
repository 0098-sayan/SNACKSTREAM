const express = require("express");
const rateLimit = require("express-rate-limit");
const env = require("../config/env");
const authController = require("../controller/auth.controller");
const { authAnyMiddleware } = require("../middlewares/auth.middleware");

const router = express.Router();

// Throttle credential endpoints against brute force.
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again in a few minutes" },
  skip: () => env.isTest,
});

// User auth
router.post("/user/register", credentialLimiter, authController.registerUser);
router.post("/user/login", credentialLimiter, authController.loginUser);

// Food partner auth
router.post("/food-partner/register", credentialLimiter, authController.registerFoodPartner);
router.post("/food-partner/login", credentialLimiter, authController.loginFoodPartner);

// Logout (POST is preferred; GET kept for backwards compatibility)
router.post("/logout", authController.logout);
router.get("/user/logout", authController.logout);
router.get("/food-partner/logout", authController.logout);

// Current session
router.get("/me", authAnyMiddleware, authController.getMe);

module.exports = router;
