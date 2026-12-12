import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DeleteEventModal from '../../components/admin/DeleteEventModal';
import EventTable from '../../components/admin/EventTable';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { useEvents } from '../../hooks/useEvents';

// Admin Manage Events page with search, responsive table, and confirmed local deletion
function ManageEventsPage() {
  const { events, hasEventBookings, deleteEvent } = useEvents();
  const [searchQuery, setSearchQuery] = useState('');
  const [eventToDelete, setEventToDelete] = useState(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = events.filter((event) => {
    if (!normalizedQuery) return true;

    return (
      event.name.toLowerCase().includes(normalizedQuery) ||
      event.eventCode.toLowerCase().includes(normalizedQuery) ||
      event.venue.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleConfirmDelete = (event) => {
    const result = deleteEvent(event._id);
    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(`"${event.name}" deleted`);
    setEventToDelete(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page heading & primary CTA */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Manage Events
            </h1>
            <p className="mt-1.5 text-sm text-muted sm:text-base">
              Create, review, update, and remove events in the Evently catalog.
            </p>
          </div>

          <Button to="/admin/events/create" variant="primary" className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Event</span>
          </Button>
        </div>

        {/* Search bar and count */}
        <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <label htmlFor="admin-events-search" className="sr-only">
              Search events by name, code, or location
            </label>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
              <Search className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              id="admin-events-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, event code, or location..."
              className="w-full rounded-button border border-border bg-surface py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-muted transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear event search"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted transition-colors duration-200 hover:text-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-sm text-muted">
            Showing <span className="font-semibold text-text">{filteredEvents.length}</span>{' '}
            of <span className="font-semibold text-text">{events.length}</span>{' '}
            {events.length === 1 ? 'event' : 'events'}
          </p>
        </div>

        {/* Responsive events table */}
        <EventTable
          events={filteredEvents}
          hasEventBookings={hasEventBookings}
          onDeleteRequest={(event) => setEventToDelete(event)}
          hasSearchQuery={Boolean(normalizedQuery)}
          onClearSearch={() => setSearchQuery('')}
        />
      </div>

      {/* Delete confirmation modal */}
      <DeleteEventModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        event={eventToDelete}
        hasBookings={eventToDelete ? hasEventBookings(eventToDelete._id) : false}
        onConfirmDelete={handleConfirmDelete}
      />
    </AdminLayout>
  );
}

export default ManageEventsPage;
