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

const createEventData = (overrides = {}) => ({
  eventCode: 'EVT-DASH-100',
  name: 'Dashboard Sample Event',
  venue: 'Convention Center',
  category: 'technology',
  dateTime: daysFromNow(10),
  ticketPrice: 500,
  seatsAvailable: 50,
  ...overrides,
});

describe('Admin Dashboard API Integration Tests', () => {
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

  it('allows an admin to retrieve all six accurate dashboard statistics', async () => {
    // Arrange: seed a second regular user and a second admin (only regular users count)
    const secondUser = await User.create({
      name: 'Second User',
      email: 'second@example.com',
      password: hashedPassword,
      role: 'user',
    });

    await User.create({
      name: 'Second Admin',
      email: 'admin2@example.com',
      password: hashedPassword,
      role: 'admin',
    });

    const upcomingOne = await Event.create(
      createEventData({
        eventCode: 'EVT-UP-1',
        name: 'Tech Summit',
        dateTime: daysFromNow(5),
        ticketPrice: 500,
      }),
    );

    const upcomingTwo = await Event.create(
      createEventData({
        eventCode: 'EVT-UP-2',
        name: 'Music Night',
        dateTime: daysFromNow(12),
        ticketPrice: 300,
      }),
    );

    const pastEvent = await Event.create(
      createEventData({
        eventCode: 'EVT-PAST-1',
        name: 'Past Workshop',
        dateTime: daysFromNow(-3),
        ticketPrice: 200,
      }),
    );

    await Booking.create([
      {
        user: regularUser._id,
        event: upcomingOne._id,
        tickets: 2,
        totalPrice: 1000,
        status: 'confirmed',
      },
      {
        user: secondUser._id,
        event: upcomingTwo._id,
        tickets: 3,
        totalPrice: 900,
        status: 'confirmed',
      },
      {
        user: regularUser._id,
        event: pastEvent._id,
        tickets: 1,
        totalPrice: 200,
        status: 'confirmed',
      },
    ]);

    // Act
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        totalUsers: 2,
        totalEvents: 3,
        upcomingEvents: 2,
        completedEvents: 1,
        totalSeatsBooked: 6,
        totalRevenue: 2100,
      }),
    );
    expect(Array.isArray(res.body.upcomingEventsList)).toBe(true);
  });

  it('returns 401 when an unauthenticated request is made', async () => {
    // Act
    const res = await request(app).get('/api/admin/dashboard');

    // Assert
    expect(res.status).toBe(401);
  });

  it('returns 403 when a regular user requests the admin dashboard', async () => {
    // Act
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);

    // Assert
    expect(res.status).toBe(403);
  });

  it('returns zero statistics and an empty upcoming events list when relevant collections are empty', async () => {
    // Arrange: remove the seeded regular user so only the authenticated admin exists
    await User.deleteOne({ _id: regularUser._id });

    // Act
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        totalUsers: 0,
        totalEvents: 0,
        upcomingEvents: 0,
        completedEvents: 0,
        totalSeatsBooked: 0,
        totalRevenue: 0,
        upcomingEventsList: [],
      }),
    );
  });

  it('excludes cancelled bookings from total seats booked and total revenue', async () => {
    // Arrange
    const event = await Event.create(
      createEventData({
        eventCode: 'EVT-CANCEL-CHECK',
        ticketPrice: 400,
      }),
    );

    await Booking.create([
      {
        user: regularUser._id,
        event: event._id,
        tickets: 2,
        totalPrice: 800,
        status: 'confirmed',
      },
      {
        user: regularUser._id,
        event: event._id,
        tickets: 4,
        totalPrice: 1600,
        status: 'cancelled',
      },
    ]);

    // Act
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body.totalSeatsBooked).toBe(2);
    expect(res.body.totalRevenue).toBe(800);
  });

  it('excludes past events, sorts by date ascending, and returns at most five upcoming events', async () => {
    // Arrange: seed 2 past events and 6 upcoming events in non-chronological insertion order
    await Event.create([
      createEventData({ eventCode: 'PAST-10D', name: 'Past 10 Days', dateTime: daysFromNow(-10) }),
      createEventData({ eventCode: 'PAST-1D', name: 'Past 1 Day', dateTime: daysFromNow(-1) }),
      createEventData({ eventCode: 'UP-20D', name: 'Upcoming 20 Days', dateTime: daysFromNow(20) }),
      createEventData({ eventCode: 'UP-2D', name: 'Upcoming 2 Days', dateTime: daysFromNow(2) }),
      createEventData({ eventCode: 'UP-15D', name: 'Upcoming 15 Days', dateTime: daysFromNow(15) }),
      createEventData({ eventCode: 'UP-5D', name: 'Upcoming 5 Days', dateTime: daysFromNow(5) }),
      createEventData({ eventCode: 'UP-30D', name: 'Upcoming 30 Days', dateTime: daysFromNow(30) }),
      createEventData({ eventCode: 'UP-8D', name: 'Upcoming 8 Days', dateTime: daysFromNow(8) }),
    ]);

    // Act
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body.upcomingEventsList).toHaveLength(5);
    expect(res.body.upcomingEventsList.map((event) => event.eventCode)).toEqual([
      'UP-2D',
      'UP-5D',
      'UP-8D',
      'UP-15D',
      'UP-20D',
    ]);
  });
});
