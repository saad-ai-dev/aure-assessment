// Configures express-rate-limit to prevent abuse by capping requests per IP.
import rateLimit from 'express-rate-limit';

/**
 * Rate limiter middleware: allows 100 requests per 15-minute window per IP.
 * Returns a 429 status with a JSON message when the limit is exceeded.
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: 'Too many requests, please try again later.',
  },
});

export default limiter;
