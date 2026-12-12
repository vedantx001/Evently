import 'dotenv/config';
import dns from 'node:dns';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../../app.js';
import connectDB from '../../config/db.js';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/evently_test';

describe('Security, CORS, Rate Limiting, and Error Handling', () => {
  beforeAll(async () => {
    if (process.env.MONGO_URI && TEST_MONGO_URI === process.env.MONGO_URI) {
      throw new Error('TEST_MONGO_URI must not match MONGO_URI');
    }

    if (TEST_MONGO_URI.startsWith('mongodb+srv://')) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    }

    await connectDB(TEST_MONGO_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('sets Helmet security headers and hides X-Powered-By', async () => {
    const app = createApp();
    const res = await request(app).get('/');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 200 on GET / when database is connected and 503 when disconnected', async () => {
    const app = createApp();

    const connectedRes = await request(app).get('/');
    expect(connectedRes.status).toBe(200);
    expect(connectedRes.body).toEqual({
      success: true,
      message: 'Evently API is running!',
      database: 'connected',
    });

    await mongoose.connection.close();
    try {
      const disconnectedRes = await request(app).get('/');
      expect(disconnectedRes.status).toBe(503);
      expect(disconnectedRes.body).toEqual({
        success: false,
        message: 'Service unavailable: database not connected',
        database: 'disconnected',
      });
    } finally {
      await connectDB(TEST_MONGO_URI);
    }
  });

  it('allows configured CLIENT_URL origin and blocks unauthorized origins in production CORS', async () => {
    const app = createApp({
      clientUrl: 'https://evently.vercel.app',
      isProduction: true,
    });

    const allowedRes = await request(app)
      .get('/')
      .set('Origin', 'https://evently.vercel.app');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://evently.vercel.app');

    const blockedRes = await request(app)
      .get('/')
      .set('Origin', 'https://evil-site.example.com');
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body).toEqual({ message: 'CORS origin not allowed' });
  });

  it('enforces rate limiting on authentication and general API routes', async () => {
    const app = createApp({
      authRateLimitMax: 2,
      apiRateLimitMax: 3,
    });

    const auth1 = await request(app).post('/api/auth/login').send({});
    const auth2 = await request(app).post('/api/auth/login').send({});
    const auth3 = await request(app).post('/api/auth/login').send({});

    expect(auth1.status).toBe(400);
    expect(auth2.status).toBe(400);
    expect(auth3.status).toBe(429);
    expect(auth3.body.message).toMatch(/too many/i);

    const api1 = await request(app).get('/api/events');
    const api2 = await request(app).get('/api/events');
    const api3 = await request(app).get('/api/events');
    const api4 = await request(app).get('/api/events');

    expect(api1.status).toBe(401);
    expect(api2.status).toBe(401);
    expect(api3.status).toBe(401);
    expect(api4.status).toBe(429);
    expect(api4.body.message).toMatch(/too many/i);
  });

  it('returns 400 JSON for malformed JSON request bodies', async () => {
    const app = createApp();

    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "bad-json"');

    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({ message: 'Invalid JSON payload' });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const app = createApp();

    const res = await request(app).get('/api/nonexistent-endpoint');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({ message: 'Route not found' });
  });

  it('returns safe 500 JSON without stack traces for unexpected errors', async () => {
    const app = createApp({
      isProduction: true,
      registerExtraRoutes: (expressApp) => {
        expressApp.get('/api/test-crash', () => {
          throw new Error('Sensitive internal failure detail');
        });
      },
    });

    const res = await request(app).get('/api/test-crash');

    expect(res.status).toBe(500);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({ message: 'Internal server error' });
    expect(JSON.stringify(res.body)).not.toContain('Sensitive internal failure detail');
  });
});
