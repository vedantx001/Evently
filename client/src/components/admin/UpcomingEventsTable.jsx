import { Link } from 'react-router-dom';
import { ArrowRight, CalendarX2 } from 'lucide-react';
import {
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';

// Compute safe seat totals and clamped occupancy percentage for an event row
function getOccupancyDetails(event) {
  const totalCapacity = Math.max(0, Number(event?.totalCapacity) || 0);
  const bookedSeats = Math.max(0, Number(event?.bookedSeats) || 0);
  const percent =
    totalCapacity > 0
      ? Math.min(100, Math.round((bookedSeats / totalCapacity) * 100))
      : 0;

  return { bookedSeats, totalCapacity, percent };
}

// Read-only overview table showing the next five upcoming events and seat occupancy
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
                <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                  Booked / Capacity
                </th>
                <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                  Occupancy
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border bg-surface">
              {events.map((event) => {
                const { bookedSeats, totalCapacity, percent } =
                  getOccupancyDetails(event);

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

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="font-semibold text-text">{bookedSeats}</span>
                      <span className="text-muted"> / {totalCapacity}</span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex min-w-36 items-center gap-3">
                        <div
                          role="progressbar"
                          aria-label={`${event.name} booking occupancy`}
                          aria-valuenow={percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="h-2 w-full overflow-hidden rounded-full bg-border"
                        >
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-xs font-semibold text-muted">
                          {percent}%
                        </span>
                      </div>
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
