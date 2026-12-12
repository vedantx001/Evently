import { ArrowRight, Calendar, MapPin, Sparkles, Ticket } from 'lucide-react';
import heroEventImg from '../../assets/images/hero-event.jpg';
import techSummitImg from '../../assets/images/tech-summit.jpg';
import Button from '../ui/Button';

// Hero section introducing Evently with primary actions and a layered event showcase
function HeroSection() {
  return (
    <section
      id="home"
      className="scroll-mt-16 relative overflow-x-clip border-b border-border bg-surface py-12 sm:py-16 lg:flex lg:min-h-[calc(100vh-4rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Left column: introductory copy and calls to action */}
          <div className="max-w-xl">
            <p className="inline-block rounded-full bg-primary-light px-3.5 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              Discover. Connect. Experience.
            </p>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-text sm:text-5xl sm:leading-tight lg:text-[60px] lg:leading-[1.08] xl:text-[64px]">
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

          {/* Right column: layered event showcase */}
          <div className="relative mx-auto w-full max-w-xl sm:px-4 sm:pt-5 sm:pb-8 lg:max-w-none">
            {/* Soft indigo background glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 right-4 h-52 w-52 rounded-full bg-primary/15 blur-3xl sm:h-72 sm:w-72"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 left-4 h-44 w-44 rounded-full bg-secondary/20 blur-3xl sm:h-60 sm:w-60"
            />

            {/* Small floating decorative accents */}
            <div
              aria-hidden="true"
              className="animate-float-gentle pointer-events-none absolute top-10 left-0 z-20 hidden h-3.5 w-3.5 rounded-full bg-primary/70 ring-4 ring-primary-light md:block"
            />
            <div
              aria-hidden="true"
              className="animate-float-slow pointer-events-none absolute right-2 bottom-2 z-20 hidden items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text shadow-card md:flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Instant E-Tickets</span>
            </div>

            {/* Prominent main venue photograph */}
            <div className="relative z-10 overflow-hidden rounded-card border border-border bg-surface p-1.5 shadow-card-hover">
              <img
                src={heroEventImg}
                alt="Evening concert and conference pavilion illuminated with warm stage lights and an excited crowd"
                className="aspect-[16/10] w-full rounded-[8px] object-cover sm:aspect-[4/3]"
              />
            </div>

            {/* Overlapping secondary decorative mini-card (hidden on small screens) */}
            <div
              aria-hidden="true"
              className="animate-float-gentle pointer-events-none absolute top-0 right-1 z-20 hidden items-center gap-3 rounded-card border border-border bg-surface/95 p-2.5 pr-4 shadow-card-hover backdrop-blur-sm sm:flex lg:right-0"
            >
              <img
                src={techSummitImg}
                alt=""
                className="h-11 w-11 rounded-button object-cover"
              />
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                  Curated Lineup
                </p>
                <p className="text-xs font-semibold text-text">
                  Tech, Music &amp; Workshops
                </p>
              </div>
            </div>

            {/* Primary overlapping event highlight card */}
            <div className="animate-float-slow relative z-20 mt-4 rounded-card border border-border bg-surface p-4 shadow-card-hover sm:absolute sm:bottom-1 sm:left-0 sm:mt-0 sm:w-80">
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
