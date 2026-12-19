import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createJob } from '../../services/jobService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { JobForm } from '../../components/jobs/JobForm.jsx';

export function CreateJobPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreate = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      const job = await createJob(payload);
      navigate(`/jobs/${job._id}`);
    } catch (err) {
      setServerError(err.message || 'Failed to create job opening.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Create Job Opening"
        subtitle="Define the role, required skills, and hiring criteria."
        breadcrumb={
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Jobs</span>
          </Link>
        }
      />

      <JobForm
        submitLabel="Publish Job Opening"
        onSubmit={handleCreate}
        onCancel={() => navigate('/jobs')}
        isSubmitting={isSubmitting}
        serverError={serverError}
      />
    </div>
  );
}
