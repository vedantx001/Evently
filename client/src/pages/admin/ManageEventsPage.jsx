import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Plus, RefreshCw, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DeleteEventModal from '../../components/admin/DeleteEventModal';
import EventTable from '../../components/admin/EventTable';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { getApiErrorMessage } from '../../services/api';
import { deleteEvent, getEvents } from '../../services/eventService';

// Admin Manage Events page integrated with GET /api/events and DELETE /api/events/:id
function ManageEventsPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventToDelete, setEventToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const loadEvents = async () => {
      try {
        const data = await getEvents();
        if (!isCancelled) {
          setEvents(data);
          setErrorMessage('');
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            getApiErrorMessage(error, 'Unable to load events. Please try again.'),
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadEvents();
    return () => {
      isCancelled = true;
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage('');
    setReloadCount((prev) => prev + 1);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = events.filter((event) => {
    if (!normalizedQuery) return true;

    return (
      event.name.toLowerCase().includes(normalizedQuery) ||
      event.eventCode.toLowerCase().includes(normalizedQuery) ||
      event.venue.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleOpenDeleteModal = (event) => {
    setDeleteError('');
    setEventToDelete(event);
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;
    setDeleteError('');
    setEventToDelete(null);
  };

  const handleConfirmDelete = async (event) => {
    if (isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      const data = await deleteEvent(event._id);
      setEvents((prev) => prev.filter((item) => item._id !== event._id));
      toast.success(data.message || `"${event.name}" deleted`);
      setEventToDelete(null);
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Unable to delete event. Please try again.',
      );
      setDeleteError(message);
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Page heading & primary CTA */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Manage Events
            </h1>
            <p className="mt-1 text-sm text-muted">
              Create, review, update, and remove events in the Evently catalog.
            </p>
          </div>

          <Button to="/admin/events/create" variant="primary" className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Event</span>
          </Button>
        </div>

        {/* Compact search bar and count */}
        <div className="flex flex-col gap-2.5 rounded-card border border-border bg-surface p-3 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="relative w-full sm:max-w-md">
            <label htmlFor="admin-events-search" className="sr-only">
              Search events by name, code, or location
            </label>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
              <Search className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              id="admin-events-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, event code, or location..."
              className="w-full rounded-button border border-border bg-surface py-2 pr-9 pl-9 text-sm text-text placeholder:text-muted transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear event search"
                className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted transition-colors duration-200 hover:text-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {!isLoading && !errorMessage && (
            <p className="text-xs text-muted sm:text-sm">
              Showing <span className="font-semibold text-text">{filteredEvents.length}</span>{' '}
              of <span className="font-semibold text-text">{events.length}</span>{' '}
              {events.length === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        {/* Loading, error, or events table */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-16 text-center shadow-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-muted">
              Loading events...
            </p>
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-card border border-error/30 bg-surface px-6 py-12 text-center shadow-card"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-text">
              Could Not Load Events
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {errorMessage}
            </p>
            <div className="mt-6">
              <Button type="button" variant="primary" onClick={handleRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
            </div>
          </div>
        ) : (
          <EventTable
            events={filteredEvents}
            onDeleteRequest={handleOpenDeleteModal}
            hasSearchQuery={Boolean(normalizedQuery)}
            onClearSearch={() => setSearchQuery('')}
          />
        )}
      </div>

      {/* Delete confirmation modal */}
      <DeleteEventModal
        isOpen={Boolean(eventToDelete)}
        onClose={handleCloseDeleteModal}
        event={eventToDelete}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onConfirmDelete={handleConfirmDelete}
      />
    </AdminLayout>
  );
}

export default ManageEventsPage;
