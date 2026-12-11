import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

/**
 * Creates a plain Error annotated with an HTTP statusCode for the controller layer.
 */
const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Books tickets for an upcoming event inside a MongoDB transaction so seat
 * deduction and booking creation succeed or roll back together.
 */
export const bookTickets = async (userId, eventId, tickets) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw createHttpError(401, 'Not authorized, invalid user ID');
  }

  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw createHttpError(400, 'Invalid event ID');
  }

  // Require an actual number integer so numeric strings like "2" are rejected.
  if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets <= 0) {
    throw createHttpError(400, 'Ticket quantity must be a positive integer');
  }

  const session = await mongoose.startSession();
  let createdBooking = null;

  try {
    await session.withTransaction(async () => {
      createdBooking = null;
      const now = new Date();

      // Read the event inside the transaction to return clear 404/400 messages before updating.
      const event = await Event.findById(eventId).session(session);
      if (!event) {
        throw createHttpError(404, 'Event not found');
      }

      if (event.dateTime <= now) {
        throw createHttpError(400, 'Cannot book tickets for an event that has already started');
      }

      if (event.seatsAvailable < tickets) {
        throw createHttpError(400, 'Not enough seats available');
      }

      // Conditional atomic update guards against concurrent requests taking the remaining seats.
      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: eventId,
          seatsAvailable: { $gte: tickets },
          dateTime: { $gt: now },
        },
        { $inc: { seatsAvailable: -tickets } },
        { returnDocument: 'after', session },
      );

      if (!updatedEvent) {
        throw createHttpError(400, 'Not enough seats available');
      }

      // Compute price from the database event document and round to 2 decimal places.
      const totalPrice = Math.round(updatedEvent.ticketPrice * tickets * 100) / 100;

      // Mongoose requires an array as the first argument to Model.create when passing { session }.
      const [booking] = await Booking.create(
        [
          {
            user: userId,
            event: updatedEvent._id,
            tickets,
            totalPrice,
            bookedAt: new Date(),
            status: 'confirmed',
          },
        ],
        { session },
      );

      createdBooking = booking;
    });

    return createdBooking;
  } finally {
    await session.endSession();
  }
};

/**
 * Cancels an owned confirmed booking before the event starts and atomically
 * restores the booked seats within the same MongoDB transaction.
 */
export const cancelBooking = async (userId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw createHttpError(401, 'Not authorized, invalid user ID');
  }

  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw createHttpError(400, 'Invalid booking ID');
  }

  const session = await mongoose.startSession();
  let updatedBooking = null;

  try {
    await session.withTransaction(async () => {
      updatedBooking = null;
      const now = new Date();

      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) {
        throw createHttpError(404, 'Booking not found');
      }

      // Only the user who created the booking (even compared to admins) may cancel it.
      if (booking.user.toString() !== userId.toString()) {
        throw createHttpError(403, 'Forbidden: you can only cancel your own bookings');
      }

      if (booking.status !== 'confirmed') {
        throw createHttpError(400, 'Booking is already cancelled');
      }

      const event = await Event.findById(booking.event).session(session);
      if (!event) {
        throw createHttpError(404, 'Associated event not found');
      }

      if (event.dateTime <= now) {
        throw createHttpError(400, 'Cannot cancel a booking after the event has started');
      }

      // Conditional status filter ensures concurrent cancel requests cannot succeed twice.
      const cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          user: userId,
          status: 'confirmed',
        },
        { $set: { status: 'cancelled' } },
        { returnDocument: 'after', session },
      );

      if (!cancelledBooking) {
        throw createHttpError(400, 'Booking is already cancelled');
      }

      // Re-check future dateTime during the atomic $inc so seats are never restored after start time.
      const restoredEvent = await Event.findOneAndUpdate(
        {
          _id: booking.event,
          dateTime: { $gt: now },
        },
        { $inc: { seatsAvailable: booking.tickets } },
        { returnDocument: 'after', session },
      );

      if (!restoredEvent) {
        throw createHttpError(400, 'Cannot cancel a booking after the event has started');
      }

      updatedBooking = cancelledBooking;
    });

    return updatedBooking;
  } finally {
    await session.endSession();
  }
};
