import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = 'max-w-md',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vettora-navy/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          'w-full bg-white rounded-xl border border-vettora-border shadow-modal overflow-hidden',
          maxWidthClass
        )}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-vettora-border">
          <div>
            <h3 className="text-base font-semibold text-vettora-navy">{title}</h3>
            {description && (
              <p className="mt-1 text-xs text-vettora-slate">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-vettora-slate hover:text-vettora-navy hover:bg-slate-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-4">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 bg-slate-50 border-t border-vettora-border">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
