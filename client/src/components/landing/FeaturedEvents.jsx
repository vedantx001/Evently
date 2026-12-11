import { ArrowRight } from 'lucide-react';
import { featuredEvents } from '../../data/mockEvents';
import EventCard from '../events/EventCard';
import Button from '../ui/Button';

// Showcases three curated upcoming events using mock data
function FeaturedEvents() {
  return (
    <section className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Discover Featured Events
          </h2>
          <p className="mt-3 text-base text-muted">
            Explore exciting experiences and find an event that matches your
            interests.
          </p>
        </div>

        {/* Responsive grid: 1 col mobile, 2 cols tablet, 3 cols desktop */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button to="/events" variant="primary" className="px-6 py-3 text-base">
            <span>View All Events</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default FeaturedEvents;
