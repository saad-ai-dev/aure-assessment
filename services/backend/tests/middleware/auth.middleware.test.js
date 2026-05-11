// Unit tests for the auth middleware that guards protected routes.
// Simulates Express req/res objects to test token extraction and verification.
import { describe, it, expect, vi } from 'vitest';
import authMiddleware from '../../middleware/auth.middleware.js';
import { generateToken } from '../../utils/jwt.util.js';

// Helper to create a minimal Express-like response object with spies.
function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(data) {
      res.body = data;
      return res;
    },
  };
  return res;
}

describe('Auth Middleware', () => {
  // Tests that the middleware correctly extracts, validates, and rejects Bearer tokens.

  it('should call next and set req.user when a valid Bearer token is provided', () => {
    const payload = { id: 'user-42', email: 'auth@example.com' };
    const token = generateToken(payload);

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    // The middleware should have forwarded the request.
    expect(next).toHaveBeenCalledOnce();

    // req.user should contain the decoded payload fields.
    expect(req.user).toBeDefined();
    expect(req.user.id).toBe(payload.id);
    expect(req.user.email).toBe(payload.email);
  });

  it('should return 401 when no Authorization header is present', () => {
    const req = { headers: {} };
    const res = createMockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
    expect(res.body.status).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it('should return 401 when the Authorization header is malformed (no Bearer prefix)', () => {
    const token = generateToken({ id: 'u1', email: 'x@x.com' });
    const req = { headers: { authorization: `Token ${token}` } };
    const res = createMockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token provided/i);
  });

  it('should return 401 when the token is invalid', () => {
    const req = { headers: { authorization: 'Bearer garbage.token.value' } };
    const res = createMockRes();
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/invalid|expired/i);
  });
});
