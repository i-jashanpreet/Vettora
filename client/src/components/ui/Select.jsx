import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export const Select = forwardRef(function Select(
  {
    label,
    error,
    hint,
    id,
    options = [],
    className = '',
    containerClassName = '',
    children,
    ...props
  },
  ref
) {
  const selectId = id || props.name;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium text-vettora-navy"
        >
          {label}
          {props.required && <span className="text-vettora-error ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full h-9 appearance-none rounded-lg border bg-white pl-3 pr-8 text-sm text-vettora-navy transition-colors focus:outline-none focus:ring-2 focus:ring-vettora-violet/20 focus:border-vettora-violet disabled:bg-slate-50',
            error ? 'border-vettora-error' : 'border-vettora-border',
            className
          )}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const optLabel = typeof opt === 'string' ? opt : opt.label;
                return (
                  <option key={value} value={value}>
                    {optLabel}
                  </option>
                );
              })
            : children}
        </select>
        <ChevronDown className="h-4 w-4 text-vettora-slate absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-vettora-error">{error}</p>}
      {!error && hint && <p className="text-xs text-vettora-slate">{hint}</p>}
    </div>
  );
});
