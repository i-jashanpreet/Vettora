import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Download,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  fetchCandidateProfile,
  openOrDownloadCandidateResume,
  updateCandidateStatus,
} from '../../services/candidateService.js';
import { generateInterviewQuestions } from '../../services/aiService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card, CardHeader } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import {
  RECRUITER_PIPELINE_STATUSES,
  RECRUITER_STATUS_BADGE_MAP,
  STATUSES_REQUIRING_CONFIRMATION,
} from '../../constants/candidateOptions.js';

const SCORE_DIMENSIONS = [
  { key: 'skillsScore', label: 'Technical Skills', weight: '35%' },
  { key: 'experienceScore', label: 'Relevant Experience', weight: '25%' },
  { key: 'projectScore', label: 'Project Relevance', weight: '20%' },
  { key: 'educationScore', label: 'Education & Qualifications', weight: '10%' },
  { key: 'requirementScore', label: 'Role-specific Requirements', weight: '10%' },
];

export function CandidateProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [pendingStatus, setPendingStatus] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const res = await fetchCandidateProfile(id);
        if (!isMounted) return;
        setData(res);
        setQuestions(res.candidate?.interviewQuestions || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load candidate profile.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const applyStatus = async (nextStatus) => {
    setIsUpdatingStatus(true);
    try {
      await updateCandidateStatus(id, nextStatus);
      setData((prev) => ({
        ...prev,
        candidate: { ...prev.candidate, recruiterStatus: nextStatus },
      }));
      setPendingStatus(null);
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStatusChange = (e) => {
    const nextStatus = e.target.value;
    if (nextStatus === data?.candidate?.recruiterStatus) return;
    if (STATUSES_REQUIRING_CONFIRMATION.includes(nextStatus)) {
      setPendingStatus(nextStatus);
    } else {
      applyStatus(nextStatus);
    }
  };

  const handleGenerateQuestions = async () => {
    setIsGeneratingQuestions(true);
    setQuestionsError('');
    try {
      const res = await generateInterviewQuestions(id);
      setQuestions(res.questions || []);
    } catch (err) {
      setQuestionsError(err.message || 'Failed to generate interview questions.');
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleCopySingle = async (q, idx) => {
    const text = `[${q.category}] ${q.question}\nWhy it matters: ${q.whyItMatters}\nStrong answer: ${q.strongAnswer}`;
    await navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleCopyAll = async () => {
    const text = questions
      .map(
        (q, i) =>
          `${i + 1}. [${q.category}] ${q.question}\n   Why it matters: ${q.whyItMatters}\n   Strong answer: ${q.strongAnswer}`
      )
      .join('\n\n');
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  if (isLoading) {
    return <LoadingState label="Loading candidate profile..." />;
  }

  if (error || !data) {
    return (
      <Card className="max-w-xl mx-auto text-center py-10">
        <p className="text-sm font-semibold text-vettora-navy">
          {error || 'Candidate not found.'}
        </p>
        <div className="mt-4">
          <Link to="/candidates">
            <Button variant="secondary" size="sm">
              Back to Candidates
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const { candidate, job, evaluation } = data;
  const statusMeta =
    RECRUITER_STATUS_BADGE_MAP[candidate.recruiterStatus] ||
    RECRUITER_STATUS_BADGE_MAP.new;

  return (
    <div className="space-y-6">
      <PageHeader
        title={candidate.fullName || 'Unidentified Candidate'}
        subtitle={`Applied for ${job.title} (${job.department})`}
        breadcrumb={
          <Link
            to="/candidates"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Candidates</span>
          </Link>
        }
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={statusMeta.variant} dot>
              {statusMeta.label}
            </Badge>
            <div className="w-44">
              <Select
                value={candidate.recruiterStatus}
                onChange={handleStatusChange}
                options={RECRUITER_PIPELINE_STATUSES}
                aria-label="Recruiter pipeline status"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                openOrDownloadCandidateResume(
                  candidate._id,
                  candidate.resumeFileName,
                  false
                )
              }
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Resume</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                openOrDownloadCandidateResume(
                  candidate._id,
                  candidate.resumeFileName,
                  true
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Button>
          </div>
        }
      />

      {/* A. Personal Information + E. AI Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="space-y-4">
          <CardHeader title="Personal Information" className="mb-0" />
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-vettora-slate">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="text-vettora-navy">{candidate.email || 'Not provided'}</span>
            </div>
            <div className="flex items-center gap-2 text-vettora-slate">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span className="text-vettora-navy">{candidate.phone || 'Not provided'}</span>
            </div>
            <div className="flex items-center gap-2 text-vettora-slate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="text-vettora-navy">{candidate.location || 'Not provided'}</span>
            </div>
            <div className="flex items-center gap-2 text-vettora-slate">
              <Briefcase className="h-3.5 w-3.5 shrink-0" />
              <span className="text-vettora-navy">
                Experience: {candidate.totalExperience || 'Not specified'}
              </span>
            </div>
            <div className="flex items-start gap-2 text-vettora-slate">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <div className="text-vettora-navy space-y-1">
                {candidate.education?.length > 0 ? (
                  candidate.education.map((edu, idx) => (
                    <p key={idx}>
                      {[edu.degree, edu.institution, edu.year]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  ))
                ) : (
                  <span>Not specified</span>
                )}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-vettora-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-vettora-slate mb-2">
              Extracted Technical Skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills?.length > 0 ? (
                candidate.skills.map((s) => (
                  <Badge key={s} variant="neutral">
                    {s}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-vettora-slate">No skills extracted</span>
              )}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="AI Evaluation Breakdown"
            subtitle="Advisory match scoring across weighted job criteria"
            action={
              typeof evaluation?.overallScore === 'number' && (
                <span className="text-xl font-bold text-vettora-navy tabular-nums">
                  {evaluation.overallScore}%
                </span>
              )
            }
          />
          {!evaluation || evaluation.evaluationStatus !== 'completed' ? (
            <div className="py-8 text-center text-xs text-vettora-slate">
              {evaluation?.errorMessage ||
                'This candidate has not been evaluated by AI screening yet.'}
            </div>
          ) : (
            <div className="space-y-4">
              {SCORE_DIMENSIONS.map((dim) => {
                const val = evaluation[dim.key] ?? 0;
                return (
                  <div key={dim.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-vettora-navy">
                        {dim.label}{' '}
                        <span className="text-vettora-slate">({dim.weight})</span>
                      </span>
                      <span className="font-semibold tabular-nums">{val}/100</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-vettora-violet rounded-full"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {evaluation.reasoning && (
                <div className="pt-4 border-t border-vettora-border">
                  <p className="text-xs font-semibold text-vettora-navy mb-1">
                    AI Reasoning
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {evaluation.reasoning}
                  </p>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* C. Experience & D. Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Professional Experience" />
          {candidate.previousCompanies?.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {candidate.previousCompanies.map((comp) => (
                <Badge key={comp} variant="violet">
                  {comp}
                </Badge>
              ))}
            </div>
          )}
          {evaluation?.relevantExperience?.length > 0 ? (
            <ul className="space-y-3">
              {evaluation.relevantExperience.map((exp, i) => (
                <li
                  key={i}
                  className="p-3 rounded-lg border border-vettora-border bg-slate-50/50 text-xs"
                >
                  <p className="font-semibold text-vettora-navy">
                    {[exp.role, exp.company].filter(Boolean).join(' · ')}
                  </p>
                  {exp.duration && (
                    <p className="text-vettora-slate mt-0.5">{exp.duration}</p>
                  )}
                  {exp.evidence && (
                    <p className="text-slate-700 mt-1.5">{exp.evidence}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-vettora-slate">
              No structured experience breakdown available yet.
            </p>
          )}
        </Card>

        <Card>
          <CardHeader title="Projects" />
          {candidate.projects?.length > 0 ? (
            <ul className="space-y-3">
              {candidate.projects.map((proj, i) => (
                <li
                  key={i}
                  className="p-3 rounded-lg border border-vettora-border bg-slate-50/50 text-xs"
                >
                  <p className="font-semibold text-vettora-navy">
                    {proj.name || 'Project'}
                  </p>
                  {proj.description && (
                    <p className="text-slate-700 mt-1">{proj.description}</p>
                  )}
                  {proj.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.technologies.map((t) => (
                        <Badge key={t} variant="neutral">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-vettora-slate">No projects extracted.</p>
          )}
        </Card>
      </div>

      {/* F. AI Insights */}
      {evaluation && evaluation.evaluationStatus === 'completed' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader title="Strengths & Verified Evidence" />
            <ul className="space-y-2 mb-4">
              {(evaluation.strengths || []).map((s, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-slate-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-vettora-success shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
            {(evaluation.matchingSkills || []).length > 0 && (
              <div className="pt-3 border-t border-vettora-border space-y-2">
                {evaluation.matchingSkills.slice(0, 6).map((m, idx) => (
                  <div key={idx} className="text-xs">
                    <span className="font-semibold text-vettora-navy">
                      {m.skill}:
                    </span>{' '}
                    <span className="text-vettora-slate">
                      {m.evidence || 'Mentioned in resume'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Skills Requiring Verification & Concerns" />
            {evaluation.missingSkills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {evaluation.missingSkills.map((skill) => (
                  <Badge key={skill} variant="warning">
                    {skill}
                  </Badge>
                ))}
              </div>
            )}
            {evaluation.concerns?.length > 0 ? (
              <ul className="space-y-2">
                {evaluation.concerns.map((c, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-slate-700"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 text-vettora-warning shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-vettora-slate">No major concerns flagged.</p>
            )}
          </Card>
        </div>
      )}

      {/* AI Interview Assistant */}
      <Card>
        <CardHeader
          title="AI Interview Assistant"
          subtitle="Personalized interview questions tailored to this candidate's resume and the job"
          action={
            <div className="flex items-center gap-2">
              {questions.length > 0 && (
                <Button variant="secondary" size="sm" onClick={handleCopyAll}>
                  {copiedAll ? (
                    <Check className="h-3.5 w-3.5 text-vettora-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedAll ? 'Copied All' : 'Copy All'}</span>
                </Button>
              )}
              <Button
                size="sm"
                onClick={handleGenerateQuestions}
                isLoading={isGeneratingQuestions}
              >
                {questions.length > 0 ? (
                  <RefreshCw className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>
                  {questions.length > 0
                    ? 'Regenerate Questions'
                    : 'Generate Interview Questions'}
                </span>
              </Button>
            </div>
          }
        />

        {questionsError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
            {questionsError}
          </div>
        )}

        {questions.length === 0 ? (
          <div className="py-8 text-center text-xs text-vettora-slate">
            Click &ldquo;Generate Interview Questions&rdquo; to create 8–10 personalized questions across technical, project, problem-solving, experience, and role-specific dimensions.
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-vettora-border bg-slate-50/40 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-vettora-slate tabular-nums">
                      Q{idx + 1}
                    </span>
                    <Badge variant="violet">{q.category}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopySingle(q, idx)}
                    className="inline-flex items-center gap-1 text-xs text-vettora-slate hover:text-vettora-navy"
                  >
                    {copiedIndex === idx ? (
                      <Check className="h-3.5 w-3.5 text-vettora-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-sm font-semibold text-vettora-navy">
                  {q.question}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <p className="font-medium text-vettora-slate">
                      Why this question matters
                    </p>
                    <p className="text-slate-700 mt-0.5">{q.whyItMatters}</p>
                  </div>
                  <div>
                    <p className="font-medium text-vettora-slate">
                      What a strong answer demonstrates
                    </p>
                    <p className="text-slate-700 mt-0.5">{q.strongAnswer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(pendingStatus)}
        onClose={() => setPendingStatus(null)}
        title="Confirm pipeline status change"
        description={`Change candidate status to "${
          RECRUITER_STATUS_BADGE_MAP[pendingStatus]?.label || pendingStatus
        }"?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPendingStatus(null)}
              disabled={isUpdatingStatus}
            >
              Cancel
            </Button>
            <Button
              onClick={() => applyStatus(pendingStatus)}
              isLoading={isUpdatingStatus}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          This updates the candidate&apos;s pipeline stage in MongoDB.
        </p>
      </Modal>
    </div>
  );
}
