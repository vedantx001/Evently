import { describe, expect, it } from '@jest/globals';
import mongoose from 'mongoose';
import Booking from '../../models/Booking.js';

const createValidBookingData = () => ({
  user: new mongoose.Types.ObjectId(),
  event: new mongoose.Types.ObjectId(),
  tickets: 2,
  totalPrice: 99.98,
  bookedAt: new Date('2026-12-10T12:00:00Z'),
  status: 'confirmed',
});

describe('Booking Model Schema Validation', () => {
  it('validates a booking with all required fields and generates an ObjectId', () => {
    const bookingData = createValidBookingData();

    const booking = new Booking(bookingData);
    const error = booking.validateSync();

    expect(error).toBeUndefined();
    expect(booking._id).toBeInstanceOf(mongoose.Types.ObjectId);
  });

  it('defaults status to "confirmed" and bookedAt to the current date/time', () => {
    const bookingData = createValidBookingData();
    delete bookingData.status;
    delete bookingData.bookedAt;
    const before = Date.now();

    const booking = new Booking(bookingData);
    const after = Date.now();
    const error = booking.validateSync();

    expect(error).toBeUndefined();
    expect(booking.status).toBe('confirmed');
    expect(booking.bookedAt).toBeInstanceOf(Date);
    expect(booking.bookedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(booking.bookedAt.getTime()).toBeLessThanOrEqual(after);
  });

  it('accepts "cancelled" as a valid status', () => {
    const booking = new Booking({ ...createValidBookingData(), status: 'cancelled' });

    const error = booking.validateSync();

    expect(error).toBeUndefined();
    expect(booking.status).toBe('cancelled');
  });

  it('configures user and event fields as references to User and Event models', () => {
    const userPath = Booking.schema.path('user');
    const eventPath = Booking.schema.path('event');

    expect(userPath?.options.ref).toBe('User');
    expect(eventPath?.options.ref).toBe('Event');
  });

  it.each(['user', 'event', 'tickets', 'totalPrice'])(
    'fails validation when required field %s is missing',
    (field) => {
      const bookingData = createValidBookingData();
      delete bookingData[field];
      const booking = new Booking(bookingData);

      const error = booking.validateSync();

      expect(error).toBeDefined();
      expect(error.errors[field]).toBeDefined();
    },
  );

  it('fails validation when user is not a valid ObjectId', () => {
    const booking = new Booking({
      ...createValidBookingData(),
      user: 'not-an-object-id',
    });

    const error = booking.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.user).toBeDefined();
  });

  it('fails validation when event is not a valid ObjectId', () => {
    const booking = new Booking({
      ...createValidBookingData(),
      event: '12345',
    });

    const error = booking.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.event).toBeDefined();
  });

  it('accepts 1 as the minimum valid ticket quantity', () => {
    const booking = new Booking({ ...createValidBookingData(), tickets: 1 });

    const error = booking.validateSync();

    expect(error).toBeUndefined();
    expect(booking.tickets).toBe(1);
  });

  it.each([0, -1, -5, 1.5, 2.25, Infinity, Number.NaN])(
    'fails validation for zero, negative, fractional, or non-finite tickets: %s',
    (invalidTickets) => {
      const booking = new Booking({
        ...createValidBookingData(),
        tickets: invalidTickets,
      });

      const error = booking.validateSync();

      expect(error).toBeDefined();
      expect(error.errors.tickets).toBeDefined();
    },
  );

  it('accepts zero as a valid totalPrice for free bookings', () => {
    const booking = new Booking({ ...createValidBookingData(), totalPrice: 0 });

    const error = booking.validateSync();

    expect(error).toBeUndefined();
    expect(booking.totalPrice).toBe(0);
  });

  it.each([-1, -0.5, Infinity, -Infinity, Number.NaN])(
    'fails validation for negative or non-finite totalPrice: %s',
    (invalidTotalPrice) => {
      const booking = new Booking({
        ...createValidBookingData(),
        totalPrice: invalidTotalPrice,
      });

      const error = booking.validateSync();

      expect(error).toBeDefined();
      expect(error.errors.totalPrice).toBeDefined();
    },
  );

  it('fails validation when bookedAt is not a valid date', () => {
    const booking = new Booking({
      ...createValidBookingData(),
      bookedAt: 'invalid-date',
    });

    const error = booking.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.bookedAt).toBeDefined();
  });

  it('fails validation when status is outside the allowed enum', () => {
    const booking = new Booking({ ...createValidBookingData(), status: 'pending' });

    const error = booking.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.status).toBeDefined();
  });
});
