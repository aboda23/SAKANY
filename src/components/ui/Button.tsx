import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'navy' | 'primary' | 'gold' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  navy: 'bg-navy text-white hover:bg-navy-light border border-navy shadow-subtle',
  primary: 'bg-primary text-white hover:bg-primary-hover border border-primary shadow-subtle',
  gold: 'bg-gold text-navy-dark hover:bg-gold-hover border border-gold font-semibold shadow-subtle',
  outline:
    'bg-white text-navy border border-softgray-border hover:border-primary/50 hover:bg-primary-soft/50',
  ghost: 'bg-transparent text-navy hover:bg-softgray border border-transparent',
  danger: 'bg-red-700 text-white hover:bg-red-800 border border-red-700 shadow-subtle',
  success: 'bg-emerald-700 text-white hover:bg-emerald-800 border border-emerald-700 shadow-subtle',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-sm sm:text-base gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap ${variantClasses[variant]} ${sizeClasses[size]} ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : leftIcon}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
