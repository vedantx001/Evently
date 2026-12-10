import { describe, expect, it } from '@jest/globals';
import mongoose from 'mongoose';
import Event from '../../models/Event.js';

const createValidEventData = () => ({
  eventCode: 'EVT-2026',
  name: 'Node Summit',
  venue: 'Grand Convention Center',
  category: 'technology',
  dateTime: new Date('2026-12-20T18:00:00Z'),
  ticketPrice: 49.99,
  seatsAvailable: 150,
});

describe('Event Model Schema Validation', () => {
  it('validates an event with all required fields and generates an ObjectId', () => {
    const eventData = createValidEventData();

    const event = new Event(eventData);
    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event._id).toBeInstanceOf(mongoose.Types.ObjectId);
  });

  it('trims and uppercases eventCode', () => {
    const event = new Event({
      ...createValidEventData(),
      eventCode: '  evt-summer-26  ',
    });

    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.eventCode).toBe('EVT-SUMMER-26');
  });

  it('trims whitespace from name and venue', () => {
    const event = new Event({
      ...createValidEventData(),
      name: '  Jazz Night  ',
      venue: '  Blue Note Hall  ',
    });

    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.name).toBe('Jazz Night');
    expect(event.venue).toBe('Blue Note Hall');
  });

  it('trims and lowercases category', () => {
    const event = new Event({
      ...createValidEventData(),
      category: '  Music & Arts  ',
    });

    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.category).toBe('music & arts');
  });

  it.each(['eventCode', 'name', 'venue', 'category'])(
    'fails validation when %s is missing or whitespace-only',
    (field) => {
      const missingData = createValidEventData();
      delete missingData[field];
      const missingEvent = new Event(missingData);
      const blankEvent = new Event({ ...createValidEventData(), [field]: '   ' });

      const missingError = missingEvent.validateSync();
      const blankError = blankEvent.validateSync();

      expect(missingError?.errors[field]).toBeDefined();
      expect(blankError?.errors[field]).toBeDefined();
    },
  );

  it('fails validation when dateTime is missing or invalid', () => {
    const missingData = createValidEventData();
    delete missingData.dateTime;
    const missingDateEvent = new Event(missingData);
    const invalidDateEvent = new Event({
      ...createValidEventData(),
      dateTime: 'not-a-valid-date',
    });

    const missingError = missingDateEvent.validateSync();
    const invalidError = invalidDateEvent.validateSync();

    expect(missingError?.errors.dateTime).toBeDefined();
    expect(invalidError?.errors.dateTime).toBeDefined();
  });

  it('accepts zero as a valid ticketPrice for free events', () => {
    const event = new Event({ ...createValidEventData(), ticketPrice: 0 });

    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.ticketPrice).toBe(0);
  });

  it('fails validation when ticketPrice is missing', () => {
    const eventData = createValidEventData();
    delete eventData.ticketPrice;
    const event = new Event(eventData);

    const error = event.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.ticketPrice).toBeDefined();
  });

  it.each([-1, -0.01, Infinity, -Infinity, Number.NaN])(
    'fails validation for invalid ticketPrice: %s',
    (invalidPrice) => {
      const event = new Event({ ...createValidEventData(), ticketPrice: invalidPrice });

      const error = event.validateSync();

      expect(error).toBeDefined();
      expect(error.errors.ticketPrice).toBeDefined();
    },
  );

  it('accepts zero as a valid seatsAvailable count', () => {
    const event = new Event({ ...createValidEventData(), seatsAvailable: 0 });

    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.seatsAvailable).toBe(0);
  });

  it('fails validation when seatsAvailable is missing', () => {
    const eventData = createValidEventData();
    delete eventData.seatsAvailable;
    const event = new Event(eventData);

    const error = event.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.seatsAvailable).toBeDefined();
  });

  it.each([-1, -25, 10.5, 0.5, Infinity, Number.NaN])(
    'fails validation for negative, fractional, or non-finite seatsAvailable: %s',
    (invalidSeats) => {
      const event = new Event({
        ...createValidEventData(),
        seatsAvailable: invalidSeats,
      });

      const error = event.validateSync();

      expect(error).toBeDefined();
      expect(error.errors.seatsAvailable).toBeDefined();
    },
  );

  it('configures createdAt and updatedAt timestamp fields on the schema', () => {
    // Timestamps are populated during save, so schema paths verify configuration without a DB.
    const createdAtPath = Event.schema.path('createdAt');
    const updatedAtPath = Event.schema.path('updatedAt');

    expect(createdAtPath).toBeDefined();
    expect(updatedAtPath).toBeDefined();
  });
});
