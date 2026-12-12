// Filter tabs for narrowing booking history by schedule and status
const FILTER_OPTIONS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'cancelled', label: 'Cancelled' },
];

function BookingFilters({ activeFilter, onFilterChange, counts }) {
  return (
    <div
      role="tablist"
      aria-label="Filter bookings"
      className="flex flex-wrap gap-2 rounded-card border border-border bg-surface p-2 shadow-card"
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.key;
        const count = counts[option.key] ?? 0;

        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange(option.key)}
            className={`inline-flex items-center gap-2 rounded-button px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              isActive
                ? 'bg-primary text-surface'
                : 'text-muted hover:bg-background hover:text-text'
            }`}
          >
            <span>{option.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                isActive
                  ? 'bg-surface/20 text-surface'
                  : 'bg-background text-muted'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default BookingFilters;
