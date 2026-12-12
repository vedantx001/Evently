import { AlertCircle, AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

// Confirmation modal connected to DELETE /api/events/:id with loading and backend restriction feedback
function DeleteEventModal({
  isOpen,
  onClose,
  event,
  isDeleting,
  errorMessage,
  onConfirmDelete,
}) {
  if (!event) return null;

  const handleClose = () => {
    if (isDeleting) return;
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Delete Event">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-button border border-error/25 bg-error/10 p-3.5 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">This action cannot be undone.</p>
            <p className="mt-1 text-xs leading-relaxed">
              Deleting this event will permanently remove it from the catalog. Events
              with existing bookings cannot be deleted.
            </p>
          </div>
        </div>

        <div className="rounded-button border border-border bg-background p-3.5">
          <p className="text-xs font-medium text-muted">Event to delete</p>
          <p className="mt-1 text-sm font-semibold text-text">{event.name}</p>
          <p className="mt-0.5 text-xs text-muted">{event.eventCode}</p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-button border border-error/30 bg-error/10 p-3.5 text-sm text-error"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirmDelete(event)}
            className="inline-flex items-center justify-center gap-2 rounded-button bg-error px-5 py-2.5 text-sm font-medium text-surface transition-colors duration-200 hover:bg-error/90 disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete Event</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default DeleteEventModal;
