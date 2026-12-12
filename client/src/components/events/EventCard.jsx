import { ArrowRight, Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import {
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
  formatPriceINR,
  isEventPast,
  isEventSoldOut,
} from '../../utils/eventHelpers';
import { DEFAULT_EVENT_IMAGE, getEventImage } from '../../utils/getEventImage';
import Button from '../ui/Button';

// Reusable event card supporting static landing showcase items (`compact`) and Explore Events (`variant="explore"`)
function EventCard({ event, compact = false, variant = 'default' }) {
  const isExplore = variant === 'explore';
  const useEnhancedCard = compact || isExplore;

  const title = event.name || event.title;
  const location = event.venue || event.location;
  const price = event.ticketPrice ?? event.price ?? 0;
  const dateLabel = event.dateTime ? formatEventDate(event.dateTime) : event.date;
  const timeLabel = event.dateTime ? formatEventTime(event.dateTime) : event.time;
  const categoryLabel = formatCategoryLabel(event.category);
  const imageSrc = getEventImage(event?.category);
  const imageAlt =
    event?.imageAlt || (title ? `${title} (${categoryLabel} event)` : `${categoryLabel} event`);
  const hasSeatsField = typeof event.seatsAvailable === 'number';
  const isPast = event.dateTime ? isEventPast(event.dateTime) : false;
  const isSoldOut = hasSeatsField && isEventSoldOut(event.seatsAvailable);

  // Only navigate to /events/:id for real backend events (with Mongo _id); landing showcase items route to /events
  const detailsRoute = event._id ? `/events/${event._id}` : '/events';

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-all duration-200 hover:shadow-card-hover ${
        useEnhancedCard
          ? 'hover:-translate-y-1 motion-reduce:hover:translate-y-0'
          : ''
      }`}
    >
      {/* Event cover image with consistent aspect ratio and status badge */}
      <div
        className={`relative w-full overflow-hidden bg-background ${
          useEnhancedCard ? 'aspect-video' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_EVENT_IMAGE;
          }}
          className={`h-full w-full object-cover ${
            useEnhancedCard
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

      <div
        className={`flex flex-1 flex-col ${
          isExplore
            ? 'p-4 sm:p-5'
            : compact
              ? 'p-5'
              : 'p-5 sm:p-6'
        }`}
      >
        {/* Category badge (hidden on Explore Events cards) */}
        {!isExplore && (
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
        )}

        {/* Event title */}
        <h3
          className={`text-lg font-semibold leading-snug text-text ${
            isExplore ? 'mt-0' : compact ? 'mt-2.5' : 'mt-3'
          }`}
        >
          {title}
        </h3>

        {/* Event schedule, venue, and availability metadata */}
        <dl
          className={`text-sm text-muted ${
            useEnhancedCard ? 'mt-2.5 space-y-1.5' : 'mt-4 space-y-2'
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
            <dd className={isExplore ? 'line-clamp-1' : 'line-clamp-2'} title={location}>
              {location}
            </dd>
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
        <div className={`mt-auto ${useEnhancedCard ? 'pt-3.5' : 'pt-6'}`}>
          <div
            className={`flex items-center justify-between gap-4 border-t border-border ${
              useEnhancedCard ? 'pt-3' : 'pt-4'
            }`}
          >
            <div>
              <span className="block text-xs text-muted">Ticket Price</span>
              <span className="text-lg font-bold text-text">
                {formatPriceINR(price)}
              </span>
            </div>

            <Button
              to={detailsRoute}
              variant="outline"
              className={isExplore ? 'px-4 py-2' : ''}
            >
              <span>View Details</span>
              {isExplore && (
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              )}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
