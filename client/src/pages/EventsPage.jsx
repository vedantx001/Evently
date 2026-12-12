import { useEffect, useState } from 'react';
import { AlertCircle, CalendarX2, Loader2, RefreshCw } from 'lucide-react';
import EventCard from '../components/events/EventCard';
import EventFilters from '../components/events/EventFilters';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { getApiErrorMessage } from '../services/api';
import { getEvents } from '../services/eventService';

// Explore Events directory fetching real upcoming events from GET /api/events
function EventsPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    let isCancelled = false;

    const loadEvents = async () => {
      try {
        const data = await getEvents();
        if (!isCancelled) {
          setEvents(data);
          setErrorMessage('');
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            getApiErrorMessage(error, 'Unable to load events right now. Please try again.'),
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadEvents();
    return () => {
      isCancelled = true;
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage('');
    setReloadCount((prev) => prev + 1);
  };

  // Collect unique normalized categories present in backend events
  const availableCategories = Array.from(
    new Set(events.map((event) => event.category.toLowerCase())),
  ).sort();

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      selectedCategory === 'all' || event.category.toLowerCase() === selectedCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return (
      event.name.toLowerCase().includes(normalizedQuery) ||
      event.venue.toLowerCase().includes(normalizedQuery)
    );
  });

  const hasActiveFilters = Boolean(normalizedQuery) || selectedCategory !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Page heading */}
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Explore Events
            </h1>
            <p className="mt-1.5 text-sm text-muted sm:text-base">
              Browse upcoming conferences, workshops, concerts, and community gatherings
              and reserve your seats in seconds.
            </p>
          </div>

          {/* Search and category filter controls */}
          <div className="mt-5">
            <EventFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categories={availableCategories}
              onClearFilters={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>

          {isLoading ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
              <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-muted">
                Loading upcoming events...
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
                Could Not Load Events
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
          ) : (
            <>
              {/* Result count summary */}
              <div className="mt-4 flex items-center justify-between text-sm text-muted">
                <p>
                  Showing{' '}
                  <span className="font-semibold text-text">{filteredEvents.length}</span> of{' '}
                  <span className="font-semibold text-text">{events.length}</span>{' '}
                  {events.length === 1 ? 'event' : 'events'}
                </p>
              </div>

              {/* Responsive event grid or empty state */}
              {filteredEvents.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredEvents.map((event) => (
                    <EventCard key={event._id} event={event} variant="explore" />
                  ))}
                </div>
              ) : (
                <div className="mt-8 rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                    <CalendarX2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-text">
                    {hasActiveFilters ? 'No matching events found' : 'No upcoming events'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                    {hasActiveFilters
                      ? 'Try adjusting your search keywords or selecting a different category.'
                      : 'There are currently no upcoming events scheduled. Check back soon!'}
                  </p>
                  {hasActiveFilters && (
                    <div className="mt-6">
                      <Button type="button" variant="outline" onClick={handleClearFilters}>
                        Clear Filters
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default EventsPage;
