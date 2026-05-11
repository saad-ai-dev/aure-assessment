// Middleware that protects routes by verifying the JWT from the Authorization header.
import { verifyToken } from '../utils/jwt.util.js';

/**
 * Extracts the Bearer token from the request, verifies it, and attaches
 * the decoded user payload to req.user. Returns 401 if the token is missing or invalid.
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 401,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    req.user = decoded;
    next();
  } catch (_error) {
    return res.status(401).json({
      status: 401,
      message: 'Invalid or expired token.',
    });
  }
};

export default authMiddleware;
