import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCog,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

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

  const isManageEventsActive = location.pathname.startsWith('/admin/events');

  const navLinkBase =
    'flex items-center gap-3 rounded-button px-3.5 py-2.5 text-sm font-medium transition-colors duration-200';

  const renderNavContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand header */}
        <Link
          to="/"
          onClick={closeMobile}
          className="flex items-center gap-2.5 rounded-button px-2 py-1.5 text-text transition-opacity duration-200 hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary text-surface">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-lg font-bold leading-none tracking-tight">
              Evently
            </span>
            <span className="mt-1 block text-xs font-medium text-muted">
              Admin Panel
            </span>
          </div>
        </Link>

        {/* Sidebar navigation links */}
        <nav aria-label="Admin navigation" className="mt-6 space-y-1.5">
          <NavLink
            to="/admin"
            end
            onClick={closeMobile}
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? 'bg-primary-light text-primary'
                  : 'text-muted hover:bg-background hover:text-text'
              }`
            }
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>

          <Link
            to="/admin/events"
            onClick={closeMobile}
            className={`${navLinkBase} ${
              isManageEventsActive
                ? 'bg-primary-light text-primary'
                : 'text-muted hover:bg-background hover:text-text'
            }`}
          >
            <CalendarCog className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Manage Events</span>
          </Link>
        </nav>
      </div>

      {/* Admin profile & logout */}
      <div className="mt-6 space-y-3 border-t border-border pt-4">
        <div className="flex items-center gap-2.5 rounded-button border border-border bg-background px-3 py-2 text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate font-medium text-text">{user?.name || 'Admin'}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-button px-3.5 py-2.5 text-sm font-medium text-error transition-colors duration-200 hover:bg-error/10"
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
        <div className="border-b border-border bg-surface lg:hidden">
          {renderNavContent()}
        </div>
      )}

      {/* Desktop persistent sidebar */}
      <aside className="hidden border-r border-border bg-surface lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {renderNavContent()}
      </aside>
    </>
  );
}

export default AdminSidebar;
