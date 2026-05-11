// Unit tests for the JWT utility functions (generateToken, verifyToken).
// Validates token creation, decoding, and rejection of invalid/expired tokens.
import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { generateToken, verifyToken } from '../../utils/jwt.util.js';

describe('JWT Utility - generateToken / verifyToken', () => {
  // Covers the happy path and error paths for token generation and verification.

  const payload = { id: 'user-123', email: 'jwt@example.com' };

  it('generateToken should return a non-empty string', () => {
    const token = generateToken(payload);

    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);
  });

  it('verifyToken should decode a token and return the original payload fields', () => {
    const token = generateToken(payload);
    const decoded = verifyToken(token);

    // The decoded object contains the original fields plus JWT standard claims.
    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.iat).toBeDefined();
    expect(decoded.exp).toBeDefined();
  });

  it('verifyToken should throw on an invalid token string', () => {
    expect(() => verifyToken('not.a.real.token')).toThrow();
  });

  it('verifyToken should throw on an expired token', () => {
    // Sign a token that is already expired.
    const expiredToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '-10s',
    });

    expect(() => verifyToken(expiredToken)).toThrow();
  });
});
