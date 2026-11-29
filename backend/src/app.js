const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const env = require("./config/env");
const authRoutes = require("./routes/auth.routes");
const foodRoutes = require("./routes/food.routes");
const foodPartnerRoutes = require("./routes/food-partner.route");
const { notFound, errorHandler } = require("./middlewares/error.middleware");

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    // Videos/uploads are loaded cross-origin by the frontend.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const LOCALHOST_RE = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true); // same-origin, curl, mobile apps
      if (env.CLIENT_URLS.length) return cb(null, env.CLIENT_URLS.includes(origin));
      return cb(null, !env.isProd && LOCALHOST_RE.test(origin));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());

// Locally stored uploads (used when ImageKit isn't configured)
app.use("/uploads", express.static(env.UPLOADS_DIR, { maxAge: "7d", fallthrough: false }));

app.get("/", (req, res) => {
  res.json({ name: "SnackStream API", status: "ok" });
});

app.get("/api/health", (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "degraded",
    db: dbUp ? "connected" : "disconnected",
    storage: env.STORAGE_DRIVER,
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/food-partner", foodPartnerRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
