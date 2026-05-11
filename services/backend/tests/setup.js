// Global test setup: configures environment variables required by the backend.
// Runs before every test file via vitest's setupFiles config.

process.env.JWT_SECRET = 'test-jwt-secret-key-for-vitest';
process.env.JWT_EXPIRATION = '24h';
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:5173';
