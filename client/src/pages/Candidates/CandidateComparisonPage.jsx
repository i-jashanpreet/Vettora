import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, GitCompare, X, Plus } from 'lucide-react';
import { fetchJobs } from '../../services/jobService.js';
import {
  compareCandidates,
  fetchCandidatesByJob,
  updateCandidateStatus,
} from '../../services/candidateService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { RECRUITER_PIPELINE_STATUSES } from '../../constants/candidateOptions.js';

export function CandidateComparisonPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';
  const initialIds = (searchParams.get('ids') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState(initialJobId);
  const [jobCandidates, setJobCandidates] = useState([]);
  const [selectedIds, setSelectedIds] = useState(initialIds);
  const [comparison, setComparison] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadJobs() {
      setIsLoading(true);
      try {
        const res = await fetchJobs({ limit: 100 });
        if (!isMounted) return;
        const list = res.jobs || [];
        setJobs(list);
        if (!jobId && list.length > 0) {
          setJobId(list[0]._id);
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load jobs.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadJobs();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!jobId) return;
    let isMounted = true;
    async function loadJobCandidates() {
      try {
        const res = await fetchCandidatesByJob(jobId);
        if (!isMounted) return;
        const list = res.candidates || [];
        setJobCandidates(list);
        setSelectedIds((prev) => {
          const validPrev = prev.filter((id) =>
            list.some((c) => c._id === id)
          );
          if (validPrev.length >= 2) return validPrev;
          return list.slice(0, 3).map((c) => c._id);
        });
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load candidates for job.');
      }
    }
    loadJobCandidates();
    return () => {
      isMounted = false;
    };
  }, [jobId]);

  const runComparison = useCallback(async () => {
    if (!jobId || selectedIds.length < 2) {
      setComparison(null);
      return;
    }
    setIsComparing(true);
    setError('');
    try {
      const res = await compareCandidates(jobId, selectedIds);
      setComparison(res);
      setSearchParams(
        { jobId, ids: selectedIds.join(',') },
        { replace: true }
      );
    } catch (err) {
      setError(err.message || 'Failed to compare candidates.');
    } finally {
      setIsComparing(false);
    }
  }, [jobId, selectedIds, setSearchParams]);

  useEffect(() => {
    runComparison();
  }, [runComparison]);

  const handleRemoveCandidate = (idToRemove) => {
    setSelectedIds((prev) => prev.filter((id) => id !== idToRemove));
  };

  const handleAddCandidate = (idToAdd) => {
    if (!idToAdd || selectedIds.includes(idToAdd) || selectedIds.length >= 3) {
      return;
    }
    setSelectedIds((prev) => [...prev, idToAdd]);
  };

  const handleStatusChange = async (candidateId, nextStatus) => {
    try {
      await updateCandidateStatus(candidateId, nextStatus);
      setComparison((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          candidates: prev.candidates.map((item) =>
            item.candidate._id === candidateId
              ? {
                  ...item,
                  candidate: { ...item.candidate, recruiterStatus: nextStatus },
                }
              : item
          ),
        };
      });
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  if (isLoading) {
    return <LoadingState label="Loading comparison workspace..." />;
  }

  const availableToAdd = jobCandidates.filter(
    (c) => !selectedIds.includes(c._id)
  );

  const items = comparison?.candidates || [];
  const scores = items
    .map((i) => i.evaluation?.overallScore)
    .filter((s) => typeof s === 'number');
  const highestScore = scores.length > 0 ? Math.max(...scores) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Comparison"
        subtitle="Compare up to 3 candidates from the same job side by side using stored evaluations."
        breadcrumb={
          <Link
            to="/candidates"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Candidates</span>
          </Link>
        }
      />

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <Select
            label="Job Opening"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setSelectedIds([]);
            }}
            options={jobs.map((j) => ({
              value: j._id,
              label: `${j.title} — ${j.department}`,
            }))}
          />

          <div className="flex items-end gap-2">
            <Select
              label="Add Candidate to Compare (max 3)"
              value=""
              disabled={selectedIds.length >= 3 || availableToAdd.length === 0}
              onChange={(e) => handleAddCandidate(e.target.value)}
              containerClassName="flex-1"
            >
              <option value="">
                {selectedIds.length >= 3
                  ? 'Maximum 3 candidates selected'
                  : availableToAdd.length === 0
                  ? 'No other candidates in this job'
                  : 'Select a candidate to add...'}
              </option>
              {availableToAdd.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.fullName || c.resumeFileName}
                  {typeof c.evaluation?.overallScore === 'number'
                    ? ` (${c.evaluation.overallScore}%)`
                    : ''}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
          {error}
        </div>
      )}

      {selectedIds.length < 2 ? (
        <EmptyState
          icon={GitCompare}
          title="Select at least 2 candidates to compare"
          description="Choose a job opening with at least two uploaded candidates to view a side-by-side comparison."
          action={
            <Link to="/screening">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                <span>Upload Resumes</span>
              </Button>
            </Link>
          }
        />
      ) : isComparing && !comparison ? (
        <LoadingState label="Building side-by-side comparison..." />
      ) : (
        comparison && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-vettora-lavender/60 border border-indigo-200/70 text-xs text-vettora-navy flex items-center justify-between gap-4">
              <span>{comparison.summary?.note}</span>
              {comparison.summary?.scoreSpread !== null && (
                <Badge variant="violet">
                  Score Spread: {comparison.summary.scoreSpread} pts
                </Badge>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-vettora-border bg-white shadow-card">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-vettora-border bg-slate-50/70">
                    <th className="px-4 py-3.5 text-xs font-semibold text-vettora-slate w-48">
                      Comparison Dimension
                    </th>
                    {items.map(({ candidate }) => (
                      <th key={candidate._id} className="px-4 py-3.5 min-w-[230px]">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/candidates/${candidate._id}`}
                              className="text-sm font-bold text-vettora-navy hover:text-vettora-violet"
                            >
                              {candidate.fullName || 'Unidentified'}
                            </Link>
                            <p className="text-[11px] font-normal text-vettora-slate">
                              {candidate.email || candidate.resumeFileName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCandidate(candidate._id)}
                            className="p-1 rounded text-vettora-slate hover:text-vettora-error hover:bg-red-50"
                            title="Remove from comparison"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-vettora-border text-xs">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Overall Match Score
                    </td>
                    {items.map(({ candidate, evaluation }) => {
                      const s = evaluation?.overallScore;
                      const isTop =
                        typeof s === 'number' &&
                        highestScore !== null &&
                        s === highestScore;
                      return (
                        <td key={candidate._id} className="px-4 py-3">
                          {typeof s === 'number' ? (
                            <div className="flex items-center gap-2">
                              <span className="text-base font-bold text-vettora-navy tabular-nums">
                                {s}%
                              </span>
                              {isTop && (
                                <Badge variant="violet">Highest in set</Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-vettora-slate">Not screened</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Technical Skill Match
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 tabular-nums">
                        {typeof evaluation?.skillsScore === 'number'
                          ? `${evaluation.skillsScore}/100`
                          : '—'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Relevant Experience
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3">
                        <p className="font-medium text-vettora-navy">
                          {candidate.totalExperience || 'Not specified'}
                        </p>
                        {typeof evaluation?.experienceScore === 'number' && (
                          <p className="text-vettora-slate mt-0.5 tabular-nums">
                            Score: {evaluation.experienceScore}/100
                          </p>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Project Relevance
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 tabular-nums">
                        {typeof evaluation?.projectScore === 'number'
                          ? `${evaluation.projectScore}/100`
                          : '—'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Education
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3">
                        {candidate.education?.[0]
                          ? [
                              candidate.education[0].degree,
                              candidate.education[0].institution,
                            ]
                              .filter(Boolean)
                              .join(' · ')
                          : 'Not specified'}
                        {typeof evaluation?.educationScore === 'number' && (
                          <p className="text-vettora-slate mt-0.5 tabular-nums">
                            Score: {evaluation.educationScore}/100
                          </p>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Required Skill Coverage
                    </td>
                    {items.map(({ candidate, requiredSkillCoverage }) => (
                      <td key={candidate._id} className="px-4 py-3 tabular-nums font-medium">
                        {requiredSkillCoverage !== null
                          ? `${requiredSkillCoverage}%`
                          : 'No required skills set'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy align-top">
                      Matching Skills
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 align-top">
                        <div className="flex flex-wrap gap-1">
                          {(evaluation?.matchingSkills || []).length > 0 ? (
                            evaluation.matchingSkills.map((m) => (
                              <Badge key={m.skill} variant="success">
                                {m.skill}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-vettora-slate">—</span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy align-top">
                      Missing / Unverified Skills
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 align-top">
                        <div className="flex flex-wrap gap-1">
                          {(evaluation?.missingSkills || []).length > 0 ? (
                            evaluation.missingSkills.map((s) => (
                              <Badge key={s} variant="warning">
                                {s}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-vettora-slate">None</span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy align-top">
                      Strengths
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 align-top">
                        <ul className="list-disc pl-4 space-y-1 text-slate-700">
                          {(evaluation?.strengths || []).map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy align-top">
                      Potential Concerns
                    </td>
                    {items.map(({ candidate, evaluation }) => (
                      <td key={candidate._id} className="px-4 py-3 align-top">
                        {(evaluation?.concerns || []).length > 0 ? (
                          <ul className="list-disc pl-4 space-y-1 text-slate-700">
                            {evaluation.concerns.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-vettora-slate">None flagged</span>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="px-4 py-3 font-semibold text-vettora-navy">
                      Recruiter Decision
                    </td>
                    {items.map(({ candidate }) => (
                      <td key={candidate._id} className="px-4 py-3">
                        <select
                          value={candidate.recruiterStatus}
                          onChange={(e) =>
                            handleStatusChange(candidate._id, e.target.value)
                          }
                          className="w-full h-8 rounded-lg border border-vettora-border bg-white px-2 text-xs text-vettora-navy"
                        >
                          {RECRUITER_PIPELINE_STATUSES.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}
