import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      // Unique index is enforced at the MongoDB level, not via schema.validateSync().
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [1, 'Event code cannot be empty'],
      maxlength: [50, 'Event code cannot exceed 50 characters'],
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [1, 'Event name cannot be empty'],
      maxlength: [150, 'Event name cannot exceed 150 characters'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      minlength: [1, 'Venue cannot be empty'],
      maxlength: [250, 'Venue cannot exceed 250 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      lowercase: true,
      minlength: [1, 'Category cannot be empty'],
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time is required'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
      validate: {
        // Mongoose Number type allows Infinity/-Infinity unless explicitly checked.
        validator: Number.isFinite,
        message: 'Ticket price must be a finite number',
      },
    },
    seatsAvailable: {
      type: Number,
      required: [true, 'Seats available is required'],
      min: [0, 'Seats available cannot be negative'],
      validate: {
        // Number.isInteger rejects fractional values as well as Infinity and NaN.
        validator: Number.isInteger,
        message: 'Seats available must be an integer',
      },
    },
  },
  {
    timestamps: true,
  },
);

const Event = mongoose.model('Event', eventSchema);

export default Event;
