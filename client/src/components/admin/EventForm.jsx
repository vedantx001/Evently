import { useState } from 'react';
import { AlertCircle, Calendar, Hash, IndianRupee, MapPin, Tag, Ticket, Type } from 'lucide-react';
import { EVENT_CATEGORIES } from '../../data/mockEvents';
import { formatCategoryLabel, toDateTimeLocalValue } from '../../utils/eventHelpers';
import Button from '../ui/Button';
import Input from '../ui/Input';

// Shared create/edit event form aligned strictly with backend Event model & controller rules
function EventForm({
  mode = 'create',
  initialEvent = null,
  existingEvents = [],
  onSubmit,
  onCancel,
}) {
  const isEditMode = mode === 'edit';

  const [formData, setFormData] = useState({
    eventCode: initialEvent?.eventCode || '',
    name: initialEvent?.name || '',
    category: initialEvent?.category || 'technology',
    venue: initialEvent?.venue || '',
    dateTime: initialEvent?.dateTime ? toDateTimeLocalValue(initialEvent.dateTime) : '',
    ticketPrice:
      initialEvent?.ticketPrice !== undefined ? String(initialEvent.ticketPrice) : '',
    seatsAvailable:
      initialEvent?.seatsAvailable !== undefined ? String(initialEvent.seatsAvailable) : '',
    additionalSeats: '0',
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [renderNowMs] = useState(() => Date.now());

  // Ensure any existing category not in the preset list remains selectable
  const categoryOptions = Array.from(
    new Set([
      ...EVENT_CATEGORIES,
      ...(initialEvent?.category ? [initialEvent.category.toLowerCase()] : []),
    ]),
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) {
      setFormError('');
    }
  };

  // Validate fields using the same rules as server/controllers/eventController.js
  const validateForm = () => {
    const nextErrors = {};

    const trimmedCode = formData.eventCode.trim().toUpperCase();
    if (!trimmedCode) {
      nextErrors.eventCode = 'Event code is required';
    } else {
      const hasDuplicate = existingEvents.some(
        (item) =>
          item._id !== initialEvent?._id &&
          item.eventCode.toUpperCase() === trimmedCode,
      );
      if (hasDuplicate) {
        nextErrors.eventCode = 'An event with this event code already exists';
      }
    }

    if (!formData.name.trim()) {
      nextErrors.name = 'Event name is required';
    }

    if (!formData.category.trim()) {
      nextErrors.category = 'Category is required';
    }

    if (!formData.venue.trim()) {
      nextErrors.venue = 'Venue is required';
    }

    if (!formData.dateTime) {
      nextErrors.dateTime = 'Event date and time is required';
    } else {
      const parsedDate = new Date(formData.dateTime);
      if (Number.isNaN(parsedDate.getTime())) {
        nextErrors.dateTime = 'Event dateTime must be a valid date';
      }
    }

    if (formData.ticketPrice === '') {
      nextErrors.ticketPrice = 'Ticket price is required';
    } else {
      const parsedPrice = Number(formData.ticketPrice);
      if (!Number.isFinite(parsedPrice)) {
        nextErrors.ticketPrice = 'Ticket price must be a finite number';
      } else if (parsedPrice < 0) {
        nextErrors.ticketPrice = 'Ticket price cannot be negative';
      }
    }

    if (!isEditMode) {
      if (formData.seatsAvailable === '') {
        nextErrors.seatsAvailable = 'Seats available is required';
      } else {
        const parsedSeats = Number(formData.seatsAvailable);
        if (!Number.isInteger(parsedSeats) || parsedSeats < 0) {
          nextErrors.seatsAvailable = 'Seats available must be a non-negative integer';
        }
      }
    } else if (formData.additionalSeats !== '') {
      const parsedAdditional = Number(formData.additionalSeats);
      if (!Number.isInteger(parsedAdditional) || parsedAdditional < 0) {
        nextErrors.additionalSeats =
          'Additional seats must be a non-negative integer (existing seats cannot be reduced)';
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError('');

    const payload = {
      eventCode: formData.eventCode.trim().toUpperCase(),
      name: formData.name.trim(),
      category: formData.category.trim().toLowerCase(),
      venue: formData.venue.trim(),
      dateTime: new Date(formData.dateTime).toISOString(),
      ticketPrice: Number(formData.ticketPrice),
      ...(!isEditMode ? { seatsAvailable: Number(formData.seatsAvailable) } : {}),
    };

    const additionalSeats = isEditMode
      ? Number(formData.additionalSeats || 0)
      : 0;

    const result = onSubmit(payload, additionalSeats);
    if (result?.error) {
      setFormError(result.error);
    }
  };

  const isSelectedDatePast =
    formData.dateTime &&
    !Number.isNaN(new Date(formData.dateTime).getTime()) &&
    new Date(formData.dateTime).getTime() <= renderNowMs;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
    >
      {formError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-button border border-error/30 bg-error/10 p-3.5 text-sm text-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Event code */}
        <Input
          label="Event Code"
          name="eventCode"
          type="text"
          value={formData.eventCode}
          onChange={handleChange}
          placeholder="e.g. EVT-TECH-2027"
          icon={Hash}
          error={errors.eventCode}
          hint="Automatically trimmed and converted to uppercase."
          required
        />

        {/* Category */}
        <div className="space-y-1.5">
          <label htmlFor="category" className="block text-sm font-medium text-text">
            Category
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
              <Tag className="h-4 w-4" aria-hidden="true" />
            </div>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
              className={`w-full rounded-button border bg-surface py-2.5 pr-3.5 pl-10 text-sm text-text transition-colors duration-200 focus:outline-none focus:ring-2 ${
                errors.category
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-border focus:border-primary focus:ring-primary/20'
              }`}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {formatCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>
          {errors.category && (
            <p
              id="category-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-error"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.category}</span>
            </p>
          )}
        </div>

        {/* Event name */}
        <div className="sm:col-span-2">
          <Input
            label="Event Name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Tech Innovators Summit"
            icon={Type}
            error={errors.name}
            required
          />
        </div>

        {/* Venue textarea */}
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="venue" className="block text-sm font-medium text-text">
            Venue / Location
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute top-3 left-0 flex items-center pl-3.5 text-muted">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <textarea
              id="venue"
              name="venue"
              rows={2}
              value={formData.venue}
              onChange={handleChange}
              placeholder="e.g. Mahatma Mandir Convention Centre, Gandhinagar, Gujarat"
              required
              aria-invalid={Boolean(errors.venue)}
              aria-describedby={errors.venue ? 'venue-error' : undefined}
              className={`w-full rounded-button border bg-surface py-2.5 pr-3.5 pl-10 text-sm text-text placeholder:text-muted transition-colors duration-200 focus:outline-none focus:ring-2 ${
                errors.venue
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-border focus:border-primary focus:ring-primary/20'
              }`}
            />
          </div>
          {errors.venue && (
            <p
              id="venue-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-error"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.venue}</span>
            </p>
          )}
        </div>

        {/* Date & time */}
        <Input
          label="Date and Time"
          name="dateTime"
          type="datetime-local"
          value={formData.dateTime}
          onChange={handleChange}
          icon={Calendar}
          error={errors.dateTime}
          hint={
            isSelectedDatePast
              ? 'Selected date/time is in the past; users will not be able to book it.'
              : 'Select the event start date and time.'
          }
          required
        />

        {/* Ticket price in INR */}
        <Input
          label="Ticket Price (INR)"
          name="ticketPrice"
          type="number"
          min="0"
          step="0.01"
          value={formData.ticketPrice}
          onChange={handleChange}
          placeholder="0 for free events"
          icon={IndianRupee}
          error={errors.ticketPrice}
          hint="Enter 0 or a positive amount."
          required
        />

        {/* Seats availability / capacity rules */}
        {!isEditMode ? (
          <div className="sm:col-span-2">
            <Input
              label="Seats Available"
              name="seatsAvailable"
              type="number"
              min="0"
              step="1"
              value={formData.seatsAvailable}
              onChange={handleChange}
              placeholder="e.g. 150"
              icon={Ticket}
              error={errors.seatsAvailable}
              hint="Must be a whole number (0 or greater)."
              required
            />
          </div>
        ) : (
          <>
            <Input
              label="Current Seats Available"
              name="currentSeats"
              type="number"
              value={formData.seatsAvailable}
              onChange={() => {}}
              icon={Ticket}
              hint="Locked to prevent reducing capacity below existing bookings."
              disabled
            />

            <Input
              label="Add Additional Seats"
              name="additionalSeats"
              type="number"
              min="0"
              step="1"
              value={formData.additionalSeats}
              onChange={handleChange}
              placeholder="0"
              icon={Ticket}
              error={errors.additionalSeats}
              hint="Optional whole number of new seats to add to current availability."
            />
          </>
        )}
      </div>

      {/* Form action buttons */}
      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEditMode ? 'Save Changes' : 'Create Event'}
        </Button>
      </div>
    </form>
  );
}

export default EventForm;
