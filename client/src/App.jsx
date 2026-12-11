import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Button from './components/ui/Button';
import LandingPage from './pages/LandingPage';

// Temporary placeholder for routes that will be implemented in later phases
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/events"
          element={
            <PlaceholderPage
              title="Explore Events"
              description="The full event directory and browsing experience will be implemented in an upcoming phase."
            />
          }
        />
        <Route
          path="/login"
          element={
            <PlaceholderPage
              title="Login"
              description="User login will be implemented in the authentication phase."
            />
          }
        />
        <Route
          path="/register"
          element={
            <PlaceholderPage
              title="Register"
              description="Account registration will be implemented in the authentication phase."
            />
          }
        />
        <Route
          path="/my-bookings"
          element={
            <PlaceholderPage
              title="My Bookings"
              description="Your ticket bookings will appear here once ticket booking is implemented."
            />
          }
        />
        <Route
          path="/admin"
          element={
            <PlaceholderPage
              title="Admin Dashboard"
              description="Event management tools for admins will be implemented in a later phase."
            />
          }
        />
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
  );
}

export default App;
