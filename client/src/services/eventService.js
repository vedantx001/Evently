import api from './api';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id.trim());
}

// Fetch all upcoming events accessible to authenticated users and administrators
export async function getEvents() {
  const response = await api.get('/events');
  return response.data?.events || [];
}

// Search upcoming events using supported backend query parameters
export async function searchEvents(params = {}) {
  const queryParams = {};

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      queryParams[key] = String(value).trim();
    }
  });

  const response = await api.get('/events/search', { params: queryParams });
  return response.data?.events || [];
}

// Resolve a single event by ID from GET /api/events (backend has no GET /api/events/:id route)
export async function getEventById(id) {
  if (!isValidObjectId(id)) {
    const error = new Error('Invalid event ID');
    error.isInvalidId = true;
    throw error;
  }

  const events = await getEvents();
  return events.find((event) => event._id === id) || null;
}

// Create a new event (admin only)
export async function createEvent(payload) {
  const response = await api.post('/events', payload);
  return response.data;
}

// Update editable event details excluding seatsAvailable (admin only)
export async function updateEvent(id, payload) {
  const response = await api.put(`/events/${id}`, payload);
  return response.data;
}

// Add positive integer seats to an existing event (admin only)
export async function addEventSeats(id, seats) {
  const response = await api.post(`/events/${id}/add-seats`, { seats });
  return response.data;
}

// Delete an event if it has no associated bookings (admin only)
export async function deleteEvent(id) {
  const response = await api.delete(`/events/${id}`);
  return response.data;
}
