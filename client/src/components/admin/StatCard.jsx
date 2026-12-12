const TONE_CLASSES = {
  primary: 'bg-primary-light text-primary',
  secondary: 'bg-secondary/15 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
};

// Reusable statistic card for displaying a single dashboard KPI
function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  const iconToneClass = TONE_CLASSES[tone] || TONE_CLASSES.primary;

  return (
    <div className="rounded-card border border-border bg-surface p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-button ${iconToneClass}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
