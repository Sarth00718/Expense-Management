import React from 'react';

const Card = ({
  children,
  className = '',
  variant = 'default',
  hover = false
}) => {
  const variants = {
    default: 'bg-secondary border border-line shadow-card',
    glass: 'bg-secondary border border-line shadow-card',
    neon: 'bg-secondary border border-accent/40 shadow-card',
    gradient: 'bg-accent/5 border border-accent/20 shadow-card'
  };

  const hoverClass = hover ? 'hover:border-accent/40 hover:shadow-card-hover cursor-pointer transition-all' : '';

  return (
    <div className={`${variants[variant] || variants.default} panel rounded-xl p-5 sm:p-6 ${hoverClass} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
