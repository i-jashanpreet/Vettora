import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchJobById, updateJob } from '../../services/jobService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { JobForm } from '../../components/jobs/JobForm.jsx';

export function EditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadJob() {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchJobById(id);
        if (isMounted) setJob(data);
      } catch (err) {
        if (isMounted) setError(err.message || 'Unable to load job.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadJob();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    setError('');
    try {
      await updateJob(id, payload);
      navigate(`/jobs/${id}`);
    } catch (err) {
      setError(err.message || 'Failed to update job opening.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState label="Loading job details..." />;
  }

  if (!job) {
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

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={`Edit: ${job.title}`}
        subtitle="Update role requirements, compensation, or hiring status."
        breadcrumb={
          <Link
            to={`/jobs/${id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vettora-slate hover:text-vettora-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Job Details</span>
          </Link>
        }
      />

      <JobForm
        initialValues={job}
        submitLabel="Save Changes"
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/jobs/${id}`)}
        isSubmitting={isSubmitting}
        serverError={error}
      />
    </div>
  );
}
