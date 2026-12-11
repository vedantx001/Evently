import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Ticket, X } from 'lucide-react';
import Button from '../ui/Button';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Events', to: '/events' },
];

// Clean responsive navigation bar shared across pages
function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  // Highlight active route while keeping inactive links readable
  const getNavLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 py-2 ${
      isActive ? 'text-primary' : 'text-muted hover:text-text'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2.5 rounded-button text-text transition-opacity duration-200 hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary text-surface">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">Evently</span>
          </Link>

          {/* Desktop navigation links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={getNavLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop authentication links */}
          <div className="hidden items-center gap-3 md:flex">
            <Button to="/login" variant="outline">
              Login
            </Button>
            <Button to="/register" variant="primary">
              Register
            </Button>
          </div>

          {/* Mobile menu toggle button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-button border border-border text-text transition-colors duration-200 hover:bg-background md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Collapsible mobile menu */}
        {isMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-border py-4 md:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `rounded-button px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-light text-primary'
                        : 'text-muted hover:bg-background hover:text-text'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4">
              <Button to="/login" variant="outline" onClick={closeMenu} className="w-full">
                Login
              </Button>
              <Button to="/register" variant="primary" onClick={closeMenu} className="w-full">
                Register
              </Button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;
