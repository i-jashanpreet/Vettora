import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { getInitials } from '../../utils/formatters.js';
import { Button } from '../ui/Button.jsx';

export function Navbar({ onOpenMobileSidebar }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-vettora-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 -ml-2 rounded-lg text-vettora-slate hover:text-vettora-navy hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-vettora-slate">
          <span className="h-2 w-2 rounded-full bg-vettora-success" />
          <span>Recruiter Workspace</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/jobs/new">
          <Button size="sm">
            <Plus className="h-3.5 w-3.5" />
            <span>New Job</span>
          </Button>
        </Link>

        <div className="h-6 w-px bg-vettora-border hidden sm:block" />

        <Link
          to="/settings"
          className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-vettora-lavender text-vettora-violet font-semibold text-xs flex items-center justify-center border border-indigo-200/70">
            {getInitials(user?.name)}
          </div>
          <div className="hidden md:block text-left leading-tight">
            <p className="text-xs font-semibold text-vettora-navy">
              {user?.name || 'Recruiter'}
            </p>
            <p className="text-[11px] text-vettora-slate capitalize">
              {user?.role || 'recruiter'}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
