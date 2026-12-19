import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MapPin,
  Briefcase,
  Clock,
  DollarSign,
  Users,
  GraduationCap,
} from 'lucide-react';
import { deleteJob, fetchJobById } from '../../services/jobService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { JOB_STATUS_BADGE_MAP } from '../../constants/jobOptions.js';
import { formatDate } from '../../utils/formatters.js';

export function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadJob() {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchJobById(id);
        if (isMounted) setJob(data);
      } catch (err) {
        if (isMounted) setError(err.message || 'Unable to load job details.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadJob();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteJob(id);
      navigate('/jobs', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete job opening.');
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <LoadingState label="Loading job details..." />;
  }

  if (error || !job) {
    return (
      <Card className="max-w-xl mx-auto text-center py-10">
        <p className="text-sm font-semibold text-vettora-navy">
          {error || 'Job opening not found.'}
        </p>
        <div className="mt-4">
          <Link to="/jobs">
            <Button variant="secondary" size="sm">
              Back to Jobs
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const badge = JOB_STATUS_BADGE_MAP[job.status] || {
    label: job.status,
    variant: 'neutral',
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={job.title}
        subtitle={`${job.department} · Created ${formatDate(job.createdAt)}`}
        breadcrumb={
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Jobs</span>
          </Link>
        }
        action={
          <>
            <Badge variant={badge.variant} dot>
              {badge.label}
            </Badge>
            <Link to={`/jobs/${job._id}/edit`}>
              <Button variant="secondary" size="sm">
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
              className="text-vettora-error hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-vettora-lavender text-vettora-violet flex items-center justify-center shrink-0">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-vettora-slate">Location & Mode</p>
            <p className="text-xs font-semibold text-vettora-navy">
              {job.location} ({job.workMode})
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-100 text-vettora-navy flex items-center justify-center shrink-0">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-vettora-slate">Employment Type</p>
            <p className="text-xs font-semibold text-vettora-navy">
              {job.employmentType}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-100 text-vettora-navy flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-vettora-slate">Experience</p>
            <p className="text-xs font-semibold text-vettora-navy">
              {job.experience}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-emerald-50 text-vettora-success flex items-center justify-center shrink-0">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-vettora-slate">Openings & Applicants</p>
            <p className="text-xs font-semibold text-vettora-navy">
              {job.openings} {job.openings === 1 ? 'opening' : 'openings'} ·{' '}
              {job.applicationCount ?? 0} applied
            </p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-sm font-semibold text-vettora-navy mb-3">
              Job Description
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </Card>

          {job.responsibilities?.length > 0 && (
            <Card>
              <h2 className="text-sm font-semibold text-vettora-navy mb-3">
                Key Responsibilities
              </h2>
              <ul className="space-y-2">
                {job.responsibilities.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-vettora-violet mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-sm font-semibold text-vettora-navy mb-3">
              Compensation & Education
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <DollarSign className="h-4 w-4 text-vettora-slate shrink-0 mt-0.5" />
                <div>
                  <p className="text-vettora-slate">Salary Range</p>
                  <p className="font-medium text-vettora-navy mt-0.5">
                    {job.salaryRange || 'Not specified'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <GraduationCap className="h-4 w-4 text-vettora-slate shrink-0 mt-0.5" />
                <div>
                  <p className="text-vettora-slate">Education</p>
                  <p className="font-medium text-vettora-navy mt-0.5">
                    {job.education || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-vettora-navy mb-3">
              Required Skills
            </h2>
            {job.requiredSkills?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {job.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="violet">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-vettora-slate">No required skills listed.</p>
            )}

            <h3 className="text-sm font-semibold text-vettora-navy mt-5 mb-3">
              Preferred Skills
            </h3>
            {job.preferredSkills?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {job.preferredSkills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-vettora-slate">No preferred skills listed.</p>
            )}
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete job opening"
        description={`Are you sure you want to delete "${job.title}"?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
              Delete Job
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          This action permanently removes the job opening from your workspace.
        </p>
      </Modal>
    </div>
  );
}
