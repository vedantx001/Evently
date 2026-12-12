import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import {
  DEFAULT_COVER_IMAGE,
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
  formatPriceINR,
  getEventCoverImage,
  isEventPast,
  isEventSoldOut,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';

// Reusable event card supporting both static landing page showcase items and backend Event records
function EventCard({ event, compact = false }) {
  const title = event.name || event.title;
  const location = event.venue || event.location;
  const price = event.ticketPrice ?? event.price ?? 0;
  const dateLabel = event.dateTime ? formatEventDate(event.dateTime) : event.date;
  const timeLabel = event.dateTime ? formatEventTime(event.dateTime) : event.time;
  const categoryLabel = formatCategoryLabel(event.category);
  const cover = getEventCoverImage(event);
  const hasSeatsField = typeof event.seatsAvailable === 'number';
  const isPast = event.dateTime ? isEventPast(event.dateTime) : false;
  const isSoldOut = hasSeatsField && isEventSoldOut(event.seatsAvailable);

  // Only navigate to /events/:id for real backend events (with Mongo _id); landing showcase items route to /events
  const detailsRoute = event._id ? `/events/${event._id}` : '/events';

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-all duration-200 hover:shadow-card-hover ${
        compact
          ? 'hover:-translate-y-1 motion-reduce:hover:translate-y-0'
          : ''
      }`}
    >
      {/* Event cover image with consistent aspect ratio and status badge */}
      <div
        className={`relative w-full overflow-hidden bg-background ${
          compact ? 'aspect-video' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={cover.image}
          alt={cover.imageAlt}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_COVER_IMAGE.image;
          }}
          className={`h-full w-full object-cover ${
            compact
              ? 'transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100'
              : ''
          } ${isPast || isSoldOut ? 'opacity-80' : ''}`}
        />

        {isPast ? (
          <span className="absolute top-3 right-3 rounded-full bg-text/85 px-3 py-1 text-xs font-semibold text-surface">
            Event Ended
          </span>
        ) : isSoldOut ? (
          <span className="absolute top-3 right-3 rounded-full bg-error px-3 py-1 text-xs font-semibold text-surface">
            Sold Out
          </span>
        ) : null}
      </div>

      <div className={`flex flex-1 flex-col ${compact ? 'p-5' : 'p-5 sm:p-6'}`}>
        {/* Category badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
            {categoryLabel}
          </span>
          {event.eventCode && (
            <span className="text-xs font-medium text-muted">
              {event.eventCode}
            </span>
          )}
        </div>

        {/* Event title */}
        <h3
          className={`text-lg font-semibold leading-snug text-text ${
            compact ? 'mt-2.5' : 'mt-3'
          }`}
        >
          {title}
        </h3>

        {/* Event schedule, venue, and availability metadata */}
        <dl
          className={`text-sm text-muted ${
            compact ? 'mt-3 space-y-1.5' : 'mt-4 space-y-2'
          }`}
        >
          <div className="flex items-center gap-2">
            <dt className="sr-only">Date</dt>
            <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd>{dateLabel}</dd>
          </div>

          <div className="flex items-center gap-2">
            <dt className="sr-only">Time</dt>
            <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd>{timeLabel}</dd>
          </div>

          <div className="flex items-start gap-2">
            <dt className="sr-only">Location</dt>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd className="line-clamp-2">{location}</dd>
          </div>

          {hasSeatsField && (
            <div className="flex items-center gap-2">
              <dt className="sr-only">Availability</dt>
              <Ticket
                className={`h-4 w-4 shrink-0 ${
                  isPast || isSoldOut ? 'text-muted' : 'text-success'
                }`}
                aria-hidden="true"
              />
              <dd
                className={
                  isPast
                    ? 'font-medium text-muted'
                    : isSoldOut
                      ? 'font-semibold text-error'
                      : 'font-medium text-success'
                }
              >
                {isPast
                  ? 'Booking closed'
                  : isSoldOut
                    ? 'Sold out (0 tickets left)'
                    : `${event.seatsAvailable} ${
                        event.seatsAvailable === 1 ? 'ticket' : 'tickets'
                      } available`}
              </dd>
            </div>
          )}
        </dl>

        {/* Price and action footer */}
        <div className={`mt-auto ${compact ? 'pt-4' : 'pt-6'}`}>
          <div
            className={`flex items-center justify-between gap-4 border-t border-border ${
              compact ? 'pt-3.5' : 'pt-4'
            }`}
          >
            <div>
              <span className="block text-xs text-muted">Ticket Price</span>
              <span className="text-lg font-bold text-text">
                {formatPriceINR(price)}
              </span>
            </div>

            <Button to={detailsRoute} variant="outline">
              View Details
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
