import React from 'react';
import { AlertCircle } from 'lucide-react';

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const hasError = !!error;

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-text-primary mb-1.5"
        >
          {label}
          {required && <span className="text-error ml-0.5">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-3.5 py-2.5 bg-secondary border rounded-lg text-sm text-text-primary placeholder:text-text-secondary/60
          focus:outline-none focus:ring-2 transition-colors
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-muted
          ${hasError
            ? 'border-error focus:border-error focus:ring-error/20'
            : 'border-line focus:border-accent focus:ring-accent/20'
          }`}
        {...props}
      />
      {hasError && (
        <p className="mt-1.5 text-xs text-error flex items-center gap-1 animate-fade-in">
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
};

export default FormInput;
