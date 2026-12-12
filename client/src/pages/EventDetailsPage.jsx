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
} from 'lucide-react';
import BookingPanel from '../components/events/BookingPanel';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { getApiErrorMessage } from '../services/api';
import { getEventById } from '../services/eventService';
import {
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
  getEventStatus,
} from '../utils/eventHelpers';
import { DEFAULT_EVENT_IMAGE, getEventImage } from '../utils/getEventImage';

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

  const status = getEventStatus(event);
  const categoryLabel = formatCategoryLabel(event.category);
  const imageSrc = getEventImage(event.category);
  const dateLabel = formatEventDate(event.dateTime);
  const timeLabel = formatEventTime(event.dateTime);

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header above main grid: back link, badges, and event title */}
          <div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 rounded-button py-1 text-sm font-medium text-muted transition-colors duration-200 hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Events</span>
            </Link>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                {categoryLabel}
              </span>
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  status.key === 'past'
                    ? 'bg-surface text-muted border border-border'
                    : status.key === 'sold-out'
                      ? 'bg-error/10 text-error'
                      : 'bg-success/10 text-success'
                }`}
              >
                {status.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
                <Hash className="h-3 w-3" aria-hidden="true" />
                {event.eventCode}
              </span>
            </div>

            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              {event.name}
            </h1>
          </div>

          {/* Responsive grid: 1-col mobile, 2-col tablet/small desktop, 3-col (30/40/30) large desktop */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start xl:grid-cols-10">
            {/* Left column (30% on large desktop): compact event image */}
            <div className="md:col-span-7 md:col-start-1 md:row-start-1 xl:col-span-3 xl:col-start-1 xl:row-start-1">
              <div className="overflow-hidden rounded-card border border-border bg-surface p-1.5 shadow-card">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-background xl:aspect-[4/3]">
                  <img
                    src={imageSrc}
                    alt={`${event.name} (${categoryLabel} event)`}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_EVENT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Middle column (40% on large desktop): schedule, venue, description, and booking rules */}
            <section className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6 md:col-span-7 md:col-start-1 md:row-start-2 xl:col-span-4 xl:col-start-4 xl:row-start-1">
              {/* Schedule and venue summary */}
              <dl className="grid grid-cols-1 gap-4 border-b border-border pb-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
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

              {/* About This Event */}
              <div className="mt-4 space-y-2">
                <h2 className="text-base font-semibold text-text">About This Event</h2>
                <p className="text-sm leading-relaxed text-muted">
                  Join us for <span className="font-medium text-text">{event.name}</span>, a
                  curated {categoryLabel.toLowerCase()} experience hosted at{' '}
                  <span className="font-medium text-text">{event.venue}</span>. Reserve your
                  seats in advance to guarantee entry for this session.
                </p>
              </div>

              {/* Compact booking policy rules */}
              <div className="mt-4 rounded-button border border-border bg-background p-3.5 sm:p-4">
                <h3 className="text-xs font-semibold tracking-wide text-text uppercase">
                  Booking Rules
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-muted sm:text-sm">
                  <li className="flex items-start gap-2">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      Tickets can only be booked for upcoming events while seats remain
                      available.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      Confirmed bookings can be cancelled before the event starts from My
                      Bookings.
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Right column (30% on large desktop): sticky ticket booking panel */}
            <div className="md:col-span-5 md:col-start-8 md:row-start-1 md:row-span-2 md:sticky md:top-20 xl:col-span-3 xl:col-start-8 xl:row-start-1 xl:row-span-1">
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
