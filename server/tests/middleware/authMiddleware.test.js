import 'dotenv/config';
import { describe, expect, it } from '@jest/globals';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { adminOnly, protect } from '../../middleware/authMiddleware.js';

// Ensure JWT_SECRET is defined for deterministic middleware unit tests.
process.env.JWT_SECRET ||= 'test-jwt-secret';

/**
 * Small test-only Express app for verifying protect and adminOnly middleware
 * without adding dummy routes to the production Express app.
 */
const createTestApp = () => {
  const app = express();
  app.use(express.json());

  app.get('/protected', protect, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  app.get('/admin', protect, adminOnly, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  // Exposes adminOnly without protect so missing req.user behavior is tested directly.
  app.get('/admin-direct', adminOnly, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  return app;
};

const signTestToken = (payload, options = { expiresIn: '1h' }, secret = process.env.JWT_SECRET) =>
  jwt.sign(payload, secret, options);

describe('Authentication and Authorization Middleware', () => {
  const app = createTestApp();

  describe('protect', () => {
    it('allows access to a protected route and attaches userId and role to req.user for a valid JWT', async () => {
      // Arrange
      const token = signTestToken({ userId: '507f1f77bcf86cd799439011', role: 'user' });

      // Act
      const res = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${token}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.user).toEqual({
        userId: '507f1f77bcf86cd799439011',
        role: 'user',
      });
    });

    it('returns HTTP 401 when the Authorization header is missing', async () => {
      // Act
      const res = await request(app).get('/protected');

      // Assert
      expect(res.status).toBe(401);
    });

    it.each([
      ['wrong scheme', 'Basic some-token'],
      ['missing token after Bearer', 'Bearer'],
      ['blank token after Bearer', 'Bearer   '],
      ['token without Bearer prefix', 'some.jwt.token'],
    ])('returns HTTP 401 for malformed Authorization header (%s)', async (_label, headerValue) => {
      // Act
      const res = await request(app)
        .get('/protected')
        .set('Authorization', headerValue);

      // Assert
      expect(res.status).toBe(401);
    });

    it('returns HTTP 401 for an invalid JWT signature or malformed token', async () => {
      // Arrange
      const wrongSecretToken = signTestToken(
        { userId: '507f1f77bcf86cd799439011', role: 'user' },
        { expiresIn: '1h' },
        'wrong-secret',
      );

      // Act
      const wrongSecretRes = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${wrongSecretToken}`);
      const malformedRes = await request(app)
        .get('/protected')
        .set('Authorization', 'Bearer not-a-valid-jwt');

      // Assert
      expect(wrongSecretRes.status).toBe(401);
      expect(malformedRes.status).toBe(401);
    });

    it('returns HTTP 401 for an expired JWT', async () => {
      // Arrange
      const expiredToken = signTestToken(
        { userId: '507f1f77bcf86cd799439011', role: 'user' },
        { expiresIn: -10 },
      );

      // Act
      const res = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${expiredToken}`);

      // Assert
      expect(res.status).toBe(401);
    });
  });

  describe('adminOnly', () => {
    it('returns HTTP 403 for authenticated regular users', async () => {
      // Arrange
      const userToken = signTestToken({ userId: '507f1f77bcf86cd799439011', role: 'user' });

      // Act
      const res = await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(403);
    });

    it('allows administrators to access admin-only routes', async () => {
      // Arrange
      const adminToken = signTestToken({ userId: '507f1f77bcf86cd799439012', role: 'admin' });

      // Act
      const res = await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.user).toEqual({
        userId: '507f1f77bcf86cd799439012',
        role: 'admin',
      });
    });

    it('returns HTTP 401 when unauthenticated requests hit an admin-only route', async () => {
      // Act
      const resWithoutHeader = await request(app).get('/admin');
      const resMissingReqUser = await request(app).get('/admin-direct');

      // Assert
      expect(resWithoutHeader.status).toBe(401);
      expect(resMissingReqUser.status).toBe(401);
    });
  });
});
