import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Events', to: '/events' },
  { label: 'Login', to: '/login' },
  { label: 'Register', to: '/register' },
];

// Minimal footer with brand summary, quick navigation links, and copyright
function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Brand summary */}
          <div className="max-w-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-button text-text transition-opacity duration-200 hover:opacity-90"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-surface">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">Evently</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Discover exciting events, book tickets effortlessly, and make every
              experience memorable.
            </p>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-semibold text-text">Quick Links</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 sm:gap-x-8">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block py-1 text-sm text-muted transition-colors duration-200 hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center sm:text-left">
          <p className="text-sm text-muted">
            &copy; {CURRENT_YEAR} Evently. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
