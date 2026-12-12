import 'dotenv/config';
import dns from 'node:dns';
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../app.js';
import connectDB from '../../config/db.js';
import User from '../../models/User.js';

// Ensure JWT_SECRET exists for token verification assertions even if not set in .env.
process.env.JWT_SECRET ||= 'test-jwt-secret';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/evently_test';

const createValidRegisterPayload = (overrides = {}) => ({
  name: 'Alice Johnson',
  email: 'alice@example.com',
  password: 'Password123!',
  ...overrides,
});

const seedUser = async ({
  name = 'Alice Johnson',
  email = 'alice@example.com',
  password = 'Password123!',
  role = 'user',
} = {}) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  return User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });
};

describe('Auth API Integration Tests', () => {
  beforeAll(async () => {
    // Guard against ever pointing integration tests at the application database.
    if (process.env.MONGO_URI && TEST_MONGO_URI === process.env.MONGO_URI) {
      throw new Error('TEST_MONGO_URI must not match MONGO_URI');
    }

    if (TEST_MONGO_URI.startsWith('mongodb+srv://')) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    }

    await connectDB(TEST_MONGO_URI);
    // Ensure unique indexes (e.g., User.email) are built before duplicate-email tests run.
    await User.init();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('registers a valid user, stores a bcrypt hash in MongoDB, and returns HTTP 201 without password or token', async () => {
      // Arrange
      const payload = createValidRegisterPayload({
        email: '  Alice.Johnson@Example.COM  ',
      });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(201);
      expect(res.body.message).toBe('User registered successfully');
      expect(res.body.token).toBeUndefined();
      expect(res.body.password).toBeUndefined();
      expect(res.body.user).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          name: 'Alice Johnson',
          email: 'alice.johnson@example.com',
          role: 'user',
        }),
      );
      expect(res.body.user.password).toBeUndefined();

      const defaultUser = await User.findById(res.body.user._id);
      expect(defaultUser).not.toBeNull();
      expect(defaultUser.password).toBeUndefined();

      const storedUser = await User.findById(res.body.user._id).select('+password');
      expect(storedUser).not.toBeNull();
      expect(storedUser.email).toBe('alice.johnson@example.com');
      expect(storedUser.role).toBe('user');
      expect(storedUser.password).not.toBe(payload.password);

      const passwordMatchesHash = await bcrypt.compare(payload.password, storedUser.password);
      expect(passwordMatchesHash).toBe(true);
    });

    it('rejects duplicate email registration with HTTP 409', async () => {
      // Arrange
      await seedUser({ email: 'alice@example.com' });
      const payload = createValidRegisterPayload({ email: 'alice@example.com' });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(409);
    });

    it('rejects case-insensitive duplicate email registration with HTTP 409', async () => {
      // Arrange
      await seedUser({ email: 'alice@example.com' });
      const payload = createValidRegisterPayload({ email: '  ALICE@Example.COM  ' });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(409);
    });

    it.each(['name', 'email', 'password'])(
      'returns HTTP 400 when required field "%s" is missing',
      async (missingField) => {
        // Arrange
        const payload = createValidRegisterPayload();
        delete payload[missingField];

        // Act
        const res = await request(app).post('/api/auth/register').send(payload);

        // Assert
        expect(res.status).toBe(400);
      },
    );

    it('returns HTTP 400 when name is empty or whitespace-only', async () => {
      // Arrange
      const payload = createValidRegisterPayload({ name: '   ' });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(400);
    });

    it.each(['not-an-email', 'alice@', '@example.com', 'alice@example'])(
      'returns HTTP 400 for invalid email format: %s',
      async (invalidEmail) => {
        // Arrange
        const payload = createValidRegisterPayload({ email: invalidEmail });

        // Act
        const res = await request(app).post('/api/auth/register').send(payload);

        // Assert
        expect(res.status).toBe(400);
      },
    );

    it.each([
      ['non-string number', 12345678],
      ['non-string object', { value: 'Password123!' }],
      ['fewer than 8 characters', 'Pass12!'],
      ['more than 72 ASCII bytes', 'a'.repeat(73)],
      // '€' takes 3 UTF-8 bytes, so 25 characters = 75 bytes (> bcrypt 72-byte limit).
      ['more than 72 UTF-8 bytes', '€'.repeat(25)],
    ])('returns HTTP 400 for invalid password (%s)', async (_label, invalidPassword) => {
      // Arrange
      const payload = createValidRegisterPayload({ password: invalidPassword });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 400 when name or email exceeds maximum allowed length', async () => {
      const longNameRes = await request(app)
        .post('/api/auth/register')
        .send(createValidRegisterPayload({ name: 'A'.repeat(101) }));

      const longEmailRes = await request(app)
        .post('/api/auth/register')
        .send(createValidRegisterPayload({ email: `${'a'.repeat(245)}@example.com` }));

      expect(longNameRes.status).toBe(400);
      expect(longEmailRes.status).toBe(400);
    });

    it('ignores role "admin" in public registration and creates a regular "user"', async () => {
      // Arrange
      const payload = createValidRegisterPayload({ role: 'admin' });

      // Act
      const res = await request(app).post('/api/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');

      const storedUser = await User.findById(res.body.user._id);
      expect(storedUser).not.toBeNull();
      expect(storedUser.role).toBe('user');
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in a valid user, normalizes email, returns HTTP 200 with a valid JWT, and omits password', async () => {
      // Arrange
      const plainPassword = 'Password123!';
      const createdUser = await seedUser({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: plainPassword,
        role: 'user',
      });

      // Act
      const res = await request(app).post('/api/auth/login').send({
        email: '  ALICE@Example.COM  ',
        password: plainPassword,
      });

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Login successful');
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.password).toBeUndefined();
      expect(res.body.user).toEqual({
        _id: createdUser._id.toString(),
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.password).toBeUndefined();

      const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
      expect(decoded.userId).toBe(createdUser._id.toString());
      expect(decoded.role).toBe('user');
      expect(typeof decoded.exp).toBe('number');
      expect(decoded.exp).toBeGreaterThan(decoded.iat);
    });

    it('defaults JWT expiration to 24h when JWT_EXPIRES_IN is not set', async () => {
      // Arrange
      const plainPassword = 'Password123!';
      await seedUser({ email: 'alice@example.com', password: plainPassword });
      const originalExpiresIn = process.env.JWT_EXPIRES_IN;
      delete process.env.JWT_EXPIRES_IN;

      try {
        // Act
        const res = await request(app).post('/api/auth/login').send({
          email: 'alice@example.com',
          password: plainPassword,
        });

        // Assert
        expect(res.status).toBe(200);
        const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
        expect(decoded.exp - decoded.iat).toBe(24 * 60 * 60);
      } finally {
        if (originalExpiresIn !== undefined) {
          process.env.JWT_EXPIRES_IN = originalExpiresIn;
        }
      }
    });

    it('allows an existing administrator to log in with the admin role', async () => {
      // Arrange
      const plainPassword = 'AdminPassword123!';
      const adminUser = await seedUser({
        name: 'Admin User',
        email: 'admin@example.com',
        password: plainPassword,
        role: 'admin',
      });

      // Act
      const res = await request(app).post('/api/auth/login').send({
        email: 'admin@example.com',
        password: plainPassword,
      });

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.user.role).toBe('admin');

      const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
      expect(decoded.userId).toBe(adminUser._id.toString());
      expect(decoded.role).toBe('admin');
    });

    it('returns HTTP 401 with the same generic error message for wrong password and nonexistent email', async () => {
      // Arrange
      await seedUser({ email: 'alice@example.com', password: 'Password123!' });

      // Act
      const wrongPasswordRes = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'WrongPassword123!',
      });
      const nonexistentUserRes = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!',
      });

      // Assert
      expect(wrongPasswordRes.status).toBe(401);
      expect(nonexistentUserRes.status).toBe(401);
      expect(wrongPasswordRes.body.message).toEqual(expect.any(String));
      expect(wrongPasswordRes.body.message).toBe(nonexistentUserRes.body.message);
    });

    it.each([
      ['missing email', { password: 'Password123!' }],
      ['missing password', { email: 'alice@example.com' }],
      ['invalid email format', { email: 'not-an-email', password: 'Password123!' }],
      ['non-string password', { email: 'alice@example.com', password: 12345678 }],
      ['empty password', { email: 'alice@example.com', password: '' }],
    ])('returns HTTP 400 for invalid login input (%s)', async (_label, payload) => {
      // Act
      const res = await request(app).post('/api/auth/login').send(payload);

      // Assert
      expect(res.status).toBe(400);
    });
  });
});
