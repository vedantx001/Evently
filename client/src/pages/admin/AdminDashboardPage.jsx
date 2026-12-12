import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  Ticket,
  Users,
} from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import UpcomingEventsTable from '../../components/admin/UpcomingEventsTable';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  mockDashboardStats,
  mockUpcomingEvents,
} from '../../data/mockDashboard';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrencyINR } from '../../utils/eventHelpers';

// Admin Dashboard page displaying platform KPIs and next upcoming events (mock data for Stage 1)
function AdminDashboardPage() {
  const { user } = useAuth();
  const adminName = user?.name?.trim() || 'Admin';

  // Map mock statistics into the six dashboard KPI cards
  const statCards = [
    {
      id: 'total-users',
      label: 'Total Users',
      value: mockDashboardStats.totalUsers.toLocaleString('en-IN'),
      icon: Users,
      tone: 'primary',
    },
    {
      id: 'total-events',
      label: 'Total Events',
      value: mockDashboardStats.totalEvents.toLocaleString('en-IN'),
      icon: CalendarDays,
      tone: 'secondary',
    },
    {
      id: 'upcoming-events',
      label: 'Upcoming Events',
      value: mockDashboardStats.upcomingEvents.toLocaleString('en-IN'),
      icon: CalendarClock,
      tone: 'primary',
    },
    {
      id: 'completed-events',
      label: 'Completed Events',
      value: mockDashboardStats.completedEvents.toLocaleString('en-IN'),
      icon: CalendarCheck,
      tone: 'success',
    },
    {
      id: 'total-seats-booked',
      label: 'Total Seats Booked',
      value: mockDashboardStats.totalSeatsBooked.toLocaleString('en-IN'),
      icon: Ticket,
      tone: 'warning',
    },
    {
      id: 'total-revenue',
      label: 'Total Revenue Generated',
      value: formatCurrencyINR(mockDashboardStats.totalRevenue),
      icon: IndianRupee,
      tone: 'success',
    },
  ];

  // Sort upcoming events by nearest date and keep only the next five
  const nextFiveUpcomingEvents = [...mockUpcomingEvents]
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
    .slice(0, 5);

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Dashboard header & personalized admin greeting */}
        <header className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-base font-medium text-text">
            Welcome back, {adminName}
          </p>
          <p className="text-sm text-muted sm:text-base">
            Overview of Evently platform activity, ticket bookings, and upcoming
            scheduled events.
          </p>
        </header>

        {/* Responsive KPI grid: 1 col mobile, 2 cols tablet, 3 cols desktop */}
        <section aria-label="Platform statistics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {statCards.map((card) => (
              <StatCard
                key={card.id}
                icon={card.icon}
                label={card.label}
                value={card.value}
                tone={card.tone}
              />
            ))}
          </div>
        </section>

        {/* Next five upcoming events overview */}
        <UpcomingEventsTable events={nextFiveUpcomingEvents} />
      </div>
    </AdminLayout>
  );
}

export default AdminDashboardPage;
