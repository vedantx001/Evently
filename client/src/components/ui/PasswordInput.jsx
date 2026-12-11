import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import Input from './Input';

// Password field with independent visibility toggle built on top of the shared Input component
function PasswordInput({
  label = 'Password',
  name = 'password',
  icon = Lock,
  ...props
}) {
  const [isVisible, setIsVisible] = useState(false);

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible((prev) => !prev)}
      aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
      aria-pressed={isVisible}
      className="inline-flex h-8 w-8 items-center justify-center rounded-button text-muted transition-colors duration-200 hover:bg-background hover:text-text"
    >
      {isVisible ? (
        <EyeOff className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Eye className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <Input
      label={label}
      name={name}
      type={isVisible ? 'text' : 'password'}
      icon={icon}
      rightElement={toggleButton}
      {...props}
    />
  );
}

export default PasswordInput;
