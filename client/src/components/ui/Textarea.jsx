import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, rows = 4, className = '', containerClassName = '', ...props },
  ref
) {
  const textareaId = id || props.name;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-xs font-medium text-vettora-navy"
        >
          {label}
          {props.required && <span className="text-vettora-error ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-vettora-navy placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-vettora-violet/20 focus:border-vettora-violet disabled:bg-slate-50',
          error ? 'border-vettora-error' : 'border-vettora-border',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-vettora-error">{error}</p>}
      {!error && hint && <p className="text-xs text-vettora-slate">{hint}</p>}
    </div>
  );
});
