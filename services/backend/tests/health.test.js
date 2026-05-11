// Tests for the health-check endpoint and root redirect.
// Verifies the server reports its status and directs browsers to the API docs.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('Health & Root Endpoints', () => {
  // Ensures the operational health endpoint and root redirect work correctly.

  it('GET /api/v1/health should return 200 with status, message, uptime, and timestamp', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe(200);
    expect(res.body.message).toBe('Server is healthy.');
    expect(typeof res.body.uptime).toBe('number');
    expect(res.body.uptime).toBeGreaterThanOrEqual(0);

    // Timestamp must be a valid ISO-8601 date string.
    expect(res.body.timestamp).toBeDefined();
    expect(new Date(res.body.timestamp).toISOString()).toBe(res.body.timestamp);
  });

  it('GET / should redirect to /api-docs', async () => {
    const res = await request(app).get('/');

    // Express sends a 302 redirect by default.
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/api-docs');
  });
});
