import { AlertCircle, AlertTriangle, Loader2, XCircle } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

// Confirmation modal connected to POST /api/bookings/:id/cancel
function CancelBookingModal({
  isOpen,
  onClose,
  booking,
  isCancelling,
  errorMessage,
  onConfirmCancel,
}) {
  if (!booking) return null;

  const eventName = booking.event?.name || 'Selected Event';

  const handleClose = () => {
    if (isCancelling) return;
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Cancel Booking">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-button border border-error/25 bg-error/10 p-3.5 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Are you sure you want to cancel this booking?</p>
            <p className="mt-1 text-xs leading-relaxed">
              This action cannot be undone. Your reserved seats will be released back to
              event availability.
            </p>
          </div>
        </div>

        <dl className="space-y-2.5 rounded-button border border-border bg-background p-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">Event</dt>
            <dd className="text-right font-semibold text-text">{eventName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">Booking Reference</dt>
            <dd className="font-medium text-text">{booking._id}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">Booked Tickets</dt>
            <dd className="font-medium text-text">
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </dd>
          </div>
        </dl>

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
            disabled={isCancelling}
          >
            Keep Booking
          </Button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onConfirmCancel(booking)}
            className="inline-flex items-center justify-center gap-2 rounded-button bg-error px-5 py-2.5 text-sm font-medium text-surface transition-colors duration-200 hover:bg-error/90 disabled:opacity-50"
          >
            {isCancelling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Cancelling...</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Cancel Booking</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default CancelBookingModal;
