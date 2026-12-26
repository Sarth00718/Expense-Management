import React from 'react';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
  icon = null,
  rightIcon = null,
  onRightIconClick = null,
  className = ''
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={name} className="block text-text-primary text-sm font-medium mb-1.5">
          {label} {required && <span className="text-error">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
            {icon}
          </div>
        )}
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`w-full ${icon ? 'pl-10' : 'pl-3.5'} ${rightIcon ? 'pr-10' : 'pr-3.5'} py-2.5 bg-secondary border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/60
            focus:outline-none focus:ring-2 transition-colors
            ${error
              ? 'border-error focus:border-error focus:ring-error/20'
              : 'border-line focus:border-accent focus:ring-accent/20'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed bg-surface-muted' : ''}
            ${className}`}
        />
        {rightIcon && (
          <button
            type="button"
            onClick={onRightIconClick}
            tabIndex={-1}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1.5 rounded-md hover:bg-surface-muted"
          >
            {rightIcon}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-error animate-fade-in">{error}</p>
      )}
    </div>
  );
};

export default Input;
