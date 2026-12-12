const TONE_CLASSES = {
  primary: 'bg-primary-light text-primary',
  secondary: 'bg-secondary/15 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
};

// Reusable statistic card for displaying a single dashboard KPI
function StatCard({
  icon: Icon,
  label,
  value,
  tone = 'primary',
  highlighted = false,
  animationDelayMs = 0,
}) {
  const iconToneClass = highlighted
    ? 'bg-surface/15 text-surface'
    : TONE_CLASSES[tone] || TONE_CLASSES.primary;

  return (
    <div
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className={`animate-admin-card rounded-card border p-4 shadow-card transition-shadow duration-200 hover:shadow-card-hover ${
        highlighted
          ? 'border-primary bg-primary text-surface'
          : 'border-border bg-surface text-text'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-xs font-medium sm:text-sm ${
              highlighted ? 'text-surface/90' : 'text-muted'
            }`}
          >
            {label}
          </p>
          <p
            className={`mt-1.5 text-2xl font-bold tracking-tight ${
              highlighted ? 'text-surface' : 'text-text'
            }`}
          >
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-button ${iconToneClass}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
