import {
  Calendar,
  Clock,
  Eye,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import { isValidObjectId } from '../../services/eventService';
import {
  formatCategoryLabel,
  formatCurrencyINR,
  formatEventDate,
  formatEventTime,
  isEventPast,
} from '../../utils/eventHelpers';
import { DEFAULT_EVENT_IMAGE, getEventImage } from '../../utils/getEventImage';
import Button from '../ui/Button';

// Compact horizontal desktop / stacked mobile booking card displaying authoritative backend booking data
function BookingCard({ booking, onCancelRequest }) {
  const event = booking.event;
  const hasEvent = Boolean(event);
  const imageSrc = getEventImage(event?.category);
  const imageAlt = hasEvent
    ? `${event.name} (${formatCategoryLabel(event.category)} event)`
    : 'Event cover image';
  const isCancelled = booking.status === 'cancelled';
  const isPast = hasEvent ? isEventPast(event.dateTime) : false;

  // Match backend cancelBooking rules: only confirmed bookings for future events can be cancelled
  const canCancel = booking.status === 'confirmed' && hasEvent && !isPast;

  // Retain internal event ID for navigation without exposing IDs in card text
  const viewEventRoute =
    hasEvent && isValidObjectId(event._id) ? `/events/${event._id}` : null;

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-shadow duration-200 hover:shadow-card-hover md:flex-row">
      {/* Compact event cover image */}
      <div className="relative aspect-video w-full shrink-0 bg-background md:aspect-auto md:w-44 lg:w-48">
        <img
          src={imageSrc}
          alt={imageAlt}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_EVENT_IMAGE;
          }}
          className={`h-full w-full object-cover ${isCancelled || isPast ? 'opacity-75' : ''}`}
        />

        {hasEvent && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-surface/95 px-2.5 py-0.5 text-xs font-semibold text-primary shadow-xs">
            {formatCategoryLabel(event.category)}
          </span>
        )}
      </div>

      {/* Compact booking details & actions */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {/* Top bar: booked date and status badges */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <span className="text-xs font-medium text-muted">
              Booked on {formatEventDate(booking.bookedAt)}
            </span>

            <div className="flex items-center gap-1.5">
              {!isCancelled && isPast && (
                <span className="rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-muted">
                  Past Event
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
          <h2 className="mt-2.5 text-base font-bold tracking-tight text-text sm:text-lg">
            {hasEvent ? event.name : 'Event No Longer Available'}
          </h2>
          {!hasEvent && (
            <p className="mt-0.5 text-xs text-muted">
              Details for this event could not be loaded because the event may have been removed.
            </p>
          )}

          {/* Event schedule (date & time on same row), tickets, and venue */}
          <dl className="mt-2.5 space-y-1.5 text-xs text-muted sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Event Date</dt>
                <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <dd>{hasEvent ? formatEventDate(event.dateTime) : 'Schedule unavailable'}</dd>
              </div>

              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Event Time</dt>
                <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <dd>{hasEvent ? formatEventTime(event.dateTime) : 'Time unavailable'}</dd>
              </div>

              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Tickets Booked</dt>
                <Ticket className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <dd className="font-medium text-text">
                  {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <dt className="sr-only">Event Location</dt>
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <dd
                className="line-clamp-1"
                title={hasEvent ? event.venue : 'Location unavailable'}
              >
                {hasEvent ? event.venue : 'Location unavailable'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Footer: total booking amount + compact aligned action buttons */}
        <div className="mt-3.5 flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-2 sm:block">
            <span className="text-xs text-muted sm:block">Total Amount</span>
            <span className="text-base font-bold text-text sm:text-lg">
              {formatCurrencyINR(booking.totalPrice)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewEventRoute ? (
              <Button to={viewEventRoute} variant="outline" className="px-3.5 py-2 text-xs sm:text-sm">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Event</span>
              </Button>
            ) : (
              <Button type="button" variant="outline" disabled className="px-3.5 py-2 text-xs sm:text-sm">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Event Unavailable</span>
              </Button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancelRequest(booking)}
                className="inline-flex items-center justify-center gap-1.5 rounded-button border border-error/30 bg-error/10 px-3.5 py-2 text-xs font-medium text-error transition-colors duration-200 hover:bg-error hover:text-surface sm:text-sm"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
