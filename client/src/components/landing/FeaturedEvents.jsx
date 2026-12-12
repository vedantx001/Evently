import { ArrowRight } from 'lucide-react';
import { featuredEvents } from '../../data/mockEvents';
import EventCard from '../events/EventCard';
import Button from '../ui/Button';

// Showcases three curated upcoming events using mock data
function FeaturedEvents() {
  return (
    <section
      id="discover"
      className="scroll-mt-16 bg-background py-12 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Discover Featured Events
          </h2>
          <p className="mt-2.5 text-base text-muted">
            Explore exciting experiences and find an event that matches your
            interests.
          </p>
        </div>

        {/* Responsive grid: 1 col mobile, 2 cols tablet, 3 cols desktop */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} event={event} compact />
          ))}
        </div>

        <div className="mt-8 text-center lg:mt-9">
          <Button to="/events" variant="primary" className="px-6 py-3 text-base">
            <span>Explore All Events</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default FeaturedEvents;
