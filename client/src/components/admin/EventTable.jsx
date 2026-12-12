import { Link } from 'react-router-dom';
import { CalendarX2, Eye, Pencil, Trash2 } from 'lucide-react';
import {
  formatCategoryLabel,
  formatEventDate,
  formatEventTime,
  formatPriceINR,
  getEventStatus,
} from '../../utils/eventHelpers';

// Responsive event management table for administrator CRUD actions
function EventTable({ events, hasEventBookings, onDeleteRequest, hasSearchQuery, onClearSearch }) {
  if (events.length === 0) {
    return (
      <div className="rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
          <CalendarX2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-text">
          {hasSearchQuery ? 'No matching events found' : 'No events created yet'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {hasSearchQuery
            ? 'No events match your current search term. Try another keyword or clear the search.'
            : 'Get started by creating your first event using the button above.'}
        </p>
        {hasSearchQuery && (
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-5 inline-flex items-center justify-center rounded-button border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors duration-200 hover:bg-background"
          >
            Clear Search
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left text-sm">
          <thead className="bg-background text-xs font-semibold tracking-wider text-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Event Name
              </th>
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Date
              </th>
              <th scope="col" className="px-5 py-3.5">
                Location
              </th>
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Price
              </th>
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Seats Available
              </th>
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border bg-surface">
            {events.map((event) => {
              const status = getEventStatus(event);
              const hasBookings = hasEventBookings(event._id);

              return (
                <tr
                  key={event._id}
                  className="transition-colors duration-150 hover:bg-background/60"
                >
                  <td className="px-5 py-4">
                    <div className="min-w-48">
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

                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-text">
                    {formatPriceINR(event.ticketPrice)}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <p className="font-medium text-text">
                      {event.seatsAvailable}{' '}
                      <span className="text-xs font-normal text-muted">available</span>
                    </p>
                    {hasBookings && (
                      <span className="mt-1 inline-block rounded-full bg-warning/10 px-2 py-0.5 text-[11px] font-medium text-warning">
                        Has bookings
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        status.key === 'past'
                          ? 'bg-background text-muted'
                          : status.key === 'sold-out'
                            ? 'bg-error/10 text-error'
                            : 'bg-success/10 text-success'
                      }`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={`/events/${event._id}`}
                        aria-label={`View ${event.name}`}
                        title="View event"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-button border border-border bg-surface text-muted transition-colors duration-200 hover:bg-background hover:text-primary"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Link>

                      <Link
                        to={`/admin/events/${event._id}/edit`}
                        aria-label={`Edit ${event.name}`}
                        title="Edit event"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-button border border-border bg-surface text-muted transition-colors duration-200 hover:bg-background hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDeleteRequest(event)}
                        aria-label={`Delete ${event.name}`}
                        title="Delete event"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-button border border-border bg-surface text-muted transition-colors duration-200 hover:border-error/30 hover:bg-error/10 hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EventTable;
