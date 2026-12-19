import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary:
    'bg-vettora-violet text-white hover:bg-vettora-violet-hover shadow-sm border border-transparent',
  secondary:
    'bg-white text-vettora-navy border border-vettora-border hover:bg-slate-50 shadow-card',
  ghost:
    'bg-transparent text-vettora-slate hover:text-vettora-navy hover:bg-slate-100 border border-transparent',
  danger:
    'bg-vettora-error text-white hover:bg-red-700 border border-transparent shadow-sm',
  soft:
    'bg-vettora-lavender text-vettora-violet hover:bg-indigo-100 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-9 px-4 text-sm rounded-lg gap-2',
  lg: 'h-10 px-5 text-sm rounded-lg gap-2',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-vettora-violet/25 disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
});
