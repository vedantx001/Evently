import 'dotenv/config';
import dns from 'node:dns';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../app.js';
import connectDB from '../../config/db.js';
import Booking from '../../models/Booking.js';
import Event from '../../models/Event.js';
import User from '../../models/User.js';
import { generateToken } from '../../utils/generateToken.js';

// Ensure JWT_SECRET exists for token signing even if not set in .env.
process.env.JWT_SECRET ||= 'test-jwt-secret';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/evently_test';

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const createValidEventData = (overrides = {}) => ({
  eventCode: 'EVT-100',
  name: 'Tech Innovation Summit',
  venue: 'Grand Convention Center',
  category: 'technology',
  dateTime: daysFromNow(10).toISOString(),
  ticketPrice: 50,
  seatsAvailable: 100,
  ...overrides,
});

describe('Event Management API Integration Tests', () => {
  let hashedPassword;
  let adminUser;
  let regularUser;
  let adminToken;
  let userToken;

  beforeAll(async () => {
    // Guard against ever pointing integration tests at the application database.
    if (process.env.MONGO_URI && TEST_MONGO_URI === process.env.MONGO_URI) {
      throw new Error('TEST_MONGO_URI must not match MONGO_URI');
    }

    if (TEST_MONGO_URI.startsWith('mongodb+srv://')) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    }

    await connectDB(TEST_MONGO_URI);
    // Ensure unique indexes (such as Event.eventCode) are built before duplicate tests run.
    await Promise.all([User.init(), Event.init(), Booking.init()]);
    hashedPassword = await bcrypt.hash('Password123!', 10);
  });

  beforeEach(async () => {
    adminUser = await User.create({
      name: 'Evently Admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
    });

    regularUser = await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: hashedPassword,
      role: 'user',
    });

    adminToken = generateToken({ userId: adminUser._id.toString(), role: adminUser.role });
    userToken = generateToken({ userId: regularUser._id.toString(), role: regularUser.role });
  });

  afterEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/events', () => {
    it('allows an administrator to create a valid event', async () => {
      // Arrange
      const payload = createValidEventData({
        eventCode: '  evt-2026  ',
        name: '  Node.js Live  ',
        venue: '  City Hall  ',
        category: '  Technology  ',
      });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Event created successfully');
      expect(res.body.event).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          eventCode: 'EVT-2026',
          name: 'Node.js Live',
          venue: 'City Hall',
          category: 'technology',
          ticketPrice: 50,
          seatsAvailable: 100,
        }),
      );
      expect(new Date(res.body.event.dateTime).toISOString()).toBe(payload.dateTime);
    });

    it('stores the created event in MongoDB', async () => {
      // Arrange
      const payload = createValidEventData({ eventCode: 'DB-STORE-1' });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(201);
      const storedEvent = await Event.findById(res.body.event._id);
      expect(storedEvent).not.toBeNull();
      expect(storedEvent.eventCode).toBe('DB-STORE-1');
      expect(storedEvent.name).toBe(payload.name);
      expect(storedEvent.venue).toBe(payload.venue);
      expect(storedEvent.category).toBe(payload.category);
      expect(storedEvent.dateTime.toISOString()).toBe(payload.dateTime);
      expect(storedEvent.ticketPrice).toBe(payload.ticketPrice);
      expect(storedEvent.seatsAvailable).toBe(payload.seatsAvailable);
    });

    it('returns HTTP 409 when creating an event with a duplicate eventCode', async () => {
      // Arrange
      await Event.create(createValidEventData({ eventCode: 'DUP-100' }));
      const payload = createValidEventData({ eventCode: 'DUP-100' });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(409);
    });

    it('returns HTTP 409 when a duplicate eventCode matches after normalization', async () => {
      // Arrange
      await Event.create(createValidEventData({ eventCode: 'NORM-200' }));
      const payload = createValidEventData({ eventCode: '  norm-200  ' });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(409);
    });

    it('returns HTTP 400 when required fields are missing', async () => {
      // Arrange
      const requiredFields = [
        'eventCode',
        'name',
        'venue',
        'category',
        'dateTime',
        'ticketPrice',
        'seatsAvailable',
      ];

      // Act & Assert
      for (const field of requiredFields) {
        const payload = createValidEventData();
        delete payload[field];

        const res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(res.status).toBe(400);
      }
    });

    it('returns HTTP 400 when ticketPrice is negative', async () => {
      // Arrange
      const payload = createValidEventData({ ticketPrice: -10 });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 400 when seatsAvailable is negative', async () => {
      // Arrange
      const payload = createValidEventData({ seatsAvailable: -5 });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 400 when seatsAvailable is fractional', async () => {
      // Arrange
      const payload = createValidEventData({ seatsAvailable: 12.5 });

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 400 when string fields exceed maximum allowed length', async () => {
      const longNameRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createValidEventData({ eventCode: 'LONG-1', name: 'N'.repeat(151) }));

      const longCodeRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createValidEventData({ eventCode: 'C'.repeat(51) }));

      expect(longNameRes.status).toBe(400);
      expect(longCodeRes.status).toBe(400);
    });

    it('returns HTTP 403 when a regular user tries to create an event', async () => {
      // Arrange
      const payload = createValidEventData();

      // Act
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(payload);

      // Assert
      expect(res.status).toBe(403);
      expect(await Event.countDocuments()).toBe(0);
    });

    it('returns HTTP 401 when an unauthenticated request tries to create an event', async () => {
      // Arrange
      const payload = createValidEventData();

      // Act
      const res = await request(app).post('/api/events').send(payload);

      // Assert
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/events', () => {
    it('returns upcoming events for authenticated users and administrators', async () => {
      // Arrange
      await Event.create(
        createValidEventData({
          eventCode: 'UP-1',
          name: 'Future Concert',
          dateTime: daysFromNow(7),
        }),
      );

      // Act
      const userRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const adminRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(userRes.status).toBe(200);
      expect(userRes.body.events).toHaveLength(1);
      expect(userRes.body.events[0].eventCode).toBe('UP-1');

      expect(adminRes.status).toBe(200);
      expect(adminRes.body.events).toHaveLength(1);
      expect(adminRes.body.events[0].eventCode).toBe('UP-1');
    });

    it('excludes past events', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'PAST-1',
          name: 'Yesterday Show',
          dateTime: daysFromNow(-2),
        }),
        createValidEventData({
          eventCode: 'FUTURE-1',
          name: 'Next Week Show',
          dateTime: daysFromNow(5),
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('FUTURE-1');
    });

    it('includes sold-out upcoming events', async () => {
      // Arrange
      await Event.create(
        createValidEventData({
          eventCode: 'SOLDOUT-1',
          name: 'Sold Out Gala',
          dateTime: daysFromNow(4),
          seatsAvailable: 0,
        }),
      );

      // Act
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('SOLDOUT-1');
      expect(res.body.events[0].seatsAvailable).toBe(0);
    });

    it('sorts upcoming events by dateTime in ascending order', async () => {
      // Arrange
      await Event.create([
        createValidEventData({ eventCode: 'LATER', dateTime: daysFromNow(15) }),
        createValidEventData({ eventCode: 'SOONEST', dateTime: daysFromNow(2) }),
        createValidEventData({ eventCode: 'MIDDLE', dateTime: daysFromNow(8) }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      const returnedCodes = res.body.events.map((event) => event.eventCode);
      expect(returnedCodes).toEqual(['SOONEST', 'MIDDLE', 'LATER']);
    });

    it('returns an empty array when no upcoming events exist', async () => {
      // Arrange
      await Event.create(
        createValidEventData({
          eventCode: 'OLD-1',
          dateTime: daysFromNow(-5),
        }),
      );

      // Act
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toEqual([]);
    });

    it('returns HTTP 401 for an unauthenticated request', async () => {
      // Act
      const res = await request(app).get('/api/events');

      // Assert
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns details for both upcoming and past events when authenticated', async () => {
      const upcomingEvent = await Event.create(
        createValidEventData({ eventCode: 'DETAIL-UP', dateTime: daysFromNow(5) }),
      );
      const pastEvent = await Event.create(
        createValidEventData({ eventCode: 'DETAIL-PAST', dateTime: daysFromNow(-5) }),
      );

      const upcomingRes = await request(app)
        .get(`/api/events/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      const pastRes = await request(app)
        .get(`/api/events/${pastEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(upcomingRes.status).toBe(200);
      expect(upcomingRes.body.event._id).toBe(upcomingEvent._id.toString());
      expect(upcomingRes.body.event.eventCode).toBe('DETAIL-UP');

      expect(pastRes.status).toBe(200);
      expect(pastRes.body.event._id).toBe(pastEvent._id.toString());
      expect(pastRes.body.event.eventCode).toBe('DETAIL-PAST');
    });

    it('returns HTTP 400 for an invalid event ID and HTTP 404 for nonexistent event', async () => {
      const invalidRes = await request(app)
        .get('/api/events/not-an-object-id')
        .set('Authorization', `Bearer ${userToken}`);
      const nonexistentId = new mongoose.Types.ObjectId();
      const missingRes = await request(app)
        .get(`/api/events/${nonexistentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(invalidRes.status).toBe(400);
      expect(missingRes.status).toBe(404);
    });

    it('returns HTTP 401 when unauthenticated', async () => {
      const event = await Event.create(createValidEventData({ eventCode: 'DETAIL-ANON' }));
      const res = await request(app).get(`/api/events/${event._id}`);
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/events/search', () => {
    it('searches events by name using case-insensitive partial matching', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'JAZZ-1',
          name: 'Summer Jazz Festival',
          dateTime: daysFromNow(5),
        }),
        createValidEventData({
          eventCode: 'TECH-1',
          name: 'Cloud Architecture Forum',
          dateTime: daysFromNow(6),
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ name: 'jazz' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('JAZZ-1');
    });

    it('searches events by venue using case-insensitive partial matching', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'VEN-1',
          venue: 'Grand Symphony Hall',
          dateTime: daysFromNow(5),
        }),
        createValidEventData({
          eventCode: 'VEN-2',
          venue: 'Downtown Stadium',
          dateTime: daysFromNow(6),
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ venue: 'symphony' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('VEN-1');
    });

    it('filters events by category', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'CAT-1',
          category: 'music',
          dateTime: daysFromNow(5),
        }),
        createValidEventData({
          eventCode: 'CAT-2',
          category: 'sports',
          dateTime: daysFromNow(6),
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ category: 'Music' })
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('CAT-1');
    });

    it('filters events by date range using startDate and endDate', async () => {
      // Arrange
      await Event.create([
        createValidEventData({ eventCode: 'EARLY', dateTime: daysFromNow(2) }),
        createValidEventData({ eventCode: 'IN-RANGE', dateTime: daysFromNow(10) }),
        createValidEventData({ eventCode: 'LATE', dateTime: daysFromNow(20) }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({
          startDate: daysFromNow(5).toISOString(),
          endDate: daysFromNow(15).toISOString(),
        })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('IN-RANGE');
    });

    it('filters events by price range using minPrice and maxPrice', async () => {
      // Arrange
      await Event.create([
        createValidEventData({ eventCode: 'CHEAP', ticketPrice: 15, dateTime: daysFromNow(3) }),
        createValidEventData({ eventCode: 'TARGET', ticketPrice: 55, dateTime: daysFromNow(4) }),
        createValidEventData({ eventCode: 'EXPENSIVE', ticketPrice: 120, dateTime: daysFromNow(5) }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '30', maxPrice: '80' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('TARGET');
    });

    it('combines multiple filters using AND logic', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'MATCH-ALL',
          name: 'Indie Rock Night',
          venue: 'Metro Arena',
          category: 'music',
          dateTime: daysFromNow(8),
          ticketPrice: 45,
        }),
        createValidEventData({
          eventCode: 'WRONG-VENUE',
          name: 'Indie Rock Night',
          venue: 'Small Cafe',
          category: 'music',
          dateTime: daysFromNow(8),
          ticketPrice: 45,
        }),
        createValidEventData({
          eventCode: 'WRONG-PRICE',
          name: 'Indie Rock Night',
          venue: 'Metro Arena',
          category: 'music',
          dateTime: daysFromNow(8),
          ticketPrice: 150,
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({
          name: 'indie',
          venue: 'metro',
          category: 'music',
          minPrice: '20',
          maxPrice: '60',
        })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('MATCH-ALL');
    });

    it('excludes past events from search results', async () => {
      // Arrange
      await Event.create([
        createValidEventData({
          eventCode: 'PAST-CONCERT',
          name: 'Acoustic Night',
          dateTime: daysFromNow(-3),
        }),
        createValidEventData({
          eventCode: 'FUTURE-CONCERT',
          name: 'Acoustic Night',
          dateTime: daysFromNow(3),
        }),
      ]);

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ name: 'acoustic' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('FUTURE-CONCERT');
    });

    it('returns an empty array when no events match', async () => {
      // Arrange
      await Event.create(
        createValidEventData({
          eventCode: 'SOME-EVENT',
          name: 'Tech Conference',
          dateTime: daysFromNow(5),
        }),
      );

      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ name: 'ballet' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.events).toEqual([]);
    });

    it('returns HTTP 400 for invalid date query parameters', async () => {
      // Act
      const invalidStartRes = await request(app)
        .get('/api/events/search')
        .query({ startDate: 'not-a-date' })
        .set('Authorization', `Bearer ${userToken}`);

      const invalidEndRes = await request(app)
        .get('/api/events/search')
        .query({ endDate: 'invalid-date' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(invalidStartRes.status).toBe(400);
      expect(invalidEndRes.status).toBe(400);
    });

    it('returns HTTP 400 when startDate is after endDate', async () => {
      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({
          startDate: daysFromNow(15).toISOString(),
          endDate: daysFromNow(5).toISOString(),
        })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 400 for invalid or negative price query parameters', async () => {
      // Act
      const nonNumericMinRes = await request(app)
        .get('/api/events/search')
        .query({ minPrice: 'abc' })
        .set('Authorization', `Bearer ${userToken}`);

      const negativeMaxRes = await request(app)
        .get('/api/events/search')
        .query({ maxPrice: '-10' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(nonNumericMinRes.status).toBe(400);
      expect(negativeMaxRes.status).toBe(400);
    });

    it('returns HTTP 400 when minPrice is greater than maxPrice', async () => {
      // Act
      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '100', maxPrice: '50' })
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 401 for an unauthenticated request', async () => {
      // Act
      const res = await request(app).get('/api/events/search').query({ name: 'test' });

      // Assert
      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows an administrator to update an existing event', async () => {
      // Arrange
      const event = await Event.create(
        createValidEventData({
          eventCode: 'UPD-1',
          name: 'Original Name',
          ticketPrice: 40,
        }),
      );

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Name',
          ticketPrice: 75,
        });

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Event updated successfully');
      expect(res.body.event).toEqual(
        expect.objectContaining({
          _id: event._id.toString(),
          eventCode: 'UPD-1',
          name: 'Updated Name',
          ticketPrice: 75,
          seatsAvailable: 100,
        }),
      );
    });

    it('persists event updates in MongoDB', async () => {
      // Arrange
      const event = await Event.create(
        createValidEventData({
          eventCode: 'UPD-DB',
          venue: 'Old Venue',
          category: 'music',
        }),
      );

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          venue: 'New Arena',
          category: 'Comedy',
        });

      // Assert
      expect(res.status).toBe(200);
      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.venue).toBe('New Arena');
      expect(updatedEvent.category).toBe('comedy');
    });

    it("returns HTTP 409 when updating an event with another event's code", async () => {
      // Arrange
      await Event.create(createValidEventData({ eventCode: 'CODE-A' }));
      const secondEvent = await Event.create(createValidEventData({ eventCode: 'CODE-B' }));

      // Act
      const res = await request(app)
        .put(`/api/events/${secondEvent._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: '  code-a  ' });

      // Assert
      expect(res.status).toBe(409);
    });

    it("allows keeping the event's own existing eventCode", async () => {
      // Arrange
      const event = await Event.create(
        createValidEventData({
          eventCode: 'KEEP-100',
          name: 'Initial Title',
        }),
      );

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: '  keep-100 ',
          name: 'Refreshed Title',
        });

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.event.eventCode).toBe('KEEP-100');
      expect(res.body.event.name).toBe('Refreshed Title');
    });

    it('returns HTTP 400 for invalid update field values', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'VAL-1' }));

      // Act
      const negativePriceRes = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: -20 });

      const invalidDateRes = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ dateTime: 'not-a-date' });

      const blankNameRes = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '   ' });

      // Assert
      expect(negativePriceRes.status).toBe(400);
      expect(invalidDateRes.status).toBe(400);
      expect(blankNameRes.status).toBe(400);
    });

    it('returns HTTP 400 when attempting to update seatsAvailable and leaves seats unchanged', async () => {
      // Arrange
      const event = await Event.create(
        createValidEventData({
          eventCode: 'SEATS-LOCKED',
          seatsAvailable: 80,
        }),
      );

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Should Not Apply',
          seatsAvailable: 120,
        });

      // Assert
      expect(res.status).toBe(400);
      const unchangedEvent = await Event.findById(event._id);
      expect(unchangedEvent.seatsAvailable).toBe(80);
      expect(unchangedEvent.name).toBe(event.name);
    });

    it('returns HTTP 400 for an invalid MongoDB ObjectId', async () => {
      // Act
      const res = await request(app)
        .put('/api/events/not-a-valid-object-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name' });

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 404 for a valid but nonexistent event ID', async () => {
      // Arrange
      const nonexistentId = new mongoose.Types.ObjectId();

      // Act
      const res = await request(app)
        .put(`/api/events/${nonexistentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name' });

      // Assert
      expect(res.status).toBe(404);
    });

    it('returns HTTP 403 when a regular user tries to update an event', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'USER-UPD' }));

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Unauthorized Update' });

      // Assert
      expect(res.status).toBe(403);
    });

    it('returns HTTP 401 when an unauthenticated request tries to update an event', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'ANON-UPD' }));

      // Act
      const res = await request(app)
        .put(`/api/events/${event._id}`)
        .send({ name: 'Unauthenticated Update' });

      // Assert
      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows an administrator to delete an existing event', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'DEL-1' }));

      // Act
      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Event deleted successfully');
    });

    it('removes the deleted event from MongoDB', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'DEL-DB' }));

      // Act
      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(200);
      const deletedEvent = await Event.findById(event._id);
      expect(deletedEvent).toBeNull();
    });

    it('returns HTTP 400 for an invalid MongoDB ObjectId', async () => {
      // Act
      const res = await request(app)
        .delete('/api/events/invalid-object-id')
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(400);
    });

    it('returns HTTP 404 for a valid but nonexistent event ID', async () => {
      // Arrange
      const nonexistentId = new mongoose.Types.ObjectId();

      // Act
      const res = await request(app)
        .delete(`/api/events/${nonexistentId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(404);
    });

    it('returns HTTP 409 when deleting an event referenced by a booking', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'BOOKED-1' }));
      await Booking.create({
        user: regularUser._id,
        event: event._id,
        tickets: 2,
        totalPrice: 100,
      });

      // Act
      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      // Assert
      expect(res.status).toBe(409);
      const existingEvent = await Event.findById(event._id);
      expect(existingEvent).not.toBeNull();
    });

    it('returns HTTP 403 when a regular user tries to delete an event', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'USER-DEL' }));

      // Act
      const res = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      // Assert
      expect(res.status).toBe(403);
    });

    it('returns HTTP 401 when an unauthenticated request tries to delete an event', async () => {
      // Arrange
      const event = await Event.create(createValidEventData({ eventCode: 'ANON-DEL' }));

      // Act
      const res = await request(app).delete(`/api/events/${event._id}`);

      // Assert
      expect(res.status).toBe(401);
    });
  });
});
