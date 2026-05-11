// Validation middleware using express-validator for request body sanitization and checks.
import { body, validationResult } from 'express-validator';

/**
 * Validation chain for the registration endpoint.
 * Requires a non-empty name, a valid email, and a password of at least 6 characters.
 */
export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
];

/**
 * Validation chain for the login endpoint.
 * Requires a valid email and a non-empty password.
 */
export const loginValidation = [
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

/**
 * Middleware that checks the validation result and returns 400 with error details
 * if any validation rule failed, otherwise passes control to the next handler.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 400,
      message: 'Validation failed.',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};
