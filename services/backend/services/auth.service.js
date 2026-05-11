// In-memory user storage and authentication business logic for the demo API.
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

// Simple in-memory store; replaced by a database in production.
const users = [];

/**
 * Registers a new user after checking for duplicate emails, hashing the password,
 * and storing the record. Returns the user object without the password field.
 */
export const registerUser = async (name, email, password) => {
  const existingUser = users.find((u) => u.email === email);

  if (existingUser) {
    const error = new Error('A user with this email already exists.');
    error.statusCode = 409;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  // Return user without the password hash.
  const { password: _hash, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

/**
 * Authenticates a user by email and password. Throws a 401 error if the
 * credentials are invalid. Returns the user object without the password field.
 */
export const loginUser = async (email, password) => {
  const user = users.find((u) => u.email === email);

  if (!user) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  const { password: _pw, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Looks up a user by their unique ID. Returns the user without the password
 * field, or throws a 404 error if the user does not exist.
 */
export const getUserById = (id) => {
  const user = users.find((u) => u.id === id);

  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  const { password: _pwd, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
