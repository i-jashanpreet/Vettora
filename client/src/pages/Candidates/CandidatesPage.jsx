import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  GitCompare,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  fetchCandidates,
  updateCandidateStatus,
} from '../../services/candidateService.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import {
  RECRUITER_PIPELINE_STATUSES,
  RECRUITER_STATUS_BADGE_MAP,
  STATUSES_REQUIRING_CONFIRMATION,
} from '../../constants/candidateOptions.js';

const MATCH_BADGE = {
  'Strong Match': 'success',
  'Potential Match': 'violet',
  'Needs Review': 'warning',
  Pending: 'neutral',
};

export function CandidatesPage() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const [jobId, setJobId] = useState('all');
  const [recruiterStatus, setRecruiterStatus] = useState('all');
  const [minScore, setMinScore] = useState('');
  const [sortBy, setSortBy] = useState('highest_score');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const loadCandidates = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchCandidates({
        search: debouncedSearch,
        jobId,
        recruiterStatus,
        minScore,
        sortBy,
        page,
        limit: 15,
      });
      setCandidates(data.candidates || []);
      setJobs(data.jobs || []);
      setPagination(
        data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 }
      );
    } catch (err) {
      setError(err.message || 'Failed to load candidates.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, jobId, recruiterStatus, minScore, sortBy, page]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const applyStatusUpdate = async (candidateId, nextStatus) => {
    setIsUpdatingStatus(true);
    try {
      await updateCandidateStatus(candidateId, nextStatus);
      setCandidates((prev) =>
        prev.map((c) =>
          c._id === candidateId ? { ...c, recruiterStatus: nextStatus } : c
        )
      );
      setPendingStatusChange(null);
    } catch (err) {
      setError(err.message || 'Failed to update candidate status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStatusSelect = (cand, nextStatus) => {
    if (nextStatus === cand.recruiterStatus) return;
    if (STATUSES_REQUIRING_CONFIRMATION.includes(nextStatus)) {
      setPendingStatusChange({ candidate: cand, nextStatus });
    } else {
      applyStatusUpdate(cand._id, nextStatus);
    }
  };

  const toggleSelectForComparison = (cand) => {
    setSelectedIds((prev) => {
      if (prev.includes(cand._id)) {
        return prev.filter((id) => id !== cand._id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, cand._id];
    });
  };

  const selectedCandidates = candidates.filter((c) =>
    selectedIds.includes(c._id)
  );
  const selectedJobIds = new Set(selectedCandidates.map((c) => c.jobId));
  const canCompare =
    selectedCandidates.length >= 2 &&
    selectedCandidates.length <= 3 &&
    selectedJobIds.size === 1;

  const handleCompareSelected = () => {
    if (!canCompare) return;
    const targetJobId = selectedCandidates[0].jobId;
    navigate(
      `/candidates/compare?jobId=${targetJobId}&ids=${selectedIds.join(',')}`
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Candidates"
        subtitle="Manage candidate pipelines, inspect AI evaluations, and compare top applicants."
        action={
          <div className="flex items-center gap-2.5">
            {selectedIds.length > 0 && (
              <Button
                variant={canCompare ? 'primary' : 'secondary'}
                size="sm"
                disabled={!canCompare}
                onClick={handleCompareSelected}
                title={
                  selectedJobIds.size > 1
                    ? 'Select candidates from the same job to compare'
                    : 'Compare 2–3 selected candidates'
                }
              >
                <GitCompare className="h-3.5 w-3.5" />
                <span>Compare Selected ({selectedIds.length})</span>
              </Button>
            )}
            <Link to="/candidates/compare">
              <Button variant="secondary" size="sm">
                <GitCompare className="h-3.5 w-3.5" />
                <span>Compare Workspace</span>
              </Button>
            </Link>
          </div>
        }
      />

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Input
            leftIcon={Search}
            placeholder="Search name or skills..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
              setSelectedIds([]);
            }}
            options={[
              { value: 'all', label: 'All Jobs' },
              ...jobs.map((j) => ({ value: j._id, label: j.title })),
            ]}
          />
          <Select
            value={recruiterStatus}
            onChange={(e) => {
              setRecruiterStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All Pipeline Statuses' },
              ...RECRUITER_PIPELINE_STATUSES,
            ]}
          />
          <Input
            type="number"
            min={0}
            max={100}
            placeholder="Min AI score (0–100)"
            value={minScore}
            onChange={(e) => {
              setMinScore(e.target.value);
              setPage(1);
            }}
          />
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'highest_score', label: 'Highest Match Score' },
              { value: 'lowest_score', label: 'Lowest Match Score' },
              { value: 'experience', label: 'Most Experience' },
              { value: 'newest', label: 'Newest Uploaded' },
            ]}
          />
        </div>
      </Card>

      {selectedIds.length >= 2 && selectedJobIds.size > 1 && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Selected candidates belong to different jobs. Select 2–3 candidates from the same job to compare them.
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
          {error}
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Loading candidates..." />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates found"
          description="Upload and screen resumes in Resume Screening to populate your candidate pipeline."
          action={
            <Link to="/screening">
              <Button size="sm">Go to Resume Screening</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-vettora-border bg-white shadow-card">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-vettora-border bg-slate-50/70">
                  <th className="px-3 py-3 w-10"></th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Candidate
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Job Applied For
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Experience
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Skills
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    AI Score
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Recommendation
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                    Recruiter Status
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vettora-border">
                {candidates.map((cand) => {
                  const score = cand.evaluation?.overallScore;
                  const matchCat = cand.evaluation?.matchCategory || 'Pending';
                  const isChecked = selectedIds.includes(cand._id);

                  return (
                    <tr key={cand._id} className="hover:bg-slate-50/60">
                      <td className="px-3 py-3.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={!isChecked && selectedIds.length >= 3}
                          onChange={() => toggleSelectForComparison(cand)}
                          aria-label={`Select ${cand.fullName || cand.resumeFileName}`}
                          className="h-4 w-4 rounded border-vettora-border text-vettora-violet focus:ring-vettora-violet/25"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/candidates/${cand._id}`}
                          className="font-semibold text-sm text-vettora-navy hover:text-vettora-violet"
                        >
                          {cand.fullName || 'Unidentified Candidate'}
                        </Link>
                        <p className="text-xs text-vettora-slate">
                          {cand.email || cand.resumeFileName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-vettora-navy">
                        {cand.jobTitle}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-vettora-slate">
                        {cand.totalExperience || 'Not specified'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {(cand.skills || []).slice(0, 3).map((s) => (
                            <Badge key={s} variant="neutral">
                              {s}
                            </Badge>
                          ))}
                          {(cand.skills || []).length > 3 && (
                            <span className="text-[11px] text-vettora-slate">
                              +{cand.skills.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm font-bold text-vettora-navy tabular-nums">
                        {typeof score === 'number' ? `${score}%` : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={MATCH_BADGE[matchCat] || 'neutral'} dot>
                          {matchCat}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 min-w-[155px]">
                        <select
                          value={cand.recruiterStatus}
                          onChange={(e) =>
                            handleStatusSelect(cand, e.target.value)
                          }
                          aria-label="Update recruiter status"
                          className="w-full h-8 rounded-lg border border-vettora-border bg-white px-2 text-xs text-vettora-navy focus:outline-none focus:ring-2 focus:ring-vettora-violet/20"
                        >
                          {RECRUITER_PIPELINE_STATUSES.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link to={`/candidates/${cand._id}`}>
                          <Button variant="secondary" size="sm">
                            <Eye className="h-3.5 w-3.5" />
                            <span>Profile</span>
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-vettora-slate">
              <span>
                Showing page {pagination.page} of {pagination.totalPages} (
                {pagination.total} candidates)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={Boolean(pendingStatusChange)}
        onClose={() => setPendingStatusChange(null)}
        title="Confirm candidate status change"
        description={`Update ${
          pendingStatusChange?.candidate?.fullName || 'this candidate'
        } to "${
          RECRUITER_STATUS_BADGE_MAP[pendingStatusChange?.nextStatus]?.label ||
          pendingStatusChange?.nextStatus
        }"?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPendingStatusChange(null)}
              disabled={isUpdatingStatus}
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                applyStatusUpdate(
                  pendingStatusChange.candidate._id,
                  pendingStatusChange.nextStatus
                )
              }
              isLoading={isUpdatingStatus}
            >
              Confirm Status
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          Recruiter pipeline decisions are stored separately from AI screening scores and remain under your control.
        </p>
      </Modal>
    </div>
  );
}
