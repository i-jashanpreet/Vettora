import { cn } from '../../utils/cn.js';

export function Logo({ size = 'md', showTagline = false, className = '' }) {
  const iconSizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-10 w-10 text-base',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'rounded-lg bg-vettora-navy text-white font-display font-bold flex items-center justify-center shadow-sm shrink-0 relative overflow-hidden',
          iconSizes[size] || iconSizes.md
        )}
      >
        <span className="relative z-10">V</span>
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-vettora-violet rounded-tl-md" />
      </div>
      <div className="leading-tight">
        <span className="font-display font-bold text-base text-vettora-navy tracking-tight block">
          Vettora
        </span>
        {showTagline && (
          <span className="text-[11px] text-vettora-slate block">
            Find Talent. See Potential.
          </span>
        )}
      </div>
    </div>
  );
}
