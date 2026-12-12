import api from './api';

// Book tickets for an upcoming event; backend derives userId and authoritative totalPrice
export async function bookEventTickets(eventId, tickets) {
  const response = await api.post(`/events/${eventId}/book`, {
    tickets,
  });

  return response.data;
}
