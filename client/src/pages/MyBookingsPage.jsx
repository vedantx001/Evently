import { useState } from 'react';
import { Ban, CalendarClock, History, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import BookingCard from '../components/bookings/BookingCard';
import BookingFilters from '../components/bookings/BookingFilters';
import CancelBookingModal from '../components/bookings/CancelBookingModal';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { initialMockBookings } from '../data/mockBookings';
import { isEventPast } from '../utils/eventHelpers';

const EMPTY_STATE_CONTENT = {
  all: {
    icon: Ticket,
    title: "You haven't booked any events yet.",
    description: 'Explore upcoming conferences, workshops, and live shows to book your first ticket.',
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

// User My Bookings page using Stage 1 mock data (backend booking history & cancel APIs connect in Stage 2)
function MyBookingsPage() {
  const [bookings, setBookings] = useState(() => initialMockBookings);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [bookingToCancel, setBookingToCancel] = useState(null);

  // Keep most recently created bookings first (matching backend sort({ bookedAt: -1 }))
  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime(),
  );

  // Derive tab counts directly from booking state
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

  // Derive filtered bookings directly from selectedFilter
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

  const handleConfirmCancel = (targetBooking) => {
    setBookings((prev) =>
      prev.map((item) =>
        item._id === targetBooking._id
          ? { ...item, status: 'cancelled' }
          : item,
      ),
    );
    setBookingToCancel(null);
    toast.success(`Booking ${targetBooking._id} cancelled (preview)`);
  };

  const emptyState = EMPTY_STATE_CONTENT[selectedFilter] || EMPTY_STATE_CONTENT.all;
  const EmptyIcon = emptyState.icon;

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Page heading */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              My Bookings
            </h1>
            <p className="mt-2.5 text-base text-muted">
              Manage your tickets and revisit your experiences.
            </p>
          </div>

          {/* Filter tabs */}
          <div className="mt-8">
            <BookingFilters
              activeFilter={selectedFilter}
              onFilterChange={setSelectedFilter}
              counts={counts}
            />
          </div>

          {/* Booking list or filter-specific empty state */}
          {filteredBookings.length > 0 ? (
            <div className="mt-6 space-y-5">
              {filteredBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  onCancelRequest={(selected) => setBookingToCancel(selected)}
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
        onClose={() => setBookingToCancel(null)}
        booking={bookingToCancel}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}

export default MyBookingsPage;
