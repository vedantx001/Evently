import Booking from '../models/Booking.js';
import { bookTickets, cancelBooking as cancelBookingService } from '../services/bookingService.js';

export const bookEvent = async (req, res) => {
  try {
    const { id: eventId } = req.params;
    const { tickets } = req.body ?? {};
    const { userId } = req.user;

    const booking = await bookTickets(userId, eventId, tickets);

    return res.status(201).json({
      message: 'Booking successful',
      booking,
    });
  } catch (error) {
    if (error?.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Server error while booking tickets' });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const { userId } = req.user;

    const bookings = await Booking.find({ user: userId })
      .populate('event', 'eventCode name venue category dateTime ticketPrice')
      .sort({ bookedAt: -1 });

    return res.status(200).json({ bookings });
  } catch {
    return res.status(500).json({ message: 'Server error while fetching bookings' });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id: bookingId } = req.params;
    const { userId } = req.user;

    const booking = await cancelBookingService(userId, bookingId);

    return res.status(200).json({
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    if (error?.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Server error while cancelling booking' });
  }
};
