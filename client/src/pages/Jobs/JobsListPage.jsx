import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Briefcase, Eye, Pencil, Trash2 } from 'lucide-react';
import { deleteJob, fetchJobs } from '../../services/jobService.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { JobFilters } from '../../components/jobs/JobFilters.jsx';
import { JOB_STATUS_BADGE_MAP } from '../../constants/jobOptions.js';
import { formatDate } from '../../utils/formatters.js';

export function JobsListPage() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchJobs({
        search: debouncedSearch,
        department,
        status,
        sortBy,
      });
      setJobs(data.jobs || []);
      setDepartments(data.departments || []);
    } catch (err) {
      setError(err.message || 'Failed to load job openings.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, department, status, sortBy]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setIsDeleting(true);
    try {
      await deleteJob(jobToDelete._id);
      setJobToDelete(null);
      await loadJobs();
    } catch (err) {
      setError(err.message || 'Failed to delete job.');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (job) => (
        <div>
          <p className="font-semibold text-vettora-navy">{job.title}</p>
          <p className="text-xs text-vettora-slate">
            {job.employmentType} · {job.workMode} · {job.location}
          </p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (job) => (
        <span className="text-sm text-vettora-slate">{job.department}</span>
      ),
    },
    {
      key: 'openings',
      header: 'Openings',
      render: (job) => (
        <span className="text-sm tabular-nums">{job.openings}</span>
      ),
    },
    {
      key: 'applicationCount',
      header: 'Applications',
      render: (job) => (
        <span className="text-sm font-medium tabular-nums">
          {job.applicationCount ?? 0}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (job) => {
        const badge = JOB_STATUS_BADGE_MAP[job.status] || {
          label: job.status,
          variant: 'neutral',
        };
        return (
          <Badge variant={badge.variant} dot>
            {badge.label}
          </Badge>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (job) => (
        <span className="text-xs text-vettora-slate">
          {formatDate(job.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (job) => (
        <div
          className="inline-flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/jobs/${job._id}`)}
            title="View details"
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/jobs/${job._id}/edit`)}
            title="Edit job"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setJobToDelete(job)}
            title="Delete job"
            className="hover:text-vettora-error hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Job Openings"
        subtitle="Create, organize, and track your active hiring requisitions."
        action={
          <Link to="/jobs/new">
            <Button>
              <Plus className="h-4 w-4" />
              <span>Create Job</span>
            </Button>
          </Link>
        }
      />

      <JobFilters
        search={search}
        onSearchChange={setSearch}
        department={department}
        onDepartmentChange={setDepartment}
        departments={departments}
        status={status}
        onStatusChange={setStatus}
        sortBy={sortBy}
        onSortByChange={setSortBy}
      />

      {error && (
        <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
          {error}
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Loading job openings..." />
      ) : (
        <Table
          columns={columns}
          data={jobs}
          onRowClick={(job) => navigate(`/jobs/${job._id}`)}
          emptyState={
            <EmptyState
              icon={Briefcase}
              title={
                search || department !== 'all' || status !== 'all'
                  ? 'No matching jobs found'
                  : 'No job openings yet'
              }
              description={
                search || department !== 'all' || status !== 'all'
                  ? 'Try adjusting your search query or filters.'
                  : 'Create your first job opening to define role requirements and start hiring.'
              }
              action={
                <Link to="/jobs/new">
                  <Button size="sm">
                    <Plus className="h-4 w-4" />
                    <span>Create New Job</span>
                  </Button>
                </Link>
              }
            />
          }
        />
      )}

      <Modal
        isOpen={Boolean(jobToDelete)}
        onClose={() => setJobToDelete(null)}
        title="Delete job opening"
        description={`Are you sure you want to delete "${jobToDelete?.title}"? This action cannot be undone.`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setJobToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Delete Job
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          Deleting this requisition removes it from your active jobs list and dashboard metrics.
        </p>
      </Modal>
    </div>
  );
}
