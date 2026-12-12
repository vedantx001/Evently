import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarX2 } from 'lucide-react';
import toast from 'react-hot-toast';
import EventForm from '../../components/admin/EventForm';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { useEvents } from '../../hooks/useEvents';

// Admin Edit Event page pre-populated with existing event values
function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, getEventById, updateEvent } = useEvents();

  const event = getEventById(id);

  if (!event) {
    return (
      <AdminLayout>
        <div className="mx-auto max-w-lg py-12">
          <div className="rounded-card border border-border bg-surface p-8 text-center shadow-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <CalendarX2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              Event Not Found
            </h1>
            <p className="mt-2 text-sm text-muted">
              The event you tried to edit does not exist or has already been deleted.
            </p>
            <div className="mt-6">
              <Button to="/admin/events" variant="primary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Manage Events</span>
              </Button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const handleUpdate = (payload, additionalSeats) => {
    const result = updateEvent(event._id, payload, additionalSeats);
    if (result.error) {
      return result;
    }

    toast.success(`"${result.event.name}" updated`);
    navigate('/admin/events');
    return result;
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/admin/events"
          className="inline-flex items-center gap-1.5 rounded-button py-1 text-sm font-medium text-muted transition-colors duration-200 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Manage Events</span>
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Edit Event
          </h1>
          <p className="mt-1.5 text-sm text-muted sm:text-base">
            Update event details for <span className="font-medium text-text">{event.name}</span>.
          </p>
        </div>

        <EventForm
          mode="edit"
          initialEvent={event}
          existingEvents={events}
          onSubmit={handleUpdate}
          onCancel={() => navigate('/admin/events')}
        />
      </div>
    </AdminLayout>
  );
}

export default EditEventPage;
