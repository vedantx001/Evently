import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_EVENT_CODE_LENGTH = 50;
const MAX_EVENT_NAME_LENGTH = 150;
const MAX_EVENT_VENUE_LENGTH = 250;
const MAX_EVENT_CATEGORY_LENGTH = 50;
const MAX_SEARCH_PARAM_LENGTH = 100;

/**
 * Escapes special regular expression characters so user search input
 * is matched as literal text inside MongoDB $regex queries.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates that a value is a non-empty string within maxLength and returns its trimmed value.
 */
const validateRequiredString = (value, fieldName, maxLength) => {
  if (typeof value !== 'string' || !value.trim()) {
    return { error: `${fieldName} is required` };
  }

  const trimmed = value.trim();
  if (maxLength && trimmed.length > maxLength) {
    return { error: `${fieldName} cannot exceed ${maxLength} characters` };
  }

  return { value: trimmed };
};

/**
 * Parses and validates a date value from a request body or query parameter.
 * For date-only strings (YYYY-MM-DD), validates the exact calendar date so
 * impossible dates like 2026-02-30 do not silently roll over.
 */
const parseDateValue = (value, fieldName) => {
  if (typeof value !== 'string' && !(value instanceof Date) && typeof value !== 'number') {
    return { error: `${fieldName} must be a valid date` };
  }

  if (typeof value === 'string' && !value.trim()) {
    return { error: `${fieldName} must be a valid date` };
  }

  const trimmed = typeof value === 'string' ? value.trim() : null;
  const parsedDate = new Date(trimmed ?? value);

  if (Number.isNaN(parsedDate.getTime())) {
    return { error: `${fieldName} must be a valid date` };
  }

  const isDateOnly = Boolean(trimmed && DATE_ONLY_REGEX.test(trimmed));
  if (isDateOnly && !parsedDate.toISOString().startsWith(trimmed)) {
    return { error: `${fieldName} must be a valid calendar date` };
  }

  return { date: parsedDate, isDateOnly };
};

/**
 * Validates a non-negative finite number (supports 0 for free events).
 */
const validateNonNegativeNumber = (value, fieldName) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { error: `${fieldName} must be a finite number` };
  }

  if (value < 0) {
    return { error: `${fieldName} cannot be negative` };
  }

  return { value };
};

/**
 * Parses and validates a non-negative finite price query parameter (supports "0").
 */
const parsePriceQueryParam = (rawValue, fieldName) => {
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return { error: `${fieldName} must be a valid non-negative number` };
  }

  const parsed = Number(rawValue.trim());
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: `${fieldName} must be a valid non-negative number` };
  }

  return { value: parsed };
};

/**
 * Builds an escaped case-insensitive MongoDB $regex filter for optional text search params.
 */
const parseRegexSearchParam = (rawValue, paramName) => {
  if (rawValue === undefined) {
    return { regexFilter: null };
  }

  if (typeof rawValue !== 'string') {
    return { error: `Invalid ${paramName} query parameter` };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { regexFilter: null };
  }

  if (trimmed.length > MAX_SEARCH_PARAM_LENGTH) {
    return { error: `${paramName} query parameter cannot exceed ${MAX_SEARCH_PARAM_LENGTH} characters` };
  }

  return { regexFilter: { $regex: escapeRegex(trimmed), $options: 'i' } };
};

/**
 * Validates and normalizes shared event fields (eventCode, name, venue, category,
 * dateTime, ticketPrice). When requireAll is true, all 6 fields must be present;
 * when false, only supplied fields are validated for partial updates.
 */
