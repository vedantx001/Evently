import { AlertTriangle, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

// Reusable confirmation modal for deleting an event while respecting booking restrictions
function DeleteEventModal({ isOpen, onClose, event, hasBookings, onConfirmDelete }) {
  if (!event) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Event">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-button border border-error/25 bg-error/10 p-3.5 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {hasBookings
                ? 'Deletion Blocked by Existing Bookings'
                : 'This action cannot be undone.'}
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {hasBookings
                ? 'Cannot delete this event because it is referenced by existing bookings.'
                : 'Deleting this event will permanently remove it from the active event list.'}
            </p>
          </div>
        </div>

        <div className="rounded-button border border-border bg-background p-3.5">
          <p className="text-xs font-medium text-muted">Event to delete</p>
          <p className="mt-1 text-sm font-semibold text-text">{event.name}</p>
          <p className="mt-0.5 text-xs text-muted">{event.eventCode}</p>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <button
            type="button"
            disabled={hasBookings}
            onClick={() => onConfirmDelete(event)}
            className="inline-flex items-center justify-center gap-2 rounded-button bg-error px-5 py-2.5 text-sm font-medium text-surface transition-colors duration-200 hover:bg-error/90 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Event</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default DeleteEventModal;
