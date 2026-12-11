import { CalendarCheck, Search, Ticket } from 'lucide-react';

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

// Three-step overview explaining how Evently works from discovery to attendance
function HowItWorks() {
  return (
    <section className="border-t border-border bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Great experiences in three simple steps
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {STEPS.map((step) => {
            const StepIcon = step.icon;

            return (
              <div
                key={step.stepNumber}
                className="rounded-card border border-border bg-background p-6 shadow-card transition-shadow duration-200 hover:shadow-card-hover sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-button bg-primary-light text-primary">
                    <StepIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-muted">
                    Step {step.stepNumber}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-text">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
