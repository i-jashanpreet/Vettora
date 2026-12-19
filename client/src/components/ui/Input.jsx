import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    id,
    className = '',
    containerClassName = '',
    leftIcon: LeftIcon,
    ...props
  },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-vettora-navy"
        >
          {label}
          {props.required && <span className="text-vettora-error ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <LeftIcon className="h-4 w-4 text-vettora-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full h-9 rounded-lg border bg-white text-sm text-vettora-navy placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-vettora-violet/20 focus:border-vettora-violet disabled:bg-slate-50 disabled:text-slate-400',
            LeftIcon ? 'pl-9 pr-3' : 'px-3',
            error ? 'border-vettora-error focus:border-vettora-error focus:ring-red-500/15' : 'border-vettora-border',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-vettora-error">{error}</p>}
      {!error && hint && <p className="text-xs text-vettora-slate">{hint}</p>}
    </div>
  );
});
