import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, startIcon, id, className = '', ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-navy">
            {label}
            {props.required && <span className="mr-1 text-red-600">*</span>}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-softgray-muted">
              {startIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={`h-11 w-full rounded-lg border bg-white text-sm text-navy placeholder:text-softgray-muted/80 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-softgray disabled:text-softgray-text ${
              startIcon ? 'pr-10 pl-3.5' : 'px-3.5'
            } ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-softgray-border'} ${className}`}
            {...props}
          />
        </div>
        {error ? (
          <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-softgray-text">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
