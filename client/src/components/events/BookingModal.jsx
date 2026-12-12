import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '../../services/api';
import { bookEventTickets } from '../../services/bookingService';
import {
  formatCurrencyINR,
  formatEventDate,
  formatEventTime,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

// Confirmation modal connected to POST /api/events/:id/book with loading, error, and success states
function BookingModal({
  isOpen,
  onClose,
  event,
  quantity,
  onBookingSuccess,
  onRefreshEvent,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!event) return null;

  const estimatedTotal = Math.round(event.ticketPrice * quantity * 100) / 100;

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage('');
    setConfirmedBooking(null);
    onClose();
  };

  const handleConfirmBooking = async () => {
    if (isSubmitting || confirmedBooking) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Send only { tickets }; backend resolves user from JWT and computes authoritative totalPrice
      const data = await bookEventTickets(event._id, quantity);
      setConfirmedBooking(data.booking || { tickets: quantity, totalPrice: estimatedTotal });
      toast.success(data.message || 'Booking successful');
      await onBookingSuccess();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Unable to complete your booking. Please try again.',
      );
      setErrorMessage(message);
      toast.error(message);

      // Refresh event availability when seats or event status may have changed concurrently
      if (error?.response?.status === 400 || error?.response?.status === 404) {
        await onRefreshEvent();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={confirmedBooking ? 'Booking Confirmed' : 'Confirm Ticket Booking'}
    >
      {confirmedBooking ? (
        <div className="space-y-4">
          <div
            role="status"
            className="flex items-start gap-3 rounded-button border border-success/30 bg-success/10 p-3.5 text-sm text-success"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Your tickets have been booked!</p>
              <p className="mt-0.5 text-xs">
                Seats have been reserved for {event.name}.
              </p>
            </div>
          </div>

          <dl className="space-y-2.5 rounded-button border border-border bg-background p-4 text-sm">
            <div className="flex items-center justify-between text-muted">
              <dt>Event</dt>
              <dd className="font-semibold text-text">{event.name}</dd>
            </div>
            <div className="flex items-center justify-between text-muted">
              <dt>Tickets Booked</dt>
              <dd className="font-medium text-text">
                {confirmedBooking.tickets}{' '}
                {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-base font-bold text-text">
              <dt>Total Paid</dt>
              <dd>{formatCurrencyINR(confirmedBooking.totalPrice)}</dd>
            </div>
          </dl>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={handleClose}>
              Done
            </Button>
            <Button to="/my-bookings" variant="primary" onClick={handleClose}>
              View My Bookings
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-button border border-border bg-background p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text">{event.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatEventDate(event.dateTime)} &middot; {formatEventTime(event.dateTime)}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{event.venue}</p>
              </div>
            </div>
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

          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-muted">
              <dt>Price per ticket</dt>
              <dd className="font-medium text-text">
                {formatCurrencyINR(event.ticketPrice)}
              </dd>
            </div>
            <div className="flex items-center justify-between text-muted">
              <dt>Ticket quantity</dt>
              <dd className="font-medium text-text">
                {quantity} {quantity === 1 ? 'ticket' : 'tickets'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-text">
              <dt>Total Amount</dt>
              <dd>{formatCurrencyINR(estimatedTotal)}</dd>
            </div>
          </dl>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmBooking}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Booking...</span>
                </>
              ) : (
                <span>Confirm Booking</span>
              )}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default BookingModal;
