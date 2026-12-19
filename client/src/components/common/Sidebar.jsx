import { NavLink } from 'react-router-dom';
import { X, LogOut } from 'lucide-react';
import { SIDEBAR_NAV_ITEMS } from '../../constants/navigation.js';
import { Logo } from './Logo.jsx';
import { cn } from '../../utils/cn.js';
import { useAuth } from '../../hooks/useAuth.js';

export function Sidebar({ isOpenMobile, onCloseMobile }) {
  const { logout } = useAuth();

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-vettora-navy/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-vettora-border flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto',
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-vettora-border shrink-0">
          <Logo showTagline />
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-vettora-slate hover:text-vettora-navy hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-vettora-lavender text-vettora-violet'
                      : 'text-vettora-slate hover:text-vettora-navy hover:bg-slate-50'
                  )
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-vettora-slate">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-vettora-border space-y-2">
          <div className="px-3 py-2.5 rounded-lg bg-slate-50 border border-vettora-border/80">
            <p className="text-[11px] font-semibold text-vettora-navy">
              Milestone 01 · Foundation
            </p>
            <p className="text-[11px] text-vettora-slate mt-0.5">
              Job management & recruiter workspace active.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-vettora-slate hover:text-vettora-error hover:bg-red-50/70 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
