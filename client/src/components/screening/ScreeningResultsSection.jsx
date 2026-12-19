import { Link } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Award,
  FileCheck2,
  Users,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard.jsx';
import { Card } from '../ui/Card.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Button } from '../ui/Button.jsx';
import { Badge } from '../ui/Badge.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

const CATEGORY_BADGE = {
  'Strong Match': { variant: 'success', barColor: 'bg-vettora-success' },
  'Potential Match': { variant: 'violet', barColor: 'bg-vettora-violet' },
  'Needs Review': { variant: 'warning', barColor: 'bg-vettora-warning' },
  Pending: { variant: 'neutral', barColor: 'bg-slate-300' },
};

export function ScreeningResultsSection({
  stats,
  results = [],
  search,
  onSearchChange,
  category,
  onCategoryChange,
  minScore,
  onMinScoreChange,
  sortBy,
  onSortByChange,
  onRecalculate,
  isRecalculating = false,
}) {
  const categoryOptions = [
    { value: 'all', label: 'All Match Tiers' },
    { value: 'Strong Match', label: 'Strong Match (80–100)' },
    { value: 'Potential Match', label: 'Potential Match (60–79)' },
    { value: 'Needs Review', label: 'Needs Review (0–59)' },
    { value: 'Pending', label: 'Pending' },
  ];

  const sortOptions = [
    { value: 'highest_score', label: 'Highest Score First' },
    { value: 'lowest_score', label: 'Lowest Score First' },
    { value: 'skill_match', label: 'Best Skill Match' },
    { value: 'experience', label: 'Most Experience' },
    { value: 'screening_status', label: 'Screening Status' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Resumes Uploaded"
          value={stats?.totalUploaded ?? 0}
          icon={Users}
          accent="slate"
        />
        <StatCard
          label="Successfully Parsed"
          value={stats?.successfullyParsed ?? 0}
          icon={FileCheck2}
          accent="violet"
        />
        <StatCard
          label="Candidates Evaluated"
          value={stats?.evaluated ?? 0}
          icon={Award}
          accent="success"
        />
        <StatCard
          label="Requiring Review"
          value={stats?.requiringReview ?? 0}
          icon={AlertCircle}
          accent="warning"
        />
      </div>

      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
            <Input
              leftIcon={Search}
              placeholder="Search candidate or skill..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <Select
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              options={categoryOptions}
            />
            <Input
              type="number"
              min={0}
              max={100}
              placeholder="Min score (0–100)"
              value={minScore}
              onChange={(e) => onMinScoreChange(e.target.value)}
            />
            <Select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              options={sortOptions}
            />
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={onRecalculate}
            isLoading={isRecalculating}
            disabled={(stats?.successfullyParsed ?? 0) === 0}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Recalculate Scores</span>
          </Button>
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No screening results to display"
            description="Upload resumes and click Start AI Screening to evaluate and rank candidates for this role."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-vettora-border">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-vettora-border bg-slate-50/70">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Rank
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Candidate
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Experience
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Top Skills
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Match Score
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Recommendation
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vettora-border bg-white">
                {results.map(({ rank, candidate, evaluation }) => {
                  const score = evaluation?.overallScore;
                  const matchCategory = evaluation?.matchCategory || 'Pending';
                  const catMeta =
                    CATEGORY_BADGE[matchCategory] || CATEGORY_BADGE.Pending;

                  return (
                    <tr key={candidate._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5 text-sm font-semibold text-vettora-navy tabular-nums">
                        #{rank}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-semibold text-vettora-navy">
                          {candidate.fullName || 'Unidentified Candidate'}
                        </p>
                        <p className="text-xs text-vettora-slate">
                          {candidate.email || candidate.resumeFileName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-vettora-slate">
                        {candidate.totalExperience || 'Not specified'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(candidate.skills || []).slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="neutral">
                              {skill}
                            </Badge>
                          ))}
                          {(candidate.skills || []).length > 3 && (
                            <span className="text-[11px] text-vettora-slate px-1">
                              +{candidate.skills.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 min-w-[140px]">
                        {typeof score === 'number' ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-vettora-navy tabular-nums">
                                {score}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${catMeta.barColor}`}
                                style={{ width: `${score}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-vettora-slate">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={catMeta.variant} dot>
                          {matchCategory}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link to={`/screening/candidate/${candidate._id}`}>
                          <Button variant="secondary" size="sm">
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
