import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  violet: 'bg-vettora-lavender text-vettora-violet border-indigo-200/70',
  success: 'bg-emerald-50 text-vettora-success border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
  error: 'bg-red-50 text-vettora-error border-red-200/80',
};

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        className
      )}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      )}
      {children}
    </span>
  );
}
