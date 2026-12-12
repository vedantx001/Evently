import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarX2, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import EventForm from '../../components/admin/EventForm';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { getApiErrorMessage } from '../../services/api';
import {
  addEventSeats,
  getEventById,
  updateEvent,
} from '../../services/eventService';

// Admin Edit Event page connected to PUT /api/events/:id and POST /api/events/:id/add-seats
function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isInvalidId, setIsInvalidId] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const loadEvent = async () => {
      try {
        const fetchedEvent = await getEventById(id);
        if (!isCancelled) {
          setEvent(fetchedEvent);
          setLoadError('');
          setIsInvalidId(false);
        }
      } catch (error) {
        if (!isCancelled) {
          if (error?.isInvalidId) {
            setIsInvalidId(true);
            setEvent(null);
          } else {
            setLoadError(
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
    setLoadError('');
    setIsInvalidId(false);
    setReloadCount((prev) => prev + 1);
  };

  const handleUpdate = async (payload, additionalSeats) => {
    if (isSubmitting || !event) return;

    setIsSubmitting(true);
    setSubmitError('');
    let detailsSaved = false;

    try {
      const updated = await updateEvent(event._id, payload);
      detailsSaved = true;
      if (updated?.event) {
        setEvent(updated.event);
      }

      if (additionalSeats > 0) {
        const seatsRes = await addEventSeats(event._id, additionalSeats);
        if (seatsRes?.event) {
          setEvent(seatsRes.event);
        }
      }

      toast.success(updated?.message || 'Event updated successfully');
      navigate('/admin/events');
    } catch (error) {
      const baseMessage = getApiErrorMessage(
        error,
        'Unable to update event. Please check your inputs and try again.',
      );
      const message = detailsSaved
        ? `Event details were saved, but adding ${additionalSeats} additional seat(s) failed: ${baseMessage} You can retry saving to add the seats, or return to Manage Events.`
        : baseMessage;
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex items-center gap-2.5 text-sm font-medium text-muted">
            <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            <span>Loading event details...</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (loadError) {
    return (
      <AdminLayout>
        <div className="mx-auto max-w-lg py-12">
          <div
            role="alert"
            className="rounded-card border border-error/30 bg-surface p-8 text-center shadow-card"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              Failed to Load Event
            </h1>
            <p className="mt-2 text-sm text-muted">{loadError}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button type="button" variant="primary" onClick={handleRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
              <Button to="/admin/events" variant="outline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Manage Events</span>
              </Button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!event || isInvalidId) {
    return (
      <AdminLayout>
        <div className="mx-auto max-w-lg py-12">
          <div className="rounded-card border border-border bg-surface p-8 text-center shadow-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <CalendarX2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              {isInvalidId ? 'Invalid Event ID' : 'Event Not Found'}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {isInvalidId
                ? 'The event identifier in the URL is not valid.'
                : 'This event does not exist or was deleted.'}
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

  return (
    <AdminLayout>
      <div className="mx-auto max-w-3xl space-y-5">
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
          <p className="mt-1 text-sm text-muted">
            Update event details for{' '}
            <span className="font-medium text-text">{event.name}</span>.
          </p>
        </div>

        <EventForm
          mode="edit"
          initialEvent={event}
          onSubmit={handleUpdate}
          onCancel={() => navigate('/admin/events')}
          isSubmitting={isSubmitting}
          apiError={submitError}
          onClearApiError={() => setSubmitError('')}
        />
      </div>
    </AdminLayout>
  );
}

export default EditEventPage;
