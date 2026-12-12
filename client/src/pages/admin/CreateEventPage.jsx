import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import EventForm from '../../components/admin/EventForm';
import AdminLayout from '../../components/layout/AdminLayout';
import { useEvents } from '../../hooks/useEvents';

// Admin Create Event page sharing EventForm with EditEventPage
function CreateEventPage() {
  const navigate = useNavigate();
  const { events, createEvent } = useEvents();

  const handleCreate = (payload) => {
    const result = createEvent(payload);
    if (result.error) {
      return result;
    }

    toast.success(`"${result.event.name}" created`);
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
            Create Event
          </h1>
          <p className="mt-1.5 text-sm text-muted sm:text-base">
            Add a new event with schedule, venue, pricing, and initial seat capacity.
          </p>
        </div>

        <EventForm
          mode="create"
          existingEvents={events}
          onSubmit={handleCreate}
          onCancel={() => navigate('/admin/events')}
        />
      </div>
    </AdminLayout>
  );
}

export default CreateEventPage;
