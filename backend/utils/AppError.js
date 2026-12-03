class AppError extends Error {
  constructor(message, statusCode = 500, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Pata chalta hai ki yeh known/expected error hai
    Object.assign(this, extra); // e.g. { field: "email", code: "..." }
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
