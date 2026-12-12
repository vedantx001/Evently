import api from './api';

// Book tickets for an upcoming event; backend derives userId and authoritative totalPrice
export async function bookEventTickets(eventId, tickets) {
  const response = await api.post(`/events/${eventId}/book`, {
    tickets,
  });

  return response.data;
}

// Fetch the authenticated user's booking history sorted newest-first by backend
export async function getMyBookings() {
  const response = await api.get('/bookings/me');
  return response.data?.bookings || [];
}

// Cancel an owned confirmed booking before the event starts and restore event seats
export async function cancelBooking(bookingId) {
  const response = await api.post(`/bookings/${bookingId}/cancel`);
  return response.data;
}
