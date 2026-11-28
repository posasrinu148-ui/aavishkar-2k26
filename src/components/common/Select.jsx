import React from 'react';

export default function Select({
  label,
  error,
  helperText,
  id,
  name,
  options = [],
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const selectId = id || name || `select-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      {label && (
        <label htmlFor={selectId} className="font-label-md text-on-surface text-xs md:text-sm font-semibold flex items-center gap-1">
          {label}
          {required && <span className="text-secondary">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`px-3 py-2 text-sm bg-surface-container-lowest border rounded text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors cursor-pointer ${
          error ? 'border-error ring-1 ring-error' : 'border-outline-variant/60'
        } ${disabled ? 'opacity-60 cursor-not-allowed bg-surface-container-high' : ''}`}
        {...props}
      >
        {options.map((opt, idx) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const text = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={idx} value={val}>
              {text}
            </option>
          );
        })}
      </select>
      {error && <span className="text-xs text-error font-body-sm">{error}</span>}
      {helperText && !error && <span className="text-xs text-on-surface-variant font-body-sm">{helperText}</span>}
    </div>
  );
}
