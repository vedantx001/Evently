import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarX2,
  Clock,
  Hash,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Tag,
  Ticket,
} from 'lucide-react';
import BookingPanel from '../components/events/BookingPanel';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { getApiErrorMessage } from '../services/api';
import { getEventById } from '../services/eventService';
import {
  DEFAULT_COVER_IMAGE,
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
  formatPriceINR,
  getEventCoverImage,
  getEventStatus,
} from '../utils/eventHelpers';

// Event Details page displaying real backend event info and booking panel
function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isInvalidId, setIsInvalidId] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const loadEvent = async () => {
      try {
        const fetchedEvent = await getEventById(id);
        if (!isCancelled) {
          setEvent(fetchedEvent);
          setErrorMessage('');
          setIsInvalidId(false);
        }
      } catch (error) {
        if (!isCancelled) {
          if (error?.isInvalidId) {
            setIsInvalidId(true);
            setEvent(null);
          } else {
            setErrorMessage(
              getApiErrorMessage(error, 'Unable to load event details. Please try again.'),
            );
          }
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadEvent();
    return () => {
      isCancelled = true;
    };
  }, [id, reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage('');
    setIsInvalidId(false);
    setReloadCount((prev) => prev + 1);
  };

  const refreshEventSilently = useCallback(async () => {
    try {
      const fetchedEvent = await getEventById(id);
      setEvent(fetchedEvent);
    } catch {
      // Keep current view state if background refresh fails
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-text">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="flex items-center gap-2.5 text-sm font-medium text-muted">
            <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            <span>Loading event details...</span>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-text">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="w-full max-w-lg rounded-card border border-error/30 bg-surface p-8 text-center shadow-card"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              Failed to Load Event
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {errorMessage}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button type="button" variant="primary" onClick={handleRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
              <Button to="/events" variant="outline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Events</span>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!event || isInvalidId) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-text">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <CalendarX2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              {isInvalidId ? 'Invalid Event ID' : 'Event Not Found'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {isInvalidId
                ? 'The event identifier in the URL is not valid.'
                : 'This event could not be found, may have been removed, or has already started.'}
            </p>
            <div className="mt-6">
              <Button to="/events" variant="primary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Events</span>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const cover = getEventCoverImage(event);
  const status = getEventStatus(event);
  const categoryLabel = formatCategoryLabel(event.category);
  const dateLabel = formatEventDate(event.dateTime);
  const timeLabel = formatEventTime(event.dateTime);

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Back navigation link */}
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-button py-1 text-sm font-medium text-muted transition-colors duration-200 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Events</span>
          </Link>

          {/* Two-column desktop layout: event info on left, booking panel on right */}
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
            <div className="space-y-6 lg:col-span-2">
              {/* Large cover image */}
              <div className="relative overflow-hidden rounded-card border border-border bg-surface shadow-card">
                <div className="aspect-[16/9] w-full bg-background">
                  <img
                    src={cover.image}
                    alt={cover.imageAlt}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_COVER_IMAGE.image;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Primary event overview card */}
              <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                    {categoryLabel}
                  </span>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      status.key === 'past'
                        ? 'bg-background text-muted'
                        : status.key === 'sold-out'
                          ? 'bg-error/10 text-error'
                          : 'bg-success/10 text-success'
                    }`}
                  >
                    {status.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted">
                    <Hash className="h-3 w-3" aria-hidden="true" />
                    {event.eventCode}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                  {event.name}
                </h1>

                {/* Schedule and venue summary */}
                <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="text-xs font-medium text-muted">Date</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-text">
                        {dateLabel}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="text-xs font-medium text-muted">Start Time</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-text">
                        {timeLabel}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:col-span-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="text-xs font-medium text-muted">Venue</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-text">
                        {event.venue}
                      </dd>
                    </div>
                  </div>
                </dl>

                {/* Complete event overview derived from backend Event details */}
                <div className="mt-6 space-y-3">
                  <h2 className="text-lg font-semibold text-text">About This Event</h2>
                  <p className="text-sm leading-relaxed text-muted sm:text-base">
                    Join us for <span className="font-medium text-text">{event.name}</span>{' '}
                    ({event.eventCode}), a curated {categoryLabel.toLowerCase()} experience hosted
                    at <span className="font-medium text-text">{event.venue}</span> on{' '}
                    <span className="font-medium text-text">
                      {dateLabel} at {timeLabel}
                    </span>
                    .
                  </p>
                  <p className="text-sm leading-relaxed text-muted sm:text-base">
                    Tickets are priced at{' '}
                    <span className="font-medium text-text">
                      {formatPriceINR(event.ticketPrice)}
                    </span>{' '}
                    per attendee with{' '}
                    <span className="font-medium text-text">
                      {event.seatsAvailable}
                    </span>{' '}
                    {event.seatsAvailable === 1 ? 'seat' : 'seats'} currently available.
                  </p>
                </div>

                {/* Key event metadata & booking policy summary */}
                <div className="mt-6 rounded-button border border-border bg-background p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-text">
                    Event Information &amp; Booking Rules
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-muted">
                    <li className="flex items-center gap-2">
                      <Tag className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        Category: <strong className="text-text">{categoryLabel}</strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        Available Capacity:{' '}
                        <strong className="text-text">
                          {event.seatsAvailable}{' '}
                          {event.seatsAvailable === 1 ? 'ticket' : 'tickets'}
                        </strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        Tickets can only be booked for upcoming events while seats remain
                        available.
                      </span>
                    </li>
                  </ul>
                </div>
              </section>
            </div>

            {/* Ticket booking panel */}
            <div className="lg:col-span-1">
              <BookingPanel
                event={event}
                onRefreshEvent={refreshEventSilently}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default EventDetailsPage;
