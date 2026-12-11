const notImplemented = (_req, res) => {
  res.status(501).json({ message: 'Not implemented' });
};

export const bookEvent = notImplemented;
export const addSeats = notImplemented;
export const getMyBookings = notImplemented;
export const cancelBooking = notImplemented;
