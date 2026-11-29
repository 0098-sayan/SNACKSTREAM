const mongoose = require("mongoose");

class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Wraps an async route handler so rejected promises reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const isValidId = (id) => typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

function assertId(id, label = "id") {
  if (!isValidId(id)) throw new ApiError(400, `Invalid ${label}`);
  return id;
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = { ApiError, asyncHandler, isValidId, assertId, escapeRegex };
