import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

export const getAdminDashboard = async (req, res) => {
  try {
    // Use one consistent timestamp so upcoming and completed event counts partition all events cleanly.
    const now = new Date();

    const [
      totalUsers,
      totalEvents,
      upcomingEvents,
      completedEvents,
      confirmedBookings,
      upcomingEventsList,
    ] = await Promise.all([
      // Exclude administrators so totalUsers reflects regular registered users only.
      User.countDocuments({ role: 'user' }),
      Event.countDocuments(),
      Event.countDocuments({ dateTime: { $gt: now } }),
      Event.countDocuments({ dateTime: { $lte: now } }),
      // Retrieve only confirmed bookings so cancelled bookings are excluded from totals.
      Booking.find({ status: 'confirmed' }),
      // Retrieve the next five upcoming events sorted by nearest event date.
      Event.find({ dateTime: { $gt: now } }).sort({ dateTime: 1 }).limit(5),
    ]);

    // Sum ticket quantities and stored totalPrice values (preserving historical booking prices).
    const totalSeatsBooked = confirmedBookings.reduce(
      (sum, booking) => sum + booking.tickets,
      0,
    );
    const totalRevenue = confirmedBookings.reduce(
      (sum, booking) => sum + booking.totalPrice,
      0,
    );

    return res.status(200).json({
      totalUsers,
      totalEvents,
      upcomingEvents,
      completedEvents,
      totalSeatsBooked,
      totalRevenue,
      upcomingEventsList,
    });
  } catch {
    return res.status(500).json({ message: 'Server error while fetching dashboard statistics' });
  }
};
