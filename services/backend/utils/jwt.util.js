// Utility for generating and verifying JSON Web Tokens used in authentication.
import jwt from 'jsonwebtoken';

/**
 * Signs a JWT with the given payload using the configured secret and expiration.
 * @param {object} payload - Data to encode in the token (typically { id, email }).
 * @returns {string} Signed JWT string.
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRATION || '24h',
  });
};

/**
 * Verifies and decodes a JWT, throwing an error if the token is invalid or expired.
 * @param {string} token - The JWT string to verify.
 * @returns {object} Decoded token payload.
 */
export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
