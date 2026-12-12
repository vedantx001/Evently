import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  Loader2,
  RefreshCw,
  Ticket,
  Users,
} from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import UpcomingEventsTable from '../../components/admin/UpcomingEventsTable';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { getApiErrorMessage } from '../../services/api';
import { getAdminDashboard } from '../../services/dashboardService';
import { formatCurrencyINR } from '../../utils/eventHelpers';

// Admin Dashboard page integrated with GET /api/admin/dashboard
function AdminDashboardPage() {
  const { user } = useAuth();
  const adminName = user?.name?.trim() || 'Admin';

  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  // Fetch fresh platform statistics whenever the dashboard opens or retries
  useEffect(() => {
    let isCancelled = false;

    const loadDashboard = async () => {
      try {
        const data = await getAdminDashboard();
        if (!isCancelled) {
          setDashboardData(data);
          setErrorMessage('');
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            getApiErrorMessage(
              error,
              'Unable to load dashboard statistics. Please try again.',
            ),
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      isCancelled = true;
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage('');
    setReloadCount((prev) => prev + 1);
  };

  // Build KPI card definitions only after backend data is loaded
  const statCards = dashboardData
    ? [
        {
          id: 'total-users',
          label: 'Total Users',
          value: (dashboardData.totalUsers ?? 0).toLocaleString('en-IN'),
          icon: Users,
          tone: 'primary',
        },
        {
          id: 'total-events',
          label: 'Total Events',
          value: (dashboardData.totalEvents ?? 0).toLocaleString('en-IN'),
          icon: CalendarDays,
          tone: 'secondary',
        },
        {
          id: 'upcoming-events',
          label: 'Upcoming Events',
          value: (dashboardData.upcomingEvents ?? 0).toLocaleString('en-IN'),
          icon: CalendarClock,
          tone: 'primary',
        },
        {
          id: 'completed-events',
          label: 'Completed Events',
          value: (dashboardData.completedEvents ?? 0).toLocaleString('en-IN'),
          icon: CalendarCheck,
          tone: 'success',
        },
        {
          id: 'total-seats-booked',
          label: 'Total Seats Booked',
          value: (dashboardData.totalSeatsBooked ?? 0).toLocaleString('en-IN'),
          icon: Ticket,
          tone: 'warning',
        },
        {
          id: 'total-revenue',
          label: 'Total Revenue Generated',
          value: formatCurrencyINR(dashboardData.totalRevenue ?? 0),
          icon: IndianRupee,
          tone: 'success',
        },
      ]
    : [];

  const upcomingEventsList = Array.isArray(dashboardData?.upcomingEventsList)
    ? dashboardData.upcomingEventsList
    : [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Dashboard header & personalized admin greeting */}
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-sm font-medium text-text sm:text-base">
            Welcome back, {adminName}
          </p>
          <p className="text-sm text-muted">
            Overview of Evently platform activity, ticket bookings, and upcoming
            scheduled events.
          </p>
        </header>

        {/* Loading, error, or live dashboard content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-14 text-center shadow-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-muted">
              Loading dashboard...
            </p>
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-card border border-error/30 bg-surface px-6 py-12 text-center shadow-card"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-text">
              Could Not Load Dashboard
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {errorMessage}
            </p>
            <div className="mt-6">
              <Button type="button" variant="primary" onClick={handleRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Responsive 3x2 KPI grid */}
            <section aria-label="Platform statistics">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {statCards.map((card, index) => (
                  <StatCard
                    key={card.id}
                    icon={card.icon}
                    label={card.label}
                    value={card.value}
                    tone={card.tone}
                    highlighted={card.id === 'total-revenue'}
                    animationDelayMs={index * 55}
                  />
                ))}
              </div>
            </section>

            {/* Next five upcoming events overview */}
            <UpcomingEventsTable events={upcomingEventsList} />
          </>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminDashboardPage;
