import { Info, Ticket } from 'lucide-react';
import {
  formatCurrencyINR,
  formatEventDate,
  formatEventTime,
} from '../../utils/eventHelpers';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

// Confirmation summary modal displaying mock ticket calculation before Stage 2 API integration
function BookingModal({ isOpen, onClose, event, quantity }) {
  if (!event) return null;

  const totalAmount = Math.round(event.ticketPrice * quantity * 100) / 100;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Booking Summary">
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
            <dd>{formatCurrencyINR(totalAmount)}</dd>
          </div>
        </dl>

        {/* Clear notice that final booking API integration happens in Stage 2 */}
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-button border border-primary/20 bg-primary-light/50 p-3.5 text-xs leading-relaxed text-text"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Booking preview only: final ticket reservation and backend booking API
            integration are pending for Stage 2. No booking record has been created.
          </span>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="primary" onClick={onClose} className="w-full sm:w-auto">
            Close Summary
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default BookingModal;
