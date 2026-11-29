const multer = require("multer");
const env = require("../config/env");
const { ApiError } = require("../utils/http");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_VIDEO_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith("video/")) return cb(null, true);
    cb(new ApiError(400, "Only video files are allowed"));
  },
});

// Accept both "video" and the legacy "Video" field name.
const singleVideo = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "Video", maxCount: 1 },
]);

function videoUpload(req, res, next) {
  singleVideo(req, res, (err) => {
    if (err) return next(err);
    req.file = req.files?.video?.[0] || req.files?.Video?.[0];
    next();
  });
}

module.exports = { videoUpload };
