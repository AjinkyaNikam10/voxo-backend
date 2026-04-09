// middleware/errorHandler.js
// ─────────────────────────────────────────────────────────────
// Global error handler — catches any error passed via next(err)
// anywhere in the app and sends a consistent JSON response.
//
// Usage in a controller:
//   try { ... } catch(err) { next(err) }
// ─────────────────────────────────────────────────────────────

const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || "Internal Server Error";

  // ── Mongoose: duplicate key (e.g. email or username already used) ──
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message    = `An account with that ${field} already exists.`;
    statusCode = 409; // Conflict
  }

  // ── Mongoose: invalid ObjectId (e.g. /users/not-a-real-id) ─────────
  if (err.name === "CastError") {
    message    = `Resource not found.`;
    statusCode = 404;
  }

  // ── Mongoose: validation error (schema requirements not met) ────────
  if (err.name === "ValidationError") {
    message    = Object.values(err.errors).map((e) => e.message).join(". ");
    statusCode = 400;
  }

  // ── JWT errors ──────────────────────────────────────────────────────
  if (err.name === "JsonWebTokenError") {
    message    = "Invalid token. Please log in again.";
    statusCode = 401;
  }
  if (err.name === "TokenExpiredError") {
    message    = "Your session has expired. Please log in again.";
    statusCode = 401;
  }

  // ── Multer file size error ───────────────────────────────────────────
  if (err.code === "LIMIT_FILE_SIZE") {
    message    = "Image file is too large. Max size is 5 MB.";
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Only show the full stack trace in development
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
