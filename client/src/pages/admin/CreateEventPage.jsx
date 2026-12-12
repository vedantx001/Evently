import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import EventForm from '../../components/admin/EventForm';
import AdminLayout from '../../components/layout/AdminLayout';
import { getApiErrorMessage } from '../../services/api';
import { createEvent } from '../../services/eventService';

// Admin Create Event page connected to POST /api/events
function CreateEventPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleCreate = async (payload) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setApiError('');

    try {
      const data = await createEvent(payload);
      toast.success(data.message || 'Event created successfully');
      navigate('/admin/events');
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Unable to create event. Please check your inputs and try again.',
      );
      setApiError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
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
          onSubmit={handleCreate}
          onCancel={() => navigate('/admin/events')}
          isSubmitting={isSubmitting}
          apiError={apiError}
          onClearApiError={() => setApiError('')}
        />
      </div>
    </AdminLayout>
  );
}

export default CreateEventPage;
