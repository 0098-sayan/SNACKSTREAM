const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env"), quiet: true });

const NODE_ENV = process.env.NODE_ENV || "development";
const isProd = NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 3000;

let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (isProd) {
    throw new Error("JWT_SECRET must be set in production");
  }
  JWT_SECRET = "dev-only-insecure-secret";
  console.warn("[env] JWT_SECRET is not set, using an insecure development secret");
}

const imageKitConfigured = Boolean(
  process.env.IMAGE_KIT_PUBLIC_KEY &&
    process.env.IMAGE_KIT_PRIVATE_KEY &&
    process.env.IMAGE_KIT_URL_ENDPOINT
);

const env = {
  NODE_ENV,
  isProd,
  isTest: NODE_ENV === "test",
  PORT,
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/snackstream",
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  COOKIE_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000,
  // Comma separated list of allowed origins. Empty = allow any localhost origin (dev).
  CLIENT_URLS: (process.env.CLIENT_URL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || (isProd ? "none" : "lax"),
  PUBLIC_URL: (process.env.PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/$/, ""),
  // "imagekit" or "local". Defaults to imagekit when keys exist, local disk otherwise.
  STORAGE_DRIVER: process.env.STORAGE_DRIVER || (imageKitConfigured ? "imagekit" : "local"),
  MAX_VIDEO_MB: Number(process.env.MAX_VIDEO_MB) || 100,
  AUTH_RATE_LIMIT: Number(process.env.AUTH_RATE_LIMIT) || 30,
  UPLOADS_DIR: process.env.UPLOADS_DIR || path.join(__dirname, "../../uploads"),
};

module.exports = env;
