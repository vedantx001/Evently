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
  eventCode: 'EVT-BOOK-100',
  name: 'Tech Innovation Summit',
  venue: 'Grand Convention Center',
  category: 'technology',
  dateTime: daysFromNow(10),
  ticketPrice: 50,
  seatsAvailable: 20,
  ...overrides,
});

describe('Booking and Seat Management API Integration Tests', () => {
  let hashedPassword;
  let adminUser;
  let regularUser;
  let secondUser;
  let adminToken;
  let userToken;
  let secondUserToken;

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

    secondUser = await User.create({
      name: 'Second User',
      email: 'second@example.com',
      password: hashedPassword,
      role: 'user',
    });

    adminToken = generateToken({ userId: adminUser._id.toString(), role: adminUser.role });
    userToken = generateToken({ userId: regularUser._id.toString(), role: regularUser.role });
    secondUserToken = generateToken({ userId: secondUser._id.toString(), role: secondUser.role });
  });

  afterEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('successfully books tickets for an upcoming event and preserves booking totalPrice when event price changes', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'BOOK-VALID-1',
        ticketPrice: 50,
        seatsAvailable: 10,
      }),
    );

    // Act
    const res = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      // Pass a different user ID in the body to verify the API uses the authenticated user's ID instead.
      .send({ tickets: 3, user: secondUser._id.toString() });

    // Assert
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Booking successful');
    expect(res.body.booking).toBeDefined();

    const storedBooking = await Booking.findById(res.body.booking._id);
    expect(storedBooking).not.toBeNull();
    expect(storedBooking.user.toString()).toBe(regularUser._id.toString());
    expect(storedBooking.event.toString()).toBe(event._id.toString());
    expect(storedBooking.tickets).toBe(3);
    expect(storedBooking.totalPrice).toBe(150);
    expect(storedBooking.bookedAt).toBeInstanceOf(Date);
    expect(storedBooking.status).toBe('confirmed');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(7);

    // Updating the event's ticket price later must not alter existing booking totals.
    await Event.findByIdAndUpdate(event._id, { ticketPrice: 120 });
    const bookingAfterPriceChange = await Booking.findById(storedBooking._id);
    expect(bookingAfterPriceChange.totalPrice).toBe(150);
  });

  it('rejects invalid ticket quantities without changing seats or creating a booking', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'BOOK-INVALID-QTY',
        seatsAvailable: 10,
      }),
    );
    const invalidQuantities = [0, -2, 1.5, '2'];

    // Act & Assert
    for (const quantity of invalidQuantities) {
      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: quantity });

      expect(res.status).toBe(400);
    }

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('rejects booking more tickets than available seats', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'BOOK-OVER-SEATS',
        seatsAvailable: 3,
      }),
    );

    // Act
    const res = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });

    // Assert
    expect(res.status).toBe(400);
    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(3);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('rejects booking a past event', async () => {
    // Arrange
    const pastEvent = await Event.create(
      createValidEventData({
        eventCode: 'BOOK-PAST-1',
        dateTime: daysFromNow(-1),
        seatsAvailable: 10,
      }),
    );

    // Act
    const res = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    // Assert
    expect(res.status).toBe(400);
    const unchangedEvent = await Event.findById(pastEvent._id);
    expect(unchangedEvent.seatsAvailable).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('prevents concurrent overbooking when simultaneous requests compete for available seats', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'BOOK-CONCURRENT-1',
        seatsAvailable: 2,
      }),
    );

    // Act
    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 }),
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({ tickets: 2 }),
    ]);

    // Assert
    const statuses = responses.map((res) => res.status).sort((a, b) => a - b);
    expect(statuses).toEqual([201, 400]);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(0);
    expect(await Booking.countDocuments({ event: event._id })).toBe(1);
  });

  it('allows only administrators to add valid seat quantities', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'ADD-SEATS-1',
        seatsAvailable: 20,
      }),
    );

    // Act
    const adminRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    // Assert
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.message).toBe('Seats added successfully');
    expect(adminRes.body.event.seatsAvailable).toBe(70);

    const eventAfterAdminAdd = await Event.findById(event._id);
    expect(eventAfterAdminAdd.seatsAvailable).toBe(70);

    const invalidSeatValues = [0, -5, 2.5, '10'];
    for (const invalidSeats of invalidSeatValues) {
      const invalidRes = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: invalidSeats });

      expect(invalidRes.status).toBe(400);
    }

    const userRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 10 });

    expect(userRes.status).toBe(403);

    const eventAfterRejections = await Event.findById(event._id);
    expect(eventAfterRejections.seatsAvailable).toBe(70);
  });

  it("returns only the authenticated user's bookings with populated event details", async () => {
    // Arrange
    const eventA = await Event.create(
      createValidEventData({
        eventCode: 'MY-BOOK-A',
        name: 'Jazz Evening',
        venue: 'Symphony Hall',
      }),
    );
    const eventB = await Event.create(
      createValidEventData({
        eventCode: 'MY-BOOK-B',
        name: 'Design Workshop',
        venue: 'Studio 4',
      }),
    );

    const olderConfirmedBooking = await Booking.create({
      user: regularUser._id,
      event: eventA._id,
      tickets: 2,
      totalPrice: 100,
      bookedAt: new Date(Date.now() - 60000),
      status: 'confirmed',
    });

    const newerCancelledBooking = await Booking.create({
      user: regularUser._id,
      event: eventB._id,
      tickets: 1,
      totalPrice: 50,
      bookedAt: new Date(),
      status: 'cancelled',
    });

    await Booking.create({
      user: secondUser._id,
      event: eventA._id,
      tickets: 3,
      totalPrice: 150,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    // Act
    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(2);
    expect(res.body.bookings[0]._id).toBe(newerCancelledBooking._id.toString());
    expect(res.body.bookings[0].status).toBe('cancelled');
    expect(res.body.bookings[0].event).toEqual(
      expect.objectContaining({
        _id: eventB._id.toString(),
        eventCode: 'MY-BOOK-B',
        name: 'Design Workshop',
        venue: 'Studio 4',
      }),
    );

    expect(res.body.bookings[1]._id).toBe(olderConfirmedBooking._id.toString());
    expect(res.body.bookings[1].status).toBe('confirmed');
    expect(res.body.bookings[1].event).toEqual(
      expect.objectContaining({
        _id: eventA._id.toString(),
        eventCode: 'MY-BOOK-A',
        name: 'Jazz Evening',
        venue: 'Symphony Hall',
      }),
    );
  });

  it('cancels an owned booking before the event starts and restores seats', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'CANCEL-OK-1',
        seatsAvailable: 8,
      }),
    );
    const booking = await Booking.create({
      user: regularUser._id,
      event: event._id,
      tickets: 2,
      totalPrice: 100,
      status: 'confirmed',
    });

    // Act
    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    // Assert
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Booking cancelled successfully');
    expect(res.body.booking.status).toBe('cancelled');

    const storedBooking = await Booking.findById(booking._id);
    expect(storedBooking).not.toBeNull();
    expect(storedBooking.status).toBe('cancelled');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(10);
  });

  it('rejects unauthorized cancellations and cancellations after the event starts', async () => {
    // Arrange
    const upcomingEvent = await Event.create(
      createValidEventData({
        eventCode: 'CANCEL-UNAUTH-1',
        dateTime: daysFromNow(5),
        seatsAvailable: 5,
      }),
    );
    const upcomingBooking = await Booking.create({
      user: regularUser._id,
      event: upcomingEvent._id,
      tickets: 2,
      totalPrice: 100,
      status: 'confirmed',
    });

    const startedEvent = await Event.create(
      createValidEventData({
        eventCode: 'CANCEL-LATE-1',
        dateTime: daysFromNow(-1),
        seatsAvailable: 5,
      }),
    );
    const lateBooking = await Booking.create({
      user: regularUser._id,
      event: startedEvent._id,
      tickets: 2,
      totalPrice: 100,
      status: 'confirmed',
    });

    // Act
    const unauthorizedRes = await request(app)
      .post(`/api/bookings/${upcomingBooking._id}/cancel`)
      .set('Authorization', `Bearer ${secondUserToken}`);

    const lateRes = await request(app)
      .post(`/api/bookings/${lateBooking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    // Assert
    expect(unauthorizedRes.status).toBe(403);
    expect(lateRes.status).toBe(400);

    expect((await Booking.findById(upcomingBooking._id)).status).toBe('confirmed');
    expect((await Event.findById(upcomingEvent._id)).seatsAvailable).toBe(5);
    expect((await Booking.findById(lateBooking._id)).status).toBe('confirmed');
    expect((await Event.findById(startedEvent._id)).seatsAvailable).toBe(5);
  });

  it('prevents double cancellation and restores seats only once', async () => {
    // Arrange
    const event = await Event.create(
      createValidEventData({
        eventCode: 'CANCEL-TWICE-1',
        seatsAvailable: 6,
      }),
    );
    const booking = await Booking.create({
      user: regularUser._id,
      event: event._id,
      tickets: 3,
      totalPrice: 150,
      status: 'confirmed',
    });

    // Act
    const firstRes = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const secondRes = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    // Assert
    expect(firstRes.status).toBe(200);
    expect(secondRes.status).toBe(400);

    const storedBooking = await Booking.findById(booking._id);
    expect(storedBooking.status).toBe('cancelled');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(9);
  });
});
