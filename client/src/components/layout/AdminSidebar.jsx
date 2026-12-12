import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCog,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

function getInitials(name) {
  if (typeof name !== 'string' || !name.trim()) return 'A';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join('');
}

// Responsive sidebar navigation for administrator pages
function AdminSidebar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const closeMobile = () => setIsMobileOpen(false);

  const handleLogout = () => {
    logout();
    closeMobile();
    toast.success('Signed out successfully');
    navigate('/');
  };

  const adminName = user?.name?.trim() || 'Admin';
  const adminInitials = getInitials(adminName);
  const isManageEventsActive = location.pathname.startsWith('/admin/events');

  const navLinkBase =
    'group relative flex items-center gap-3 rounded-button px-3.5 py-2.5 text-sm font-medium transition-all duration-200';

  const renderActiveIndicator = (isActive) =>
    isActive ? (
      <span
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-primary"
      />
    ) : null;

  const renderNavContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand header */}
        <Link
          to="/"
          onClick={closeMobile}
          className="flex items-center gap-2.5 rounded-button px-2 py-1.5 text-text transition-opacity duration-200 hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-surface">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-base font-bold leading-none tracking-tight">
              Evently
            </span>
            <span className="mt-1 block text-[11px] font-medium text-muted">
              Admin Panel
            </span>
          </div>
        </Link>

        {/* Workspace section label & navigation links */}
        <div className="mt-6">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-muted uppercase">
            Workspace
          </p>
          <nav aria-label="Admin navigation" className="mt-2 space-y-1">
            <NavLink
              to="/admin"
              end
              onClick={closeMobile}
              className={({ isActive }) =>
                `${navLinkBase} ${
                  isActive
                    ? 'bg-primary-light/80 font-semibold text-primary'
                    : 'text-muted hover:translate-x-0.5 hover:bg-background hover:text-text motion-reduce:hover:translate-x-0'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {renderActiveIndicator(isActive)}
                  <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Dashboard</span>
                </>
              )}
            </NavLink>

            <Link
              to="/admin/events"
              onClick={closeMobile}
              aria-current={isManageEventsActive ? 'page' : undefined}
              className={`${navLinkBase} ${
                isManageEventsActive
                  ? 'bg-primary-light/80 font-semibold text-primary'
                  : 'text-muted hover:translate-x-0.5 hover:bg-background hover:text-text motion-reduce:hover:translate-x-0'
              }`}
            >
              {renderActiveIndicator(isManageEventsActive)}
              <CalendarCog className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Manage Events</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Admin profile with initials avatar & logout */}
      <div className="mt-6 space-y-2.5 border-t border-border pt-4">
        <div className="flex items-center gap-2.5 rounded-button border border-border bg-background px-2.5 py-2 text-sm">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary"
          >
            {adminInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text">{adminName}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-button px-3 py-2 text-sm font-medium text-error transition-colors duration-200 hover:bg-error/10"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Link to="/" className="flex items-center gap-2.5 text-text">
          <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-surface">
            <Ticket className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">Evently Admin</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-label={isMobileOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={isMobileOpen}
          aria-controls="admin-mobile-navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-button border border-border text-text transition-colors duration-200 hover:bg-background"
        >
          {isMobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Mobile collapsible navigation drawer */}
      {isMobileOpen && (
        <div
          id="admin-mobile-navigation"
          className="border-b border-border bg-surface lg:hidden"
        >
          {renderNavContent()}
        </div>
      )}

      {/* Desktop persistent sidebar (232px width) */}
      <aside className="hidden border-r border-border bg-surface lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[232px] lg:shrink-0">
        {renderNavContent()}
      </aside>
    </>
  );
}

export default AdminSidebar;
