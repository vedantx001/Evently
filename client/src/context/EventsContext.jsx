import { useState } from 'react';
import {
  initialMockEvents,
  MOCK_EVENT_IDS_WITH_BOOKINGS,
} from '../data/mockEvents';
import { EventsContext } from './eventsContextInstance';

// Provides one shared in-memory source of mock events across user and admin pages.
// Enforces backend Event model normalization and booking/deletion rules locally.
export function EventsProvider({ children }) {
  const [events, setEvents] = useState(() => initialMockEvents);
  const [eventsWithBookings] = useState(
    () => new Set(MOCK_EVENT_IDS_WITH_BOOKINGS),
  );

  const getEventById = (id) => events.find((item) => item._id === id) || null;

  const hasEventBookings = (id) => eventsWithBookings.has(id);

  // Create a new mock event following backend normalization and uniqueness rules
  const createEvent = (input) => {
    const normalizedCode = input.eventCode.trim().toUpperCase();

    const duplicate = events.some(
      (item) => item.eventCode.toUpperCase() === normalizedCode,
    );
    if (duplicate) {
      return {
        error: 'An event with this event code already exists',
      };
    }

    const newEvent = {
      _id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      eventCode: normalizedCode,
      name: input.name.trim(),
      venue: input.venue.trim(),
      category: input.category.trim().toLowerCase(),
      dateTime: new Date(input.dateTime).toISOString(),
      ticketPrice: Number(input.ticketPrice),
      seatsAvailable: Number(input.seatsAvailable),
    };

    setEvents((prev) => [newEvent, ...prev]);
    return { event: newEvent };
  };

  // Update event details and optionally add seats (mirrors PUT /:id + POST /:id/add-seats)
  const updateEvent = (id, input, additionalSeats = 0) => {
    const existing = events.find((item) => item._id === id);
    if (!existing) {
      return { error: 'Event not found' };
    }

    const normalizedCode = input.eventCode.trim().toUpperCase();
    const duplicate = events.some(
      (item) => item._id !== id && item.eventCode.toUpperCase() === normalizedCode,
    );
    if (duplicate) {
      return {
        error: 'An event with this event code already exists',
      };
    }

    const seatsToAdd = Number(additionalSeats) || 0;
    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 0) {
      return {
        error: 'Additional seats must be a non-negative integer',
      };
    }

    const updatedEvent = {
      ...existing,
      eventCode: normalizedCode,
      name: input.name.trim(),
      venue: input.venue.trim(),
      category: input.category.trim().toLowerCase(),
      dateTime: new Date(input.dateTime).toISOString(),
      ticketPrice: Number(input.ticketPrice),
      seatsAvailable: existing.seatsAvailable + seatsToAdd,
    };

    setEvents((prev) =>
      prev.map((item) => (item._id === id ? updatedEvent : item)),
    );

    return { event: updatedEvent };
  };

  // Delete an event locally while honoring backend booking-reference restrictions
  const deleteEvent = (id) => {
    const existing = events.find((item) => item._id === id);
    if (!existing) {
      return { error: 'Event not found' };
    }

    if (eventsWithBookings.has(id)) {
      return {
        error: 'Cannot delete event because it is referenced by existing bookings',
      };
    }

    setEvents((prev) => prev.filter((item) => item._id !== id));
    return { success: true };
  };

  return (
    <EventsContext.Provider
      value={{
        events,
        getEventById,
        hasEventBookings,
        createEvent,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}
