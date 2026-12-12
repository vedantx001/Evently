import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarCheck, Search, Ticket } from 'lucide-react';
import Button from '../ui/Button';

const STEPS = [
  {
    stepNumber: '01',
    title: 'Discover Events',
    description:
      'Browse exciting events and find experiences that match your interests.',
    icon: Search,
  },
  {
    stepNumber: '02',
    title: 'Book Your Tickets',
    description: 'Reserve your tickets quickly and easily.',
    icon: Ticket,
  },
  {
    stepNumber: '03',
    title: 'Enjoy the Experience',
    description: 'Attend your event and create unforgettable memories.',
    icon: CalendarCheck,
  },
];

function getInitialVisibility() {
  if (typeof window === 'undefined') return false;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return prefersReducedMotion || typeof IntersectionObserver === 'undefined';
}

// Connected three-step journey explaining how Evently works from discovery to attendance
function HowItWorks() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(getInitialVisibility);

  useEffect(() => {
    if (isVisible) return undefined;

    const node = sectionRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="scroll-mt-16 border-t border-border bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Great experiences in three simple steps
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            From discovering events near you to stepping through the venue doors,
            Evently keeps every step straightforward.
          </p>
        </div>

        {/* Connected journey steps */}
        <div className="relative mt-12 grid grid-cols-1 gap-8 md:mt-14 md:grid-cols-3 md:gap-8">
          {/* Desktop dashed connector spanning between Step 01 and Step 03 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-[16.67%] left-[16.67%] hidden border-t-2 border-dashed border-primary/25 md:block"
          />

          {STEPS.map((step, index) => {
            const StepIcon = step.icon;

            return (
              <div
                key={step.stepNumber}
                style={{ transitionDelay: isVisible ? `${index * 120}ms` : '0ms' }}
                className={`group flex flex-col items-center text-center transition-all duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                {/* Circular icon container with numbered step badge */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-primary/20 bg-primary-light text-primary shadow-card ring-8 ring-surface transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-primary group-hover:text-surface group-hover:shadow-card-hover motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                  <StepIcon
                    className="h-8 w-8 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    aria-hidden="true"
                  />
                  <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-primary text-xs font-bold text-surface shadow-card">
                    {step.stepNumber}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-text">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                  {step.description}
                </p>

                {/* Mobile vertical dashed connector between steps */}
                {index < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="mt-6 h-6 border-l-2 border-dashed border-primary/25 md:hidden"
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Button to="/events" variant="primary" className="px-6 py-3 text-base">
            <span>Find Your Next Event</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
