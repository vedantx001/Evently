import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Minus, Plus, Ticket } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  formatCurrencyINR,
  formatPriceINR,
  isEventPast,
  isEventSoldOut,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';
import BookingModal from './BookingModal';

// Ticket booking panel enforcing backend availability, quantity, and auth eligibility rules
function BookingPanel({ event, onRefreshEvent }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [quantity, setQuantity] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isPast = isEventPast(event.dateTime);
  const isSoldOut = isEventSoldOut(event.seatsAvailable);
  const isUnavailable = isPast || isSoldOut;

  const maxSeats = Math.max(0, event.seatsAvailable);
  const effectiveQuantity = isUnavailable ? 0 : Math.min(Math.max(1, quantity), maxSeats);
  const totalPrice =
    Math.round(event.ticketPrice * effectiveQuantity * 100) / 100;

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(maxSeats, prev + 1));
  };

  const handleBookClick = () => {
    if (isUnavailable) return;

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (
      !Number.isInteger(effectiveQuantity) ||
      effectiveQuantity < 1 ||
      effectiveQuantity > maxSeats
    ) {
      return;
    }

    setIsModalOpen(true);
  };

  const handleBookingSuccess = async () => {
    setQuantity(1);
    await onRefreshEvent();
  };

  return (
    <>
      <aside
        aria-label="Ticket booking"
        className="rounded-card border border-border bg-surface p-6 shadow-card lg:sticky lg:top-24"
      >
        <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="block text-xs font-medium tracking-wide text-muted uppercase">
              Price per ticket
            </span>
            <p className="mt-1 text-2xl font-bold text-text">
              {formatPriceINR(event.ticketPrice)}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isPast
                ? 'bg-background text-muted'
                : isSoldOut
                  ? 'bg-error/10 text-error'
                  : 'bg-success/10 text-success'
            }`}
          >
            {isPast
              ? 'Event Ended'
              : isSoldOut
                ? 'Sold Out'
                : `${event.seatsAvailable} available`}
          </span>
        </div>

        {/* Availability warning for past or sold-out events */}
        {isUnavailable ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-button border border-border bg-background p-3.5 text-sm text-muted"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
            <span>
              {isPast
                ? 'Bookings are closed because this event has already started or ended.'
                : 'All tickets for this event are currently sold out.'}
            </span>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Ticket quantity selector */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ticket-quantity-value"
                  className="text-sm font-medium text-text"
                >
                  Select Tickets
                </label>
                <span className="text-xs text-muted">
                  Max {maxSeats} {maxSeats === 1 ? 'seat' : 'seats'}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-button border border-border bg-background p-1.5">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={effectiveQuantity <= 1}
                  aria-label="Decrease ticket quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-button bg-surface text-text shadow-xs transition-colors duration-200 hover:bg-primary-light hover:text-primary disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>

                <span
                  id="ticket-quantity-value"
                  aria-live="polite"
                  className="text-base font-semibold text-text"
                >
                  {effectiveQuantity}
                </span>

                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={effectiveQuantity >= maxSeats}
                  aria-label="Increase ticket quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-button bg-surface text-text shadow-xs transition-colors duration-200 hover:bg-primary-light hover:text-primary disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Dynamic price breakdown */}
            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-muted">
                <span>
                  {formatCurrencyINR(event.ticketPrice)} &times; {effectiveQuantity}
                </span>
                <span>{formatCurrencyINR(totalPrice)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-bold text-text">
                <span>Total Price</span>
                <span>{formatCurrencyINR(totalPrice)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6">
          <Button
            type="button"
            variant="primary"
            disabled={isUnavailable}
            onClick={handleBookClick}
            className="w-full py-3"
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPast
                ? 'Event Ended'
                : isSoldOut
                  ? 'Sold Out'
                  : isAuthenticated
                    ? 'Book Tickets'
                    : 'Login to Book Tickets'}
            </span>
          </Button>
          {!isUnavailable && !isAuthenticated && (
            <p className="mt-2.5 text-center text-xs text-muted">
              You will be redirected to sign in before completing your booking.
            </p>
          )}
        </div>
      </aside>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        event={event}
        quantity={effectiveQuantity}
        onBookingSuccess={handleBookingSuccess}
        onRefreshEvent={onRefreshEvent}
      />
    </>
  );
}

export default BookingPanel;
