import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, Ticket, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { LANDING_SECTIONS, scrollToSection } from '../../utils/scrollHelpers';
import Button from '../ui/Button';

const LANDING_NAV_LINKS = [
  { label: 'Home', sectionId: 'home', to: '/#home' },
  { label: 'Discover', sectionId: 'discover', to: '/#discover' },
  { label: 'How It Works', sectionId: 'how-it-works', to: '/#how-it-works' },
];

// Build authenticated navigation links based on user role
function getAuthenticatedNavLinks(role) {
  const baseLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Events', to: '/events' },
  ];

  if (role === 'admin') {
    return [...baseLinks, { label: 'Admin Dashboard', to: '/admin' }];
  }

  return [...baseLinks, { label: 'My Bookings', to: '/my-bookings' }];
}

// Responsive navigation bar supporting landing section scroll and authenticated route navigation
function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isLandingPage = location.pathname === '/';
  const showLandingSectionLinks = !isAuthenticated;
  const authNavLinks = getAuthenticatedNavLinks(user?.role);

  const closeMenu = () => setIsMenuOpen(false);

  // Track which landing section is currently in view while on "/"
  useEffect(() => {
    if (!isLandingPage || !showLandingSectionLinks) {
      return undefined;
    }

    let frameId = null;

    const updateActiveSection = () => {
      frameId = null;
      const navbar = document.querySelector('header');
      const navbarOffset = navbar ? navbar.offsetHeight : 64;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;

      if (nearBottom) {
        setActiveSection('how-it-works');
        return;
      }

      let currentSection = 'home';
      for (const sectionId of LANDING_SECTIONS) {
        const element = document.getElementById(sectionId);
        if (!element) continue;

        const rect = element.getBoundingClientRect();
        if (rect.top <= navbarOffset + 96) {
          currentSection = sectionId;
        }
      }

      setActiveSection(currentSection);
    };

    const handleScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isLandingPage, showLandingSectionLinks, location.hash]);

  const handleLogoClick = (event) => {
    closeMenu();
    if (isLandingPage) {
      event.preventDefault();
      navigate('/', { replace: true });
      setActiveSection('home');
      scrollToSection('home');
    }
  };

  const handleSectionLinkClick = (event, link) => {
    closeMenu();

    if (isLandingPage) {
      event.preventDefault();
      setActiveSection(link.sectionId);
      navigate(link.to, { replace: true });
      scrollToSection(link.sectionId);
    }
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    toast.success('Signed out successfully');
    navigate('/');
  };

  const getDesktopLinkClass = (isActive) =>
    `group relative py-2 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-primary' : 'text-muted hover:text-text'
    }`;

  const renderDesktopUnderline = (isActive) => (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-primary transition-transform duration-200 origin-center ${
        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
      }`}
    />
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand logo */}
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 rounded-button text-text transition-opacity duration-200 hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary text-surface">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">Evently</span>
          </Link>

          {/* Desktop center navigation links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            {showLandingSectionLinks
              ? LANDING_NAV_LINKS.map((link) => {
                  const isActive = isLandingPage && activeSection === link.sectionId;

                  return (
                    <Link
                      key={link.sectionId}
                      to={link.to}
                      onClick={(event) => handleSectionLinkClick(event, link)}
                      aria-current={isActive ? 'location' : undefined}
                      className={getDesktopLinkClass(isActive)}
                    >
                      <span>{link.label}</span>
                      {renderDesktopUnderline(isActive)}
                    </Link>
                  );
                })
              : authNavLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) => getDesktopLinkClass(isActive)}
                  >
                    {({ isActive }) => (
                      <>
                        <span>{link.label}</span>
                        {renderDesktopUnderline(isActive)}
                      </>
                    )}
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
              {showLandingSectionLinks
                ? LANDING_NAV_LINKS.map((link) => {
                    const isActive = isLandingPage && activeSection === link.sectionId;

                    return (
                      <Link
                        key={link.sectionId}
                        to={link.to}
                        onClick={(event) => handleSectionLinkClick(event, link)}
                        aria-current={isActive ? 'location' : undefined}
                        className={`rounded-button px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                          isActive
                            ? 'bg-primary-light text-primary'
                            : 'text-muted hover:bg-background hover:text-text'
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })
                : authNavLinks.map((link) => (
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
