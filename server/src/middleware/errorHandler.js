/**
 * Global Error Handler Middleware
 * 
 * Catches all errors thrown in route handlers and sends a consistent
 * JSON error response. In development, includes the error stack trace.
 */

const errorHandler = (err, req, res, _next) => {
  // Default to 500 Internal Server Error if no status code was set
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[ERROR] ${req.method} ${req.originalUrl} — ${statusCode}: ${message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Include stack trace only in development for debugging
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
