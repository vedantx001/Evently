import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, Ticket, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';

// Build navigation links dynamically based on authentication state and user role
function getNavLinks(isAuthenticated, role) {
  const baseLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Events', to: '/events' },
  ];

  if (!isAuthenticated) {
    return baseLinks;
  }

  if (role === 'admin') {
    return [...baseLinks, { label: 'Admin Dashboard', to: '/admin' }];
  }

  return [...baseLinks, { label: 'My Bookings', to: '/my-bookings' }];
}

// Responsive navigation bar reflecting guest, user, and admin authentication states
function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = getNavLinks(isAuthenticated, user?.role);

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    toast.success('Signed out successfully');
    navigate('/');
  };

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
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={getNavLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop auth actions */}
          <div className="hidden items-center gap-3 md:flex">
            {!isLoading && isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 rounded-button border border-border bg-background px-3 py-1.5 text-sm font-medium text-text">
                  {user?.role === 'admin' ? (
                    <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  ) : (
                    <User className="h-4 w-4 text-primary" aria-hidden="true" />
                  )}
                  <span className="max-w-36 truncate">{user?.name}</span>
                </div>
                <Button type="button" variant="outline" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Logout</span>
                </Button>
              </>
            ) : !isLoading ? (
              <>
                <Button to="/login" variant="outline">
                  Login
                </Button>
                <Button to="/register" variant="primary">
                  Register
                </Button>
              </>
            ) : null}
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
              {navLinks.map((link) => (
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
              {!isLoading && isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 rounded-button border border-border bg-background px-3 py-2.5 text-sm font-medium text-text">
                    {user?.role === 'admin' ? (
                      <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    ) : (
                      <User className="h-4 w-4 text-primary" aria-hidden="true" />
                    )}
                    <span className="truncate">{user?.name}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </Button>
                </>
              ) : !isLoading ? (
                <>
                  <Button to="/login" variant="outline" onClick={closeMenu} className="w-full">
                    Login
                  </Button>
                  <Button to="/register" variant="primary" onClick={closeMenu} className="w-full">
                    Register
                  </Button>
                </>
              ) : null}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;
