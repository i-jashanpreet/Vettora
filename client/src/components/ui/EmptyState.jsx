import { cn } from '../../utils/cn.js';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed border-vettora-border bg-white',
        className
      )}
    >
      {Icon && (
        <div className="h-11 w-11 rounded-xl bg-vettora-lavender text-vettora-violet flex items-center justify-center mb-3.5">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-vettora-navy">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-vettora-slate max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
