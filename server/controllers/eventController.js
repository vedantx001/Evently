const notImplemented = (_req, res) => {
  res.status(501).json({ message: 'Not implemented' });
};

export const createEvent = notImplemented;
export const getEvents = notImplemented;
export const searchEvents = notImplemented;
export const updateEvent = notImplemented;
export const deleteEvent = notImplemented;
