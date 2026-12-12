import AdminSidebar from './AdminSidebar';

// Shared layout wrapper for all administrator management views
function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-text lg:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}

export default AdminLayout;