const validateAndNormalizeEventInput = (body, { requireAll }) => {
  const data = {};

  if (requireAll || body.eventCode !== undefined) {
    const codeCheck = validateRequiredString(body.eventCode, 'Event code', MAX_EVENT_CODE_LENGTH);
    if (codeCheck.error) {
      return { error: codeCheck.error };
    }
    // Normalize eventCode to match Event schema rules before duplicate checks.
    data.eventCode = codeCheck.value.toUpperCase();
  }

  if (requireAll || body.name !== undefined) {
    const nameCheck = validateRequiredString(body.name, 'Event name', MAX_EVENT_NAME_LENGTH);
    if (nameCheck.error) {
      return { error: nameCheck.error };
    }
    data.name = nameCheck.value;
  }

  if (requireAll || body.venue !== undefined) {
    const venueCheck = validateRequiredString(body.venue, 'Venue', MAX_EVENT_VENUE_LENGTH);
    if (venueCheck.error) {
      return { error: venueCheck.error };
    }
    data.venue = venueCheck.value;
  }

  if (requireAll || body.category !== undefined) {
    const categoryCheck = validateRequiredString(body.category, 'Category', MAX_EVENT_CATEGORY_LENGTH);
    if (categoryCheck.error) {
      return { error: categoryCheck.error };
    }
    data.category = categoryCheck.value.toLowerCase();
  }

  if (requireAll || body.dateTime !== undefined) {
    if (body.dateTime === undefined || body.dateTime === null) {
      return { error: 'Event date and time is required' };
    }
    const dateCheck = parseDateValue(body.dateTime, 'Event dateTime');
    if (dateCheck.error) {
      return { error: dateCheck.error };
    }
    data.dateTime = dateCheck.date;
  }

  if (requireAll || body.ticketPrice !== undefined) {
    if (body.ticketPrice === undefined || body.ticketPrice === null) {
      return { error: 'Ticket price is required' };
    }
    const priceCheck = validateNonNegativeNumber(body.ticketPrice, 'Ticket price');
    if (priceCheck.error) {
      return { error: priceCheck.error };
    }
    data.ticketPrice = priceCheck.value;
  }

  return { data };
};

export const createEvent = async (req, res) => {
  try {
    const body = req.body ?? {};
    const inputCheck = validateAndNormalizeEventInput(body, { requireAll: true });
    if (inputCheck.error) {
      return res.status(400).json({ message: inputCheck.error });
    }

    const { seatsAvailable } = body;
    if (seatsAvailable === undefined || seatsAvailable === null) {
      return res.status(400).json({ message: 'Seats available is required' });
    }

    if (typeof seatsAvailable !== 'number' || !Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      return res.status(400).json({ message: 'Seats available must be a non-negative integer' });
    }

    const existingEvent = await Event.findOne({ eventCode: inputCheck.data.eventCode });
    if (existingEvent) {
      return res.status(409).json({ message: 'An event with this event code already exists' });
    }

    const event = await Event.create({
      ...inputCheck.data,
      seatsAvailable,
    });

    return res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    // Handle race conditions where concurrent requests pass the pre-check before hitting the unique index.
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An event with this event code already exists' });
    }

    if (error?.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid event data' });
    }

    return res.status(500).json({ message: 'Server error while creating event' });
  }
};

export const getEvents = async (_req, res) => {
  try {
    const now = new Date();
    const events = await Event.find({ dateTime: { $gt: now } }).sort({ dateTime: 1 });

    return res.status(200).json({ events });
  } catch {
    return res.status(500).json({ message: 'Server error while fetching events' });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({ event });
  } catch {
    return res.status(500).json({ message: 'Server error while fetching event' });
  }
};

