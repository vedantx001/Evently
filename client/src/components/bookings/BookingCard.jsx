import {
  Calendar,
  Clock,
  Eye,
  Hash,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import { isValidObjectId } from '../../services/eventService';
import {
  DEFAULT_COVER_IMAGE,
  formatCategoryLabel,
  formatCurrencyINR,
  formatEventDate,
  formatEventTime,
  getEventCoverImage,
  isEventPast,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';

// Horizontal desktop / stacked mobile booking card displaying backend-supported booking & event details
function BookingCard({ booking, onCancelRequest }) {
  const event = booking.event;
  const hasEvent = Boolean(event);
  const cover = getEventCoverImage(event);
  const isCancelled = booking.status === 'cancelled';
  const isPast = hasEvent ? isEventPast(event.dateTime) : false;

  // Match backend cancelBooking rules: only confirmed bookings for future events can be cancelled
  const canCancel = booking.status === 'confirmed' && hasEvent && !isPast;

  // Use /events/:id only when a real MongoDB ObjectId is present; mock bookings route to /events
  const viewEventRoute = hasEvent
    ? isValidObjectId(event._id)
      ? `/events/${event._id}`
      : '/events'
    : null;

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-shadow duration-200 hover:shadow-card-hover md:flex-row">
      {/* Event cover image or fallback */}
      <div className="relative aspect-[16/10] w-full shrink-0 bg-background md:aspect-auto md:w-60">
        <img
          src={cover.image}
          alt={cover.imageAlt}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_COVER_IMAGE.image;
          }}
          className={`h-full w-full object-cover ${isCancelled || isPast ? 'opacity-75' : ''}`}
        />

        {hasEvent && (
          <span className="absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-xs">
            {formatCategoryLabel(event.category)}
          </span>
        )}
      </div>

      {/* Booking details & actions */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          {/* Top bar: booking reference, booked date, and status badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1 font-semibold text-text">
                <Hash className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {booking._id}
              </span>
              <span>Booked on {formatEventDate(booking.bookedAt)}</span>
            </div>

            <div className="flex items-center gap-2">
              {!isCancelled && isPast && (
                <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-muted">
                  Past Event
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isCancelled
                    ? 'bg-error/10 text-error'
                    : 'bg-success/10 text-success'
                }`}
              >
                {isCancelled ? 'Cancelled' : 'Confirmed'}
              </span>
            </div>
          </div>

          {/* Event title */}
          <h2 className="mt-4 text-lg font-bold tracking-tight text-text sm:text-xl">
            {hasEvent ? event.name : 'Event No Longer Available'}
          </h2>
          {!hasEvent && (
            <p className="mt-1 text-xs text-muted">
              Details for this event could not be loaded because the event may have been removed.
            </p>
          )}

          {/* Event schedule, location, and ticket summary */}
          <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm text-muted sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <dt className="sr-only">Event Date</dt>
              <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <dd>{hasEvent ? formatEventDate(event.dateTime) : 'Schedule unavailable'}</dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="sr-only">Event Time</dt>
              <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <dd>{hasEvent ? formatEventTime(event.dateTime) : 'Time unavailable'}</dd>
            </div>

            <div className="flex items-start gap-2 sm:col-span-2">
              <dt className="sr-only">Event Location</dt>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <dd>{hasEvent ? event.venue : 'Location unavailable'}</dd>
            </div>

            <div className="flex items-center gap-2">
              <dt className="sr-only">Tickets Booked</dt>
              <Ticket className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <dd className="font-medium text-text">
                {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Footer: total amount + action buttons */}
        <div className="mt-6 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="block text-xs text-muted">Total Amount</span>
            <span className="text-lg font-bold text-text">
              {formatCurrencyINR(booking.totalPrice)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {viewEventRoute ? (
              <Button to={viewEventRoute} variant="outline">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>View Event</span>
              </Button>
            ) : (
              <Button type="button" variant="outline" disabled>
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Event Unavailable</span>
              </Button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancelRequest(booking)}
                className="inline-flex items-center justify-center gap-2 rounded-button border border-error/30 bg-error/10 px-4 py-2.5 text-sm font-medium text-error transition-colors duration-200 hover:bg-error hover:text-surface"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Cancel Booking</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default BookingCard;
