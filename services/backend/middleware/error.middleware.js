// Global error-handling middleware that catches unhandled errors and returns a JSON response.
import logger from '../utils/logger.util.js';

/**
 * Express error handler. Distinguishes between operational errors (known, with a statusCode)
 * and unexpected errors, logging the latter at the error level for investigation.
 */
const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log unexpected errors with full stack trace for debugging.
  if (statusCode === 500) {
    logger.error(`Unexpected error: ${err.stack || err.message}`);
  } else {
    logger.warn(`Operational error: ${message}`);
  }

  res.status(statusCode).json({
    status: statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
