import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card.jsx';
import { Table } from '../ui/Table.jsx';
import { Badge } from '../ui/Badge.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { Button } from '../ui/Button.jsx';
import { JOB_STATUS_BADGE_MAP } from '../../constants/jobOptions.js';
import { formatDate } from '../../utils/formatters.js';

export function RecentJobsTable({ jobs = [] }) {
  const navigate = useNavigate();

  const columns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (job) => (
        <div>
          <p className="font-medium text-vettora-navy">{job.title}</p>
          <p className="text-xs text-vettora-slate">{job.location}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (job) => (
        <span className="text-vettora-slate">{job.department}</span>
      ),
    },
    {
      key: 'applicationCount',
      header: 'Applications',
      render: (job) => (
        <span className="font-medium tabular-nums">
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
  ];

  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <CardHeader
          title="Recent Jobs"
          subtitle="Your latest open and draft requisitions"
          className="mb-0"
          action={
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-xs font-medium text-vettora-violet hover:text-vettora-violet-hover"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
      </div>

      {jobs.length === 0 ? (
        <div className="p-5 pt-2">
          <EmptyState
            icon={Briefcase}
            title="No job openings yet"
            description="Create your first job opening to start organizing requirements and preparing candidate pipelines."
            action={
              <Link to="/jobs/new">
                <Button size="sm">Create New Job</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="[&>div]:border-0 [&>div]:rounded-none [&>div]:shadow-none">
          <Table
            columns={columns}
            data={jobs}
            onRowClick={(job) => navigate(`/jobs/${job._id}`)}
          />
        </div>
      )}
    </Card>
  );
}
