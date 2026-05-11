// Controller layer that handles HTTP request/response for authentication endpoints.
import { registerUser, loginUser, getUserById } from '../services/auth.service.js';
import { generateToken } from '../utils/jwt.util.js';

/**
 * Handles user registration: delegates to the auth service, generates a JWT,
 * and responds with 201 and the token plus user data.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const user = await registerUser(name, email, password);
    const token = generateToken({ id: user.id, email: user.email });

    res.status(201).json({
      status: 201,
      message: 'User registered successfully.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles user login: validates credentials via the auth service, generates a JWT,
 * and responds with 200 and the token plus user data.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await loginUser(email, password);
    const token = generateToken({ id: user.id, email: user.email });

    res.status(200).json({
      status: 200,
      message: 'Login successful.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Returns the currently authenticated user's profile by looking up the ID
 * attached to req.user by the auth middleware.
 */
export const getMe = async (req, res, next) => {
  try {
    const user = getUserById(req.user.id);

    res.status(200).json({
      status: 200,
      message: 'User profile retrieved.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
