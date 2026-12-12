import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import Button from './components/ui/Button';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import EventDetailsPage from './pages/EventDetailsPage';
import EventsPage from './pages/EventsPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreateEventPage from './pages/admin/CreateEventPage';
import EditEventPage from './pages/admin/EditEventPage';
import ManageEventsPage from './pages/admin/ManageEventsPage';

// Redirects already-authenticated users away from guest-only auth pages
function GuestRoute({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-text">
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted">
          <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
          <span>Loading session...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    const destination = user?.role === 'admin' ? '/admin' : '/events';
    return <Navigate to={destination} replace />;
  }

  return children;
}

// Temporary placeholder for feature pages scheduled for upcoming phases
function PlaceholderPage({ title, description }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
          <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
            Coming Soon
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
          <div className="mt-6">
            <Button to="/" variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Temporary placeholder for the Admin Dashboard inside AdminLayout until dashboard implementation
function AdminDashboardPlaceholder() {
  return (
    <AdminLayout>
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="w-full max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
          <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
            Coming Soon
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Dashboard overview and analytics will be implemented in an upcoming stage.
            Use Manage Events to create, update, or remove events.
          </p>
          <div className="mt-6">
            <Button to="/admin/events" variant="primary">
              Go to Manage Events
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          {/* Public landing route */}
          <Route path="/" element={<LandingPage />} />

          {/* Guest-only auth routes */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />

          {/* Authenticated user & event exploration routes (backend /api/events requires JWT) */}
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <EventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id"
            element={
              <ProtectedRoute>
                <EventDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <PlaceholderPage
                  title="My Bookings"
                  description="Your ticket bookings will appear here once ticket booking history is implemented."
                />
              </ProtectedRoute>
            }
          />

          {/* Administrator-only routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Navigate to="/admin/events" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageEventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/create"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CreateEventPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EditEventPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page Not Found"
                description="The page you are looking for does not exist yet."
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
