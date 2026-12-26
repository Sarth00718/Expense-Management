import React from 'react';

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className = ''
}) => {
  const variants = {
    default: 'bg-surface-muted text-text-secondary border-line',
    primary: 'bg-accent/10 text-accent border-accent/20',
    secondary: 'bg-accent-secondary/10 text-accent-secondary border-accent-secondary/20',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/25',
    error: 'bg-error/10 text-error border-error/20',
    draft: 'bg-surface-muted text-text-secondary border-line',
    pending: 'bg-warning/10 text-warning border-warning/25',
    approved: 'bg-success/10 text-success border-success/20',
    rejected: 'bg-error/10 text-error border-error/20'
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1'
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-medium whitespace-nowrap ${variants[variant] || variants.default} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
