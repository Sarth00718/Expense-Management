import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  onClick,
  className = '',
  fullWidth = false,
  size = 'md'
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 focus-visible:ring-offset-secondary';

  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-secondary shadow-sm',
    secondary: 'bg-secondary border border-line text-text-primary hover:bg-surface-muted',
    danger: 'bg-error text-white hover:opacity-90 shadow-sm',
    success: 'bg-success text-white hover:opacity-90 shadow-sm',
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-muted',
    outline: 'border border-line text-text-primary hover:border-accent hover:text-accent bg-transparent'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm'
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${widthClass} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
