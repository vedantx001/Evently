import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { scrollToSection } from '../../utils/scrollHelpers';

const CURRENT_YEAR = new Date().getFullYear();

const EXPLORE_LINKS = [
  { label: 'Home', sectionId: 'home', to: '/#home' },
  { label: 'Discover Events', sectionId: 'discover', to: '/#discover' },
  { label: 'How It Works', sectionId: 'how-it-works', to: '/#how-it-works' },
];

function getAccountLinks(isAuthenticated, role) {
  if (!isAuthenticated) {
    return [
      { label: 'Login', to: '/login' },
      { label: 'Create Account', to: '/register' },
    ];
  }

  if (role === 'admin') {
    return [
      { label: 'Explore Events', to: '/events' },
      { label: 'Admin Dashboard', to: '/admin' },
    ];
  }

  return [
    { label: 'Explore Events', to: '/events' },
    { label: 'My Bookings', to: '/my-bookings' },
  ];
}

// Dark slate footer with brand summary, two compact link groups, and copyright row
function Footer() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isLandingPage = location.pathname === '/';
  const accountLinks = getAccountLinks(isAuthenticated, user?.role);

  const handleExploreClick = (event, link) => {
    if (!isLandingPage) return;

    event.preventDefault();
    navigate(link.to, { replace: true });
    scrollToSection(link.sectionId);
  };

  return (
    <footer className="border-t border-surface/10 bg-text text-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Brand summary */}
          <div className="max-w-sm">
            <Link
              to="/"
              onClick={(event) =>
                handleExploreClick(event, { sectionId: 'home', to: '/' })
              }
              className="inline-flex items-center gap-2.5 rounded-button text-surface transition-opacity duration-200 hover:opacity-90 focus-visible:outline-secondary"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-surface">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">Evently</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-surface/75">
              Discover exciting events, book tickets effortlessly, and make every
              experience memorable.
            </p>
          </div>

          {/* Two compact vertical link groups */}
          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            <nav aria-label="Explore links">
              <h2 className="text-xs font-semibold tracking-wider text-surface uppercase">
                Explore
              </h2>
              <ul className="mt-3.5 space-y-2">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={(event) => handleExploreClick(event, link)}
                      className="inline-block rounded-button py-0.5 text-sm text-surface/75 transition-all duration-200 hover:translate-x-0.5 hover:text-secondary focus-visible:text-surface focus-visible:outline-secondary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Account links">
              <h2 className="text-xs font-semibold tracking-wider text-surface uppercase">
                Account
              </h2>
              <ul className="mt-3.5 space-y-2">
                {accountLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-block rounded-button py-0.5 text-sm text-surface/75 transition-all duration-200 hover:translate-x-0.5 hover:text-secondary focus-visible:text-surface focus-visible:outline-secondary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        {/* Divider and copyright row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-surface/15 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-surface/65">
            &copy; {CURRENT_YEAR} Evently. All rights reserved.
          </p>
          <p className="text-xs font-medium tracking-wide text-surface/55">
            Discover. Connect. Experience.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
