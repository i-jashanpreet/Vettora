import { cn } from '../../utils/cn.js';

export function Card({ children, className = '', padding = 'p-5', hover = false }) {
  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-vettora-border shadow-card',
        hover && 'transition-shadow duration-150 hover:shadow-card-hover',
        padding,
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 mb-4', className)}>
      <div>
        <h3 className="text-sm font-semibold text-vettora-navy">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-vettora-slate">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
