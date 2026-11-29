const multer = require("multer");
const env = require("../config/env");

function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details;

  if (err instanceof multer.MulterError) {
    status = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Video must be smaller than ${env.MAX_VIDEO_MB}MB`
        : err.code === "LIMIT_UNEXPECTED_FILE"
        ? "Unexpected file field. Upload the video as 'video'"
        : err.message;
  } else if (err.name === "ValidationError") {
    status = 400;
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = Object.values(details)[0] || "Validation failed";
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = "An account with this email already exists";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Malformed JSON body";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body too large";
  }

  if (status >= 500) {
    console.error(err);
    if (env.isProd) message = "Internal server error";
  }

  res.status(status).json({ message, ...(details ? { errors: details } : {}) });
}

module.exports = { notFound, errorHandler };
