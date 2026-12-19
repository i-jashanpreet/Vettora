import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function LoadingState({ label = 'Loading...', fullScreen = false, className = '' }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-vettora-slate',
        fullScreen ? 'min-h-screen bg-vettora-surface' : 'py-16',
        className
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin text-vettora-violet" />
      <p className="text-xs font-medium">{label}</p>
    </div>
  );
}
