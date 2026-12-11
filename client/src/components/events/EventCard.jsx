import { Calendar, Clock, MapPin } from 'lucide-react';
import Button from '../ui/Button';

// Reusable event card component driven by props for landing and future listing pages
function EventCard({ event }) {
  const { title, category, date, time, location, price, image, imageAlt } = event;

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      {/* Event cover image with consistent aspect ratio */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-background">
        <img
          src={image}
          alt={imageAlt || title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Category badge */}
        <div>
          <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
            {category}
          </span>
        </div>

        {/* Event title */}
        <h3 className="mt-3 text-lg font-semibold leading-snug text-text">
          {title}
        </h3>

        {/* Event schedule and venue metadata */}
        <dl className="mt-4 space-y-2 text-sm text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Date</dt>
            <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd>{date}</dd>
          </div>

          <div className="flex items-center gap-2">
            <dt className="sr-only">Time</dt>
            <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd>{time}</dd>
          </div>

          <div className="flex items-center gap-2">
            <dt className="sr-only">Location</dt>
            <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <dd>{location}</dd>
          </div>
        </dl>

        {/* Price and action footer */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <span className="block text-xs text-muted">Ticket Price</span>
            <span className="text-lg font-bold text-text">₹{price}</span>
          </div>

          <Button to="/events" variant="outline">
            View Details
          </Button>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
