import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Ticket } from 'lucide-react';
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

const CELEBRATION_DURATION_MS = 2000;

const CONFETTI_PIECES = [
  { tx: '-300px', ty: '-220px', rot: '-210deg', delay: '0ms', color: 'bg-primary', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '-220px', ty: '-270px', rot: '165deg', delay: '30ms', color: 'bg-success', size: 'h-3 w-2 rounded-xs' },
  { tx: '-130px', ty: '-290px', rot: '-140deg', delay: '15ms', color: 'bg-warning', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '-40px', ty: '-310px', rot: '185deg', delay: '45ms', color: 'bg-secondary', size: 'h-2 w-3.5 rounded-xs' },
  { tx: '50px', ty: '-305px', rot: '-175deg', delay: '20ms', color: 'bg-primary', size: 'h-3 w-3 rounded-sm' },
  { tx: '145px', ty: '-285px', rot: '150deg', delay: '50ms', color: 'bg-success', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '235px', ty: '-255px', rot: '-190deg', delay: '35ms', color: 'bg-warning', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '310px', ty: '-200px', rot: '220deg', delay: '60ms', color: 'bg-secondary', size: 'h-3 w-2 rounded-xs' },
  { tx: '-330px', ty: '-105px', rot: '175deg', delay: '40ms', color: 'bg-warning', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '-255px', ty: '-140px', rot: '-155deg', delay: '80ms', color: 'bg-secondary', size: 'h-2 w-3 rounded-xs' },
  { tx: '260px', ty: '-130px', rot: '140deg', delay: '70ms', color: 'bg-primary', size: 'h-2.5 w-3 rounded-xs' },
  { tx: '335px', ty: '-90px', rot: '-185deg', delay: '45ms', color: 'bg-success', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '-340px', ty: '25px', rot: '-200deg', delay: '55ms', color: 'bg-success', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '-240px', ty: '50px', rot: '160deg', delay: '95ms', color: 'bg-primary-light', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '245px', ty: '45px', rot: '-165deg', delay: '85ms', color: 'bg-warning', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '340px', ty: '30px', rot: '205deg', delay: '50ms', color: 'bg-primary', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '-295px', ty: '145px', rot: '185deg', delay: '65ms', color: 'bg-warning', size: 'h-3 w-2 rounded-xs' },
  { tx: '-190px', ty: '185px', rot: '-150deg', delay: '100ms', color: 'bg-primary', size: 'h-2.5 w-2.5 rounded-sm' },
  { tx: '195px', ty: '180px', rot: '170deg', delay: '90ms', color: 'bg-success', size: 'h-2.5 w-2.5 rounded-sm' },
  { tx: '300px', ty: '140px', rot: '-195deg', delay: '60ms', color: 'bg-secondary', size: 'h-3 w-2 rounded-xs' },
  { tx: '-130px', ty: '245px', rot: '-130deg', delay: '75ms', color: 'bg-success', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '-40px', ty: '260px', rot: '145deg', delay: '110ms', color: 'bg-secondary', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '50px', ty: '255px', rot: '-155deg', delay: '85ms', color: 'bg-primary-light', size: 'h-2.5 w-2.5 rounded-full' },
  { tx: '135px', ty: '240px', rot: '165deg', delay: '105ms', color: 'bg-warning', size: 'h-2.5 w-3.5 rounded-xs' },
  { tx: '-115px', ty: '-165px', rot: '120deg', delay: '25ms', color: 'bg-primary-light', size: 'h-2 w-2 rounded-full' },
  { tx: '115px', ty: '-160px', rot: '-125deg', delay: '35ms', color: 'bg-success', size: 'h-2 w-3 rounded-xs' },
  { tx: '-155px', ty: '95px', rot: '-140deg', delay: '70ms', color: 'bg-secondary', size: 'h-2 w-3 rounded-xs' },
  { tx: '155px', ty: '95px', rot: '135deg', delay: '75ms', color: 'bg-primary', size: 'h-2 w-2 rounded-full' },
];

// Confirmation modal connected to POST /api/events/:id/book with 2s center confetti and auto-close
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
  const [showConfetti, setShowConfetti] = useState(false);
  const celebrationTimerRef = useRef(null);

  const clearCelebrationTimer = () => {
    if (celebrationTimerRef.current) {
      window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearCelebrationTimer();
  }, []);

  if (!event) return null;

  const estimatedTotal = Math.round(event.ticketPrice * quantity * 100) / 100;

  const handleClose = () => {
    if (isSubmitting) return;
    clearCelebrationTimer();
    setShowConfetti(false);
    setErrorMessage('');
    setConfirmedBooking(null);
    onClose();
  };

  const startCelebrationAndAutoClose = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearCelebrationTimer();

    if (!prefersReducedMotion) {
      setShowConfetti(true);
    }

    // Close the booking modal automatically after the 2s celebration finishes
    celebrationTimerRef.current = window.setTimeout(() => {
      celebrationTimerRef.current = null;
      setShowConfetti(false);
      setErrorMessage('');
      setConfirmedBooking(null);
      onClose();
    }, CELEBRATION_DURATION_MS);
  };

  const handleConfirmBooking = async () => {
    if (isSubmitting || confirmedBooking) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Send only { tickets }; backend resolves user from JWT and computes authoritative totalPrice
      const data = await bookEventTickets(event._id, quantity);
      setConfirmedBooking(
        data.booking || { tickets: quantity, totalPrice: estimatedTotal },
      );
      startCelebrationAndAutoClose();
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
    <>
      {/* Center-screen CSS confetti sprinkles rendered for 2s on confirmed booking */}
      {isOpen && showConfetti && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
          {CONFETTI_PIECES.map((piece, index) => (
            <span
              key={index}
              style={{
                '--tx': piece.tx,
                '--ty': piece.ty,
                '--rot': piece.rot,
                '--delay': piece.delay,
              }}
              className={`animate-confetti-piece absolute top-1/2 left-1/2 ${piece.color} ${piece.size}`}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title={confirmedBooking ? 'Booking Successful' : 'Confirm Ticket Booking'}
      >
        {confirmedBooking ? (
          <div className="space-y-4">
            {/* Centered green animated checkmark */}
            <div role="status" className="py-1 text-center">
              <div className="animate-success-pop mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-checkmark-draw"
                  />
                </svg>
              </div>
              <p className="mt-3 text-base font-semibold text-text">
                Your tickets are confirmed!
              </p>
              <p className="mt-1 text-xs text-muted">
                Seats have been reserved for {event.name}.
              </p>
            </div>

            <dl className="space-y-2.5 rounded-button border border-border bg-background p-4 text-sm">
              <div className="flex items-center justify-between gap-4 text-muted">
                <dt>Event</dt>
                <dd className="text-right font-semibold text-text">{event.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-muted">
                <dt>Tickets Booked</dt>
                <dd className="font-medium text-text">
                  {confirmedBooking.tickets}{' '}
                  {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-2.5 text-base font-bold text-text">
                <dt>Total Paid</dt>
                <dd>{formatCurrencyINR(confirmedBooking.totalPrice)}</dd>
              </div>
            </dl>

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <Button to="/events" variant="outline" onClick={handleClose}>
                Continue Exploring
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
    </>
  );
}

export default BookingModal;
