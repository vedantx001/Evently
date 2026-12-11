import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event is required'],
  },
  tickets: {
    type: Number,
    required: [true, 'Ticket quantity is required'],
    min: [1, 'At least 1 ticket is required'],
    validate: {
      // Number.isInteger rejects fractional values as well as Infinity and NaN.
      validator: Number.isInteger,
      message: 'Ticket quantity must be an integer',
    },
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative'],
    validate: {
      // Mongoose Number type allows Infinity/-Infinity unless explicitly checked.
      validator: Number.isFinite,
      message: 'Total price must be a finite number',
    },
  },
  bookedAt: {
    type: Date,
    // Pass Date.now by reference so each document gets the instantiation timestamp.
    default: Date.now,
  },
  status: {
    type: String,
    enum: {
      values: ['confirmed', 'cancelled'],
      message: 'Status must be either confirmed or cancelled',
    },
    default: 'confirmed',
  },
});

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
