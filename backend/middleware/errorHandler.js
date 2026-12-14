const logger = require("../utils/logger");
const AppError = require("../utils/AppError");

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let field = err.field;

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0];
    field = duplicateField;
    message = duplicateField
      ? `${duplicateField} already exists`
      : "Duplicate field value entered";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    const firstError = Object.values(err.errors)[0];
    field = firstError?.path;
    message = firstError?.message || "Validation failed";
  }

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token. Please login again.";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your session has expired. Please log in again.";
  }

  const logMeta = {
    statusCode,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?.id || "anonymous",
  };

  if (statusCode >= 500) {
    logger.error(`${message}`, { ...logMeta, stack: err.stack });
  } else {
    logger.warn(`${message}`, logMeta);
  }

  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong on our end. Please try again later.";
  }

  const response = {
    success: false,
    message,
  };

  if (err.isOperational) {
    const reservedKeys = new Set([
      "name",
      "message",
      "stack",
      "statusCode",
      "isOperational",
    ]);
    for (const [key, value] of Object.entries(err)) {
      if (!reservedKeys.has(key) && value !== undefined) {
        response[key] = value;
      }
    }
  }

  if (field) response.field = field;
  if (err.code && typeof err.code === "string") response.code = err.code;
  if (err.suggestion) response.suggestion = err.suggestion;

  if (process.env.NODE_ENV === "development" && statusCode >= 500) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
