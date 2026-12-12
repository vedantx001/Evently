import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CalendarClock,
  History,
  Loader2,
  RefreshCw,
  Ticket,
} from 'lucide-react';
import toast from 'react-hot-toast';
import BookingCard from '../components/bookings/BookingCard';
import BookingFilters from '../components/bookings/BookingFilters';
import CancelBookingModal from '../components/bookings/CancelBookingModal';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { getApiErrorMessage } from '../services/api';
import { cancelBooking, getMyBookings } from '../services/bookingService';
import { isEventPast } from '../utils/eventHelpers';

const EMPTY_STATE_CONTENT = {
  all: {
    icon: Ticket,
    title: "You haven't booked any events yet.",
    description:
      'Explore upcoming conferences, workshops, and live shows to book your first ticket.',
    showExploreButton: true,
  },
  upcoming: {
    icon: CalendarClock,
    title: 'You have no upcoming bookings.',
    description: 'Discover upcoming events and reserve seats for your next experience.',
    showExploreButton: true,
  },
  past: {
    icon: History,
    title: 'You have no past bookings.',
    description: 'Events you have attended in the past will appear here.',
    showExploreButton: true,
  },
  cancelled: {
    icon: Ban,
    title: 'You have no cancelled bookings.',
    description: 'Any bookings you cancel before an event starts will be listed here.',
    showExploreButton: false,
  },
};

// User My Bookings page integrated with GET /api/bookings/me and POST /api/bookings/:id/cancel
function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  const [selectedFilter, setSelectedFilter] = useState('all');
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const loadBookings = async () => {
      try {
        const data = await getMyBookings();
        if (!isCancelled) {
          setBookings(data);
          setErrorMessage('');
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            getApiErrorMessage(
              error,
              'Unable to load your bookings right now. Please try again.',
            ),
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadBookings();
    return () => {
      isCancelled = true;
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage('');
    setReloadCount((prev) => prev + 1);
  };

  // Ensure bookings are sorted newest-first by bookedAt
  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime(),
  );

  // Derive tab counts directly from backend bookings
  const counts = {
    all: sortedBookings.length,
    upcoming: sortedBookings.filter(
      (item) =>
        item.status === 'confirmed' &&
        Boolean(item.event) &&
        !isEventPast(item.event.dateTime),
    ).length,
    past: sortedBookings.filter(
      (item) =>
        item.status === 'confirmed' &&
        Boolean(item.event) &&
        isEventPast(item.event.dateTime),
    ).length,
    cancelled: sortedBookings.filter((item) => item.status === 'cancelled').length,
  };

  // Derive filtered list directly from selectedFilter
  const filteredBookings = sortedBookings.filter((booking) => {
    if (selectedFilter === 'cancelled') {
      return booking.status === 'cancelled';
    }
    if (selectedFilter === 'upcoming') {
      return (
        booking.status === 'confirmed' &&
        Boolean(booking.event) &&
        !isEventPast(booking.event.dateTime)
      );
    }
    if (selectedFilter === 'past') {
      return (
        booking.status === 'confirmed' &&
        Boolean(booking.event) &&
        isEventPast(booking.event.dateTime)
      );
    }
    return true;
  });

  const handleOpenCancelModal = (booking) => {
    setCancelError('');
    setBookingToCancel(booking);
  };

  const handleCloseCancelModal = () => {
    if (isCancelling) return;
    setCancelError('');
    setBookingToCancel(null);
  };

  const handleConfirmCancel = async (targetBooking) => {
    if (isCancelling) return;

    setIsCancelling(true);
    setCancelError('');

    try {
      const data = await cancelBooking(targetBooking._id);
      const updatedBookings = await getMyBookings();
      setBookings(updatedBookings);
      setBookingToCancel(null);
      toast.success(data.message || 'Booking cancelled successfully');
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Unable to cancel this booking. Please try again.',
      );
      setCancelError(message);
      toast.error(message);

      // Sync booking list if backend state changed (e.g., already cancelled or event started)
      if (error?.response?.status === 400 || error?.response?.status === 404) {
        try {
          const refreshed = await getMyBookings();
          setBookings(refreshed);
        } catch {
          // Keep current list if refresh fails
        }
      }
    } finally {
      setIsCancelling(false);
    }
  };

  const emptyState = EMPTY_STATE_CONTENT[selectedFilter] || EMPTY_STATE_CONTENT.all;
  const EmptyIcon = emptyState.icon;

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Page heading */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-muted sm:text-base">
              Manage your tickets and revisit your experiences.
            </p>
          </div>

          {/* Filter tabs */}
          <div className="mt-5">
            <BookingFilters
              activeFilter={selectedFilter}
              onFilterChange={setSelectedFilter}
              counts={counts}
            />
          </div>

          {/* Loading, error, booking list, or empty state */}
          {isLoading ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
              <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-muted">
                Loading your bookings...
              </p>
            </div>
          ) : errorMessage ? (
            <div
              role="alert"
              className="mt-6 rounded-card border border-error/30 bg-surface px-6 py-12 text-center shadow-card"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-text">
                Could Not Load Bookings
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {errorMessage}
              </p>
              <div className="mt-6">
                <Button type="button" variant="primary" onClick={handleRetry}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Try Again</span>
                </Button>
              </div>
            </div>
          ) : filteredBookings.length > 0 ? (
            <div className="mt-5 space-y-4">
              {filteredBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  onCancelRequest={handleOpenCancelModal}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <EmptyIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-text">
                {emptyState.title}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {emptyState.description}
              </p>
              {emptyState.showExploreButton && (
                <div className="mt-6">
                  <Button to="/events" variant="primary">
                    Explore Events
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />

      <CancelBookingModal
        isOpen={Boolean(bookingToCancel)}
        onClose={handleCloseCancelModal}
        booking={bookingToCancel}
        isCancelling={isCancelling}
        errorMessage={cancelError}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}

export default MyBookingsPage;
