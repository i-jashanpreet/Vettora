import { Link } from 'react-router-dom';
import { Award, ArrowRight } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card.jsx';
import { Badge } from '../ui/Badge.jsx';

const CATEGORY_BADGE = {
  'Strong Match': 'success',
  'Potential Match': 'violet',
  'Needs Review': 'warning',
};

export function TopCandidatesCard({ candidates = [] }) {
  return (
    <Card className="h-full">
      <CardHeader
        title="Top-Scoring Candidates"
        subtitle="Highest AI-evaluated matches across your jobs"
        action={
          <Link
            to="/candidates"
            className="inline-flex items-center gap-1 text-xs font-medium text-vettora-violet hover:text-vettora-violet-hover"
          >
            <span>All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {candidates.length === 0 ? (
        <div className="py-10 text-center">
          <Award className="h-7 w-7 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-medium text-vettora-navy">
            No evaluated candidates yet
          </p>
          <p className="text-xs text-vettora-slate mt-1">
            Run AI Screening on uploaded resumes to see top matches here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {candidates.map((item) => (
            <li key={item.candidateId}>
              <Link
                to={`/candidates/${item.candidateId}`}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-vettora-border/80 hover:border-vettora-violet/40 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-vettora-navy truncate">
                    {item.fullName}
                  </p>
                  <p className="text-[11px] text-vettora-slate truncate">
                    {item.jobTitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={CATEGORY_BADGE[item.matchCategory] || 'neutral'}>
                    {item.overallScore}%
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
