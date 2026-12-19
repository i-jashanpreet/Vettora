import { Link } from 'react-router-dom';
import { Plus, Upload, FileSearch, Sparkles, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card.jsx';

const ACTIONS = [
  {
    title: 'Create New Job',
    description: 'Publish a new role with skills & requirements',
    to: '/jobs/new',
    icon: Plus,
    available: true,
  },
  {
    title: 'Upload Resumes',
    description: 'Bulk import PDF & DOCX candidate resumes',
    to: '/screening',
    icon: Upload,
    available: false,
  },
  {
    title: 'Screen Candidates',
    description: 'Run AI evaluation against job criteria',
    to: '/screening',
    icon: FileSearch,
    available: false,
  },
  {
    title: 'Generate Job Description',
    description: 'Draft structured job posts with Gemini AI',
    to: '/generator',
    icon: Sparkles,
    available: false,
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader
        title="Quick Actions"
        subtitle="Jump directly into core recruiter workflows"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.to}
              className="group p-3.5 rounded-xl border border-vettora-border bg-slate-50/50 hover:bg-white hover:border-vettora-violet/40 hover:shadow-card transition-all flex items-start gap-3"
            >
              <div className="h-9 w-9 rounded-lg bg-vettora-lavender text-vettora-violet flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-vettora-navy group-hover:text-vettora-violet transition-colors">
                    {action.title}
                  </p>
                  <ArrowUpRight className="h-3.5 w-3.5 text-vettora-slate group-hover:text-vettora-violet shrink-0" />
                </div>
                <p className="text-[11px] text-vettora-slate mt-0.5 line-clamp-2">
                  {action.description}
                </p>
                {!action.available && (
                  <span className="inline-block mt-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-vettora-slate">
                    Upcoming milestone
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
