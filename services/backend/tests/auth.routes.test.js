// Integration tests for the authentication routes (register, login, getMe).
// Uses supertest to send real HTTP requests against the Express app.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';

// Shared state across tests: the token obtained after registration.
let authToken;
let registeredUser;

// Unique email per test run so file-level parallelism does not collide.
const uniqueSuffix = Date.now();
const TEST_USER = {
  name: 'Test User',
  email: `testuser-${uniqueSuffix}@example.com`,
  password: 'password123',
};

describe('Auth Routes - POST /api/v1/auth/register', () => {
  // Tests for the registration endpoint covering success and error cases.

  it('should register a new user and return 201 with user and token', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(TEST_USER);

    expect(res.status).toBe(201);
    expect(res.body.status).toBe(201);
    expect(res.body.message).toBe('User registered successfully.');
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.token).toBeDefined();
    expect(typeof res.body.data.token).toBe('string');

    // The returned user must not contain the password hash.
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.name).toBe(TEST_USER.name);
    expect(res.body.data.user.email).toBe(TEST_USER.email);
    expect(res.body.data.user.id).toBeDefined();
    expect(res.body.data.user.createdAt).toBeDefined();

    // Save for use in subsequent tests within this file.
    authToken = res.body.data.token;
    registeredUser = res.body.data.user;
  });

  it('should return 409 when registering with a duplicate email', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(TEST_USER);

    expect(res.status).toBe(409);
    expect(res.body.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it('should return 400 when required fields are missing', async () => {
    // Send an empty body to trigger validation errors for all fields.
    const res = await request(app).post('/api/v1/auth/register').send({});

    expect(res.status).toBe(400);
    expect(res.body.status).toBe(400);
    expect(res.body.message).toBe('Validation failed.');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('should return 400 when password is shorter than 6 characters', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Short Pass', email: 'short@example.com', password: '123' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();

    // At least one error should reference the password field.
    const passwordError = res.body.errors.find((e) => e.field === 'password');
    expect(passwordError).toBeDefined();
    expect(passwordError.message).toMatch(/at least 6 characters/i);
  });
});

describe('Auth Routes - POST /api/v1/auth/login', () => {
  // Tests for the login endpoint covering success and credential failure cases.

  it('should log in an existing user and return 200 with user and token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe(200);
    expect(res.body.message).toBe('Login successful.');
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.email).toBe(TEST_USER.email);
  });

  it('should return 401 when the password is wrong', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_USER.email, password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });

  it('should return 401 when the email does not exist', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });

  it('should return 400 when required fields are missing', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});

    expect(res.status).toBe(400);
    expect(res.body.status).toBe(400);
    expect(res.body.message).toBe('Validation failed.');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Auth Routes - GET /api/v1/auth/me', () => {
  // Tests for the protected profile endpoint covering valid, missing, and invalid tokens.

  it('should return 200 with the user profile when a valid token is provided', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe(200);
    expect(res.body.message).toBe('User profile retrieved.');
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.id).toBe(registeredUser.id);
    expect(res.body.data.user.email).toBe(registeredUser.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('should return 401 when no Authorization header is provided', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it('should return 401 when the token is invalid', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer this.is.not.a.valid.jwt');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/invalid|expired/i);
  });

  it('should return 401 when the token is expired', async () => {
    // Create a token that expired 10 seconds ago.
    const expiredToken = jwt.sign(
      { id: registeredUser.id, email: registeredUser.email },
      process.env.JWT_SECRET,
      { expiresIn: '-10s' },
    );

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/invalid|expired/i);
  });
});
