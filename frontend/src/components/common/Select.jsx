import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  disabled = false,
  placeholder = 'Select an option'
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={name} className="block text-text-primary text-sm font-medium mb-1.5">
          {label} {required && <span className="text-error">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`w-full pl-3.5 pr-10 py-2.5 bg-secondary border rounded-lg text-sm text-text-primary
          focus:outline-none focus:ring-2 transition-colors appearance-none bg-no-repeat
          ${error
            ? 'border-error focus:border-error focus:ring-error/20'
            : 'border-line focus:border-accent focus:ring-accent/20'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed bg-surface-muted' : 'cursor-pointer'}`}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
          backgroundSize: '1.15rem',
          backgroundPosition: 'right 0.75rem center'
        }}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1.5 text-xs text-error animate-fade-in">{error}</p>
      )}
    </div>
  );
};

export default Select;
