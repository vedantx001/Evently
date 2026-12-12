import { Link } from 'react-router-dom';
import { ArrowRight, CalendarX2 } from 'lucide-react';
import {
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';

// Read-only overview table showing the next five upcoming events from the backend
function UpcomingEventsTable({ events = [] }) {
  return (
    <section
      aria-labelledby="upcoming-events-heading"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      {/* Section header with link to Manage Events */}
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="upcoming-events-heading"
            className="text-lg font-semibold text-text"
          >
            Upcoming Events
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Next five upcoming events sorted by nearest date.
          </p>
        </div>

        <Link
          to="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors duration-200 hover:text-primary-hover"
        >
          <span>Manage Events</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
            <CalendarX2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-text">
            No upcoming events scheduled
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
            There are no upcoming events to preview right now. Visit Manage Events to
            create or schedule new events.
          </p>
          <div className="mt-5">
            <Button to="/admin/events" variant="primary">
              <span>Manage Events</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-left text-sm">
            <thead className="bg-background text-xs font-semibold tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Event
                </th>
                <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                  Date
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Location
                </th>
                <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                  Seats Available
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border bg-surface">
              {events.map((event) => {
                const seatsAvailable = Math.max(0, Number(event?.seatsAvailable) || 0);

                return (
                  <tr
                    key={event._id}
                    className="transition-colors duration-150 hover:bg-background/60"
                  >
                    <td className="px-5 py-4">
                      <div className="min-w-44">
                        <p className="font-semibold text-text">{event.name}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {event.eventCode} &middot; {formatCategoryLabel(event.category)}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="font-medium text-text">
                        {formatEventDate(event.dateTime)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatEventTime(event.dateTime)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="max-w-xs truncate text-muted" title={event.venue}>
                        {event.venue}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {seatsAvailable === 0 ? (
                        <span className="inline-flex rounded-full bg-error/10 px-2.5 py-1 text-xs font-semibold text-error">
                          Sold Out
                        </span>
                      ) : (
                        <p className="font-medium text-text">
                          {seatsAvailable}{' '}
                          <span className="text-xs font-normal text-muted">
                            available
                          </span>
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default UpcomingEventsTable;
