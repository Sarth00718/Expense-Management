import React from 'react';

const Loader = ({ size = 'md', text = '', message = '', fullScreen = false }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-11 h-11 border-[3px]',
    xl: 'w-14 h-14 border-4'
  };

  const displayText = message || text;

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size] || sizes.md} border-line border-t-accent rounded-full animate-spin`}
        role="status"
        aria-label="Loading"
      />
      {displayText && (
        <p className="text-text-secondary text-sm font-medium">{displayText}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-primary/80 backdrop-blur-sm flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
