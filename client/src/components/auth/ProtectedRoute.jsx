import { Loader2, ShieldAlert } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Footer from '../layout/Footer';
import Navbar from '../layout/Navbar';
import Button from '../ui/Button';

// Guards routes by authentication status and optional allowed roles
function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-text">
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted">
          <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
          <span>Loading session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackRoute = user?.role === 'admin' ? '/admin' : '/events';

    return (
      <div className="flex min-h-screen flex-col bg-background text-text">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-text">
              Access Denied
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              You do not have permission to view this page.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button to={fallbackRoute} variant="primary">
                Go to {user?.role === 'admin' ? 'Admin Dashboard' : 'Explore Events'}
              </Button>
              <Button to="/" variant="outline">
                Back to Home
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
