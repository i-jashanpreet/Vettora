import {
  Briefcase,
  CheckCircle2,
  FileUp,
  Sparkles,
  Trash2,
  Clock,
} from 'lucide-react';
import { Card, CardHeader } from '../ui/Card.jsx';
import { formatRelativeTime } from '../../utils/formatters.js';

const ACTIVITY_META = {
  job_created: {
    icon: Briefcase,
    color: 'bg-vettora-lavender text-vettora-violet',
  },
  job_updated: {
    icon: Briefcase,
    color: 'bg-slate-100 text-vettora-navy',
  },
  job_status_changed: {
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-vettora-success',
  },
  job_deleted: {
    icon: Trash2,
    color: 'bg-red-50 text-vettora-error',
  },
  resumes_uploaded: {
    icon: FileUp,
    color: 'bg-vettora-lavender text-vettora-violet',
  },
  screening_completed: {
    icon: Sparkles,
    color: 'bg-emerald-50 text-vettora-success',
  },
  candidate_shortlisted: {
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-vettora-success',
  },
};

export function RecentActivityList({ activities = [] }) {
  return (
    <Card className="h-full">
      <CardHeader
        title="Recent Activity"
        subtitle="Latest hiring and workspace events"
      />

      {activities.length === 0 ? (
        <div className="py-10 text-center">
          <Clock className="h-7 w-7 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-medium text-vettora-navy">No activity yet</p>
          <p className="text-xs text-vettora-slate mt-1">
            Create your first job opening to start tracking activity.
          </p>
        </div>
      ) : (
        <ul className="space-y-3.5">
          {activities.map((item) => {
            const meta = ACTIVITY_META[item.type] || ACTIVITY_META.job_created;
            const Icon = meta.icon;
            return (
              <li key={item._id} className="flex items-start gap-3">
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-vettora-navy truncate">
                      {item.title}
                    </p>
                    <span className="text-[11px] text-vettora-slate shrink-0">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-vettora-slate truncate mt-0.5">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
