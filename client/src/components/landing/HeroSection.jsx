import { ArrowRight, Calendar, MapPin, Ticket } from 'lucide-react';
import heroEventImg from '../../assets/images/hero-event.jpg';
import Button from '../ui/Button';

// Hero section introducing Evently with primary actions and a featured event preview card
function HeroSection() {
  return (
    <section className="border-b border-border bg-surface py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Left column: introductory copy and calls to action */}
          <div className="max-w-xl">
            <p className="inline-block rounded-full bg-primary-light px-3.5 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              Discover. Connect. Experience.
            </p>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-text sm:text-5xl sm:leading-tight">
              Your next{' '}
              <span className="text-primary">great experience</span> awaits.
            </h1>

            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              Discover exciting events, book your tickets effortlessly, and
              create unforgettable memories. Your next experience is just a
              click away.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Button to="/events" variant="primary" className="px-6 py-3 text-base">
                <span>Explore Events</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button to="/register" variant="outline" className="px-6 py-3 text-base">
                Get Started
              </Button>
            </div>
          </div>

          {/* Right column: event venue visual with subtle floating event card */}
          <div className="relative">
            <div className="overflow-hidden rounded-card border border-border bg-background shadow-card">
              <img
                src={heroEventImg}
                alt="Evening concert and conference pavilion illuminated with warm stage lights and an excited crowd"
                className="aspect-[16/11] w-full object-cover sm:aspect-[4/3]"
              />
            </div>

            {/* Floating event preview card */}
            <div className="mt-4 rounded-card border border-border bg-surface p-4 shadow-card sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0 sm:max-w-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                    <Ticket className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-primary">
                      Upcoming Highlight
                    </span>
                    <p className="text-sm font-semibold text-text">
                      Live Music Festival
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
                  ₹999
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  January 23, 2027
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Mumbai, Maharashtra
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
