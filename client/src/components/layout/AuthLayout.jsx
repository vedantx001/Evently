import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import heroEventImg from '../../assets/images/hero-event.jpg';

// Shared split-screen layout for Login and Register pages
function AuthLayout({
  title,
  subtitle,
  brandHeadline,
  brandDescription,
  children,
}) {
  return (
    <div className="min-h-screen bg-surface text-text lg:grid lg:grid-cols-2">
      {/* Left branding panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-surface lg:flex lg:flex-col lg:justify-between">
        {/* Subtle decorative circles using brand secondary color */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-secondary/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-secondary/15"
        />

        {/* Brand logo */}
        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-button transition-opacity duration-200 hover:opacity-90"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-button bg-surface text-primary">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">Evently</span>
          </Link>
        </div>

        {/* Page-specific messaging and event preview visual */}
        <div className="relative z-10 mx-auto my-8 w-full max-w-md space-y-6">
          <div className="overflow-hidden rounded-card border border-surface/20 bg-surface shadow-card">
            <img
              src={heroEventImg}
              alt="Illuminated event venue with warm stage lights and an excited audience"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="flex items-center justify-between gap-3 p-4 text-text">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Live Music Festival</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-primary" aria-hidden="true" />
                      Jan 23, 2027
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-primary" aria-hidden="true" />
                      Mumbai
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
                ₹999
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {brandHeadline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-light">
              {brandDescription}
            </p>
          </div>
        </div>

        {/* Brand tagline */}
        <div className="relative z-10">
          <p className="text-xs font-semibold tracking-wider text-primary-light uppercase">
            Discover. Connect. Experience.
          </p>
        </div>
      </aside>

      {/* Right form section */}
      <main className="flex min-h-screen flex-col justify-center bg-surface px-4 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          {/* Compact brand logo shown on mobile and tablet */}
          <div className="mb-6 lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-button text-text transition-opacity duration-200 hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary text-surface">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight">Evently</span>
            </Link>
          </div>

          {/* Back to Home navigation */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-button py-1 text-sm font-medium text-muted transition-colors duration-200 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          {/* Form heading and supporting description */}
          <div className="mt-6">
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">{subtitle}</p>
          </div>

          {/* Page form content */}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
