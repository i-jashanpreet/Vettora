import { Card } from './Card.jsx';
import { cn } from '../../utils/cn.js';

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'violet',
  className = '',
}) {
  const accentMap = {
    violet: 'bg-vettora-lavender text-vettora-violet',
    success: 'bg-emerald-50 text-vettora-success',
    warning: 'bg-amber-50 text-vettora-warning',
    slate: 'bg-slate-100 text-vettora-slate',
  };

  return (
    <Card hover className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <p className="text-xs font-medium text-vettora-slate">{label}</p>
        <p className="mt-2 text-2xl font-bold text-vettora-navy tabular-nums">
          {value}
        </p>
        {subtext && (
          <p className="mt-1 text-xs text-vettora-slate">{subtext}</p>
        )}
      </div>
      {Icon && (
        <div
          className={cn(
            'h-10 w-10 rounded-lg flex items-center justify-center shrink-0',
            accentMap[accent] || accentMap.violet
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </Card>
  );
}
