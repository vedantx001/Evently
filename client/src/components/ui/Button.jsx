import { Link } from 'react-router-dom';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-button px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-surface hover:bg-primary-hover',
  secondary: 'bg-primary-light text-primary hover:bg-secondary/25',
  outline: 'border border-border bg-surface text-text hover:bg-background',
};

// Reusable button supporting primary, secondary, and outline variants.
// Renders a semantic <Link> when `to` is provided so navigation CTAs stay accessible.
function Button({
  children,
  variant = 'primary',
  type = 'button',
  to,
  className = '',
  ...props
}) {
  const variantClasses = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const combinedClasses = `${BASE_CLASSES} ${variantClasses} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={combinedClasses} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={combinedClasses} {...props}>
      {children}
    </button>
  );
}

export default Button;
