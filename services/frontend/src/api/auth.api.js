// Authentication API functions for login, registration, and session retrieval.
import api from './axios';

// Authenticate a user with email and password, returns { token, user }.
export const loginUser = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data;
};

// Register a new user with name, email, and password, returns { token, user }.
export const registerUser = async (name, email, password) => {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data.data;
};

// Fetch the currently authenticated user's profile using the stored JWT.
export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data.data;
};
