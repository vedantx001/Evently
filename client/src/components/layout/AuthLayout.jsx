import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import heroEventImg from '../../assets/images/hero-event.jpg';

const AUTH_TABS = [
  { key: 'login', label: 'Sign In', to: '/login' },
  { key: 'register', label: 'Register', to: '/register' },
];

// Shared centered two-panel card layout for Login and Register pages
function AuthLayout({
  title,
  subtitle,
  brandHeadline,
  brandDescription,
  children,
}) {
  const location = useLocation();
  const activeTab = location.pathname === '/register' ? 'register' : 'login';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-6 text-text sm:px-6 sm:py-10">
      {/* Contained two-panel authentication card */}
      <div className="w-full max-w-[1060px] overflow-hidden rounded-card border border-border bg-surface shadow-card-hover lg:grid lg:grid-cols-12">
        {/* Compact left indigo branding panel (desktop only) */}
        <aside className="relative hidden overflow-hidden bg-primary p-8 text-surface lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          {/* Subtle decorative circles using brand secondary color */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-secondary/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-14 h-56 w-56 rounded-full bg-secondary/15"
          />

          {/* Brand logo */}
          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-button transition-opacity duration-200 hover:opacity-90 focus-visible:outline-surface"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-button bg-surface text-primary">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight">Evently</span>
            </Link>
          </div>

          {/* Compact event preview card and supporting copy */}
          <div className="relative z-10 my-6 space-y-5">
            <div className="overflow-hidden rounded-card border border-surface/20 bg-surface shadow-card">
              <img
                src={heroEventImg}
                alt="Illuminated event venue with warm stage lights and an excited audience"
                className="aspect-video w-full object-cover"
              />
              <div className="flex items-center justify-between gap-3 p-3.5 text-text">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-primary-light text-primary">
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-tight">
                      Live Music Festival
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2.5 text-xs text-muted">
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
                <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary">
                  ₹999
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {brandHeadline}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-light">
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

        {/* Right form panel */}
        <main className="flex flex-col justify-center bg-surface px-5 py-7 sm:px-10 sm:py-10 lg:col-span-7 lg:px-12">
          <div className="mx-auto w-full max-w-[380px]">
            {/* Top utility row: compact logo on mobile + Back to Home */}
            <div className="flex items-center justify-between gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-button text-text transition-opacity duration-200 hover:opacity-90 lg:hidden"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-surface">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">Evently</span>
              </Link>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-button py-1 text-sm font-medium text-muted transition-colors duration-200 hover:text-primary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>

            {/* Sign In / Register segmented navigation */}
            <nav
              aria-label="Authentication mode"
              className="mt-5 grid grid-cols-2 gap-1 rounded-button border border-border bg-background p-1"
            >
              {AUTH_TABS.map((tab) => {
                const isActive = activeTab === tab.key;

                return (
                  <Link
                    key={tab.key}
                    to={tab.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-[6px] px-3 py-2 text-center text-sm transition-all duration-200 ${
                      isActive
                        ? 'bg-surface font-semibold text-primary shadow-card'
                        : 'font-medium text-muted hover:text-text'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>

            {/* Animated form header and body */}
            <div key={activeTab} className="animate-auth-enter">
              <div className="mt-6">
                <h1 className="text-2xl font-bold tracking-tight text-text">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
              </div>

              <div className="mt-6">{children}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
