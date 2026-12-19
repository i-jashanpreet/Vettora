import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { fetchCandidateScreeningDetails } from '../../services/screeningService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card, CardHeader } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';

const SCORE_DIMENSIONS = [
  { key: 'skillsScore', label: 'Technical Skills', weight: '35%' },
  { key: 'experienceScore', label: 'Relevant Experience', weight: '25%' },
  { key: 'projectScore', label: 'Project Relevance', weight: '20%' },
  { key: 'educationScore', label: 'Education & Qualifications', weight: '10%' },
  { key: 'requirementScore', label: 'Role-specific Requirements', weight: '10%' },
];

const CATEGORY_BADGE = {
  'Strong Match': 'success',
  'Potential Match': 'violet',
  'Needs Review': 'warning',
  Pending: 'neutral',
};

export function CandidateDetailsPage() {
  const { candidateId } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadDetails() {
      setIsLoading(true);
      setError('');
      try {
        const res = await fetchCandidateScreeningDetails(candidateId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load candidate evaluation.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadDetails();
    return () => {
      isMounted = false;
    };
  }, [candidateId]);

  if (isLoading) {
    return <LoadingState label="Loading candidate evaluation..." />;
  }

  if (error || !data) {
    return (
      <Card className="max-w-xl mx-auto text-center py-10">
        <p className="text-sm font-semibold text-vettora-navy">
          {error || 'Candidate not found.'}
        </p>
        <div className="mt-4">
          <Link to="/screening">
            <Button variant="secondary" size="sm">
              Back to Resume Screening
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const { candidate, job, evaluation } = data;
  const matchCategory = evaluation?.matchCategory || 'Pending';

  return (
    <div className="space-y-6">
      <PageHeader
        title={candidate.fullName || 'Unidentified Candidate'}
        subtitle={`Evaluated for ${job.title} · ${candidate.resumeFileName}`}
        breadcrumb={
          <Link
            to={`/screening?jobId=${job._id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Screening Results</span>
          </Link>
        }
        action={
          <div className="flex items-center gap-2.5">
            {typeof evaluation?.overallScore === 'number' && (
              <span className="text-lg font-bold text-vettora-navy tabular-nums">
                {evaluation.overallScore}% Match
              </span>
            )}
            <Badge variant={CATEGORY_BADGE[matchCategory] || 'neutral'} dot>
              {matchCategory}
            </Badge>
          </div>
        }
      />

      {/* A. Candidate Overview + B. Score Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="space-y-4">
          <CardHeader title="Candidate Overview" className="mb-0" />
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
              <div className="text-vettora-navy">
                {candidate.education?.length > 0 ? (
                  candidate.education.map((edu, i) => (
                    <p key={i}>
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
            <p className="text-[11px] font-semibold text-vettora-slate uppercase tracking-wider mb-2">
              Extracted Skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills?.length > 0 ? (
                candidate.skills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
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
            title="Weighted Score Breakdown"
            subtitle="Deterministic weighted evaluation across 5 job-relevant criteria"
          />

          {!evaluation || evaluation.evaluationStatus !== 'completed' ? (
            <div className="py-8 text-center text-xs text-vettora-slate">
              {evaluation?.errorMessage ||
                'This candidate has not completed AI evaluation yet.'}
            </div>
          ) : (
            <div className="space-y-4">
              {SCORE_DIMENSIONS.map((dim) => {
                const value = evaluation[dim.key] ?? 0;
                return (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-vettora-navy">
                        {dim.label}{' '}
                        <span className="text-vettora-slate font-normal">
                          ({dim.weight})
                        </span>
                      </span>
                      <span className="font-semibold text-vettora-navy tabular-nums">
                        {value}/100
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-vettora-violet rounded-full transition-all"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {evaluation.reasoning && (
                <div className="mt-5 pt-4 border-t border-vettora-border">
                  <p className="text-xs font-semibold text-vettora-navy mb-1.5">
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

      {/* C. Matching & D. Missing Skills */}
      {evaluation && evaluation.evaluationStatus === 'completed' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader
                title="Matching Skills & Evidence"
                subtitle="Skills supported by resume content"
              />
              {evaluation.matchingSkills?.length > 0 ? (
                <ul className="space-y-3">
                  {evaluation.matchingSkills.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-lg bg-slate-50 border border-vettora-border/80"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-vettora-navy">
                          {item.skill}
                        </span>
                        <Badge variant={item.verified ? 'success' : 'warning'}>
                          {item.verified ? 'Verified Evidence' : 'Unverified Mention'}
                        </Badge>
                      </div>
                      {item.evidence && (
                        <p className="mt-1.5 text-xs text-vettora-slate">
                          “{item.evidence}”
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-vettora-slate">No matching skills recorded.</p>
              )}
            </Card>

            <Card className="space-y-5">
              <div>
                <CardHeader
                  title="Missing or Unverified Skills"
                  subtitle="Requires recruiter verification during interview"
                  className="mb-2"
                />
                {evaluation.missingSkills?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {evaluation.missingSkills.map((skill) => (
                      <Badge key={skill} variant="warning">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-vettora-slate">
                    No missing required skills flagged.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-vettora-border">
                <h3 className="text-sm font-semibold text-vettora-navy mb-2">
                  Strengths
                </h3>
                <ul className="space-y-1.5">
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
              </div>

              <div className="pt-4 border-t border-vettora-border">
                <h3 className="text-sm font-semibold text-vettora-navy mb-2">
                  Potential Concerns
                </h3>
                {evaluation.concerns?.length > 0 ? (
                  <ul className="space-y-1.5">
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
              </div>
            </Card>
          </div>

          {/* E. Relevant Experience & F. Project Evidence */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader title="Relevant Experience" />
              {evaluation.relevantExperience?.length > 0 ? (
                <ul className="space-y-3">
                  {evaluation.relevantExperience.map((exp, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-lg border border-vettora-border bg-white"
                    >
                      <p className="text-xs font-semibold text-vettora-navy">
                        {[exp.role, exp.company].filter(Boolean).join(' · ') ||
                          'Experience'}
                      </p>
                      {exp.duration && (
                        <p className="text-[11px] text-vettora-slate mt-0.5">
                          {exp.duration}
                        </p>
                      )}
                      {exp.evidence && (
                        <p className="text-xs text-slate-700 mt-1.5">
                          {exp.evidence}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-vettora-slate">
                  No relevant experience entries extracted.
                </p>
              )}
            </Card>

            <Card>
              <CardHeader title="Project Evidence" />
              {evaluation.projectEvidence?.length > 0 ? (
                <ul className="space-y-3">
                  {evaluation.projectEvidence.map((proj, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-lg border border-vettora-border bg-white"
                    >
                      <p className="text-xs font-semibold text-vettora-navy">
                        {proj.project || 'Project'}
                      </p>
                      {proj.evidence && (
                        <p className="text-xs text-slate-700 mt-1.5">
                          {proj.evidence}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-vettora-slate">
                  No project evidence extracted.
                </p>
              )}
            </Card>
          </div>
        </>
      )}

      {/* Extracted Resume Text Excerpt */}
      <Card>
        <CardHeader
          title="Extracted Resume Text"
          subtitle="Direct text extracted from the uploaded document"
          action={<FileText className="h-4 w-4 text-vettora-slate" />}
        />
        <pre className="p-4 rounded-lg bg-slate-50 border border-vettora-border text-xs text-slate-700 whitespace-pre-wrap max-h-80 overflow-y-auto font-sans leading-relaxed">
          {candidate.resumeText || 'No extractable text available.'}
        </pre>
      </Card>
    </div>
  );
}