export const searchEvents = async (req, res) => {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;

    const now = new Date();
    // Always restrict search results to upcoming events using MongoDB $gt operator.
    const filter = {
      dateTime: { $gt: now },
    };

    const nameCheck = parseRegexSearchParam(name, 'name');
    if (nameCheck.error) {
      return res.status(400).json({ message: nameCheck.error });
    }
    if (nameCheck.regexFilter) {
      filter.name = nameCheck.regexFilter;
    }

    const venueCheck = parseRegexSearchParam(venue, 'venue');
    if (venueCheck.error) {
      return res.status(400).json({ message: venueCheck.error });
    }
    if (venueCheck.regexFilter) {
      filter.venue = venueCheck.regexFilter;
    }

    if (category !== undefined) {
      if (typeof category !== 'string') {
        return res.status(400).json({ message: 'Invalid category query parameter' });
      }
      if (category.trim().length > MAX_SEARCH_PARAM_LENGTH) {
        return res.status(400).json({
          message: `category query parameter cannot exceed ${MAX_SEARCH_PARAM_LENGTH} characters`,
        });
      }
      if (category.trim()) {
        // Event schema normalizes category to trimmed lowercase, so match the normalized value exactly.
        filter.category = category.trim().toLowerCase();
      }
    }

    let parsedStartDate = null;
    if (startDate !== undefined) {
      const startCheck = parseDateValue(startDate, 'startDate');
      if (startCheck.error) {
        return res.status(400).json({ message: startCheck.error });
      }
      parsedStartDate = startCheck.date;
    }

    let parsedEndDate = null;
    if (endDate !== undefined) {
      const endCheck = parseDateValue(endDate, 'endDate');
      if (endCheck.error) {
        return res.status(400).json({ message: endCheck.error });
      }
      parsedEndDate = endCheck.date;
      // Include the entire UTC day when endDate is provided as a date-only string (YYYY-MM-DD).
      if (endCheck.isDateOnly) {
        parsedEndDate.setUTCHours(23, 59, 59, 999);
      }
    }

    if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
      return res.status(400).json({ message: 'startDate cannot be after endDate' });
    }

    // Add inclusive $gte / $lte bounds while keeping $gt: now on filter.dateTime so past events stay excluded.
    if (parsedStartDate) {
      filter.dateTime.$gte = parsedStartDate;
    }
    if (parsedEndDate) {
      filter.dateTime.$lte = parsedEndDate;
    }

    let parsedMinPrice = null;
    if (minPrice !== undefined) {
      const minCheck = parsePriceQueryParam(minPrice, 'minPrice');
      if (minCheck.error) {
        return res.status(400).json({ message: minCheck.error });
      }
      parsedMinPrice = minCheck.value;
    }

    let parsedMaxPrice = null;
    if (maxPrice !== undefined) {
      const maxCheck = parsePriceQueryParam(maxPrice, 'maxPrice');
      if (maxCheck.error) {
        return res.status(400).json({ message: maxCheck.error });
      }
      parsedMaxPrice = maxCheck.value;
    }

    if (parsedMinPrice !== null && parsedMaxPrice !== null && parsedMinPrice > parsedMaxPrice) {
      return res.status(400).json({ message: 'minPrice cannot be greater than maxPrice' });
    }

    // Apply inclusive price range operators ($gte / $lte); zero is treated as a valid bound.
    if (parsedMinPrice !== null || parsedMaxPrice !== null) {
      filter.ticketPrice = {};
      if (parsedMinPrice !== null) {
        filter.ticketPrice.$gte = parsedMinPrice;
      }
      if (parsedMaxPrice !== null) {
        filter.ticketPrice.$lte = parsedMaxPrice;
      }
    }

    const events = await Event.find(filter).sort({ dateTime: 1 });

    return res.status(200).json({ events });
  } catch {
    return res.status(500).json({ message: 'Server error while searching events' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const eventExists = await Event.exists({ _id: id });
    if (!eventExists) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const body = req.body ?? {};
    if (Object.prototype.hasOwnProperty.call(body, 'seatsAvailable')) {
      return res.status(400).json({
        message: 'seatsAvailable cannot be updated through this endpoint',
      });
    }

    const inputCheck = validateAndNormalizeEventInput(body, { requireAll: false });
    if (inputCheck.error) {
      return res.status(400).json({ message: inputCheck.error });
    }

    const updates = inputCheck.data;
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid event fields provided for update' });
    }

    if (updates.eventCode !== undefined) {
      // Exclude the current event so keeping its own eventCode remains allowed.
      const duplicateEvent = await Event.findOne({
        eventCode: updates.eventCode,
        _id: { $ne: id },
      });
      if (duplicateEvent) {
        return res.status(409).json({ message: 'An event with this event code already exists' });
      }
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({
      message: 'Event updated successfully',
      event: updatedEvent,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An event with this event code already exists' });
    }

    if (error?.name === 'ValidationError' || error?.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event update data' });
    }

    return res.status(500).json({ message: 'Server error while updating event' });
  }
};

export const addSeats = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const { seats } = req.body ?? {};
    // Require a strict number integer so strings like "10", zero, negatives, and decimals are rejected.
    if (typeof seats !== 'number' || !Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({ message: 'Seats must be a positive integer' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: seats } },
      { returnDocument: 'after', runValidators: true },
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({
      message: 'Seats added successfully',
      event: updatedEvent,
    });
  } catch {
    return res.status(500).json({ message: 'Server error while adding seats' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const session = await mongoose.startSession();
    let result = { status: 200, message: 'Event deleted successfully' };

    try {
      await session.withTransaction(async () => {
        result = { status: 200, message: 'Event deleted successfully' };

        const eventExists = await Event.exists({ _id: id }).session(session);
        if (!eventExists) {
          result = { status: 404, message: 'Event not found' };
          return;
        }

        const referencedBooking = await Booking.exists({ event: id }).session(session);
        if (referencedBooking) {
          result = {
            status: 409,
            message: 'Cannot delete event because it is referenced by existing bookings',
          };
          return;
        }

        // Deleting inside a transaction conflicts on the Event document with concurrent bookings,
        // preventing an orphaned booking from slipping in between the check and the delete.
        await Event.findByIdAndDelete(id).session(session);
      });

      return res.status(result.status).json({ message: result.message });
    } finally {
      await session.endSession();
    }
  } catch {
    return res.status(500).json({ message: 'Server error while deleting event' });
  }
};
