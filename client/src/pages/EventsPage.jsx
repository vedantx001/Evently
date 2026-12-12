import { useState } from 'react';
import { CalendarX2 } from 'lucide-react';
import EventCard from '../components/events/EventCard';
import EventFilters from '../components/events/EventFilters';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { useEvents } from '../hooks/useEvents';

// Public Explore Events directory with client-side search and category filtering
function EventsPage() {
  const { events } = useEvents();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Collect unique normalized categories present in current events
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

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Page heading */}
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Explore Events
            </h1>
            <p className="mt-3 text-base text-muted">
              Browse upcoming conferences, workshops, concerts, and community gatherings
              across India.
            </p>
          </div>

          {/* Search and category filter controls */}
          <div className="mt-8">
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

          {/* Result count summary */}
          <div className="mt-6 flex items-center justify-between text-sm text-muted">
            <p>
              Showing{' '}
              <span className="font-semibold text-text">{filteredEvents.length}</span> of{' '}
              <span className="font-semibold text-text">{events.length}</span>{' '}
              {events.length === 1 ? 'event' : 'events'}
            </p>
          </div>

          {/* Responsive event grid or empty state */}
          {filteredEvents.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <CalendarX2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-text">
                No matching events found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {hasActiveFilters
                  ? 'Try adjusting your search keywords or selecting a different category.'
                  : 'There are currently no events available to display.'}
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
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default EventsPage;
