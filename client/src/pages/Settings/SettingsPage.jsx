import { LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { formatDate } from '../../utils/formatters.js';

export function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Workspace Settings"
        subtitle="Manage your recruiter profile and session."
      />

      <Card>
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-vettora-border">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-vettora-lavender text-vettora-violet flex items-center justify-center">
              <UserIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-vettora-navy">
                {user?.name || 'Recruiter'}
              </h2>
              <p className="text-xs text-vettora-slate">{user?.email}</p>
            </div>
          </div>
          <Badge variant="success" dot>
            Active Session
          </Badge>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 text-xs">
          <div>
            <dt className="text-vettora-slate">Role</dt>
            <dd className="mt-1 font-medium text-vettora-navy capitalize">
              {user?.role || 'recruiter'}
            </dd>
          </div>
          <div>
            <dt className="text-vettora-slate">Member Since</dt>
            <dd className="mt-1 font-medium text-vettora-navy">
              {formatDate(user?.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-vettora-slate">Platform Version</dt>
            <dd className="mt-1 font-medium text-vettora-navy">
              Vettora · Commit 01
            </dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-vettora-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-vettora-slate">
            <ShieldCheck className="h-4 w-4 text-vettora-success" />
            <span>Authenticated via JWT</span>
          </div>
          <Button variant="secondary" size="sm" onClick={logout}>
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
