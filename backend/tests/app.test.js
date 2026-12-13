import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { errorHandler } from '../src/middleware/errorMiddleware.js';

const app = createApp({ clientOrigin: 'http://localhost:5173' });

/** A tiny app whose only route throws `error`, to exercise the error handler alone. */
function appThatThrows(error) {
  const test = express();
  test.get('/', () => {
    throw error;
  });
  test.use(errorHandler);
  return test;
}

describe('app setup', () => {
  it('reports 503 while the database is not connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.data.database).toBe('disconnected');
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app).post('/api/health').type('json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Request body is not valid JSON');
  });

  it('allows only the configured CORS origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('error handler', () => {
  it('lists the failing fields for validation errors', async () => {
    const { error } = z.object({ email: z.email() }).safeParse({ email: 'x' });
    const res = await request(appThatThrows(error)).get('/');
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('email');
  });

  it('maps a duplicate key to 409', async () => {
    const error = Object.assign(new Error('dup'), { code: 11000, keyValue: { email: 'a@b.co' } });
    const res = await request(appThatThrows(error)).get('/');
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('That email is already in use');
  });

  it('hides internal details on unexpected errors', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(appThatThrows(new Error('secret detail'))).get('/');
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secret detail');
    log.mockRestore();
  });
});
