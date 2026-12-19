import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import {
  fetchDashboardActivity,
  fetchDashboardStats,
} from '../../services/dashboardService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { AnalyticsCharts } from '../../components/dashboard/AnalyticsCharts.jsx';
import { RecentActivityList } from '../../components/dashboard/RecentActivityList.jsx';
import { RecentJobsTable } from '../../components/dashboard/RecentJobsTable.jsx';
import { QuickActions } from '../../components/dashboard/QuickActions.jsx';
import { TopCandidatesCard } from '../../components/dashboard/TopCandidatesCard.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setIsLoading(true);
      setError('');
      try {
        const [statsData, activityData] = await Promise.all([
          fetchDashboardStats(),
          fetchDashboardActivity(8),
        ]);
        if (isMounted) {
          setStats(statsData);
          setActivities(activityData);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return <LoadingState label="Loading recruitment overview..." />;
  }

  const summary = stats?.summary || {
    activeJobs: 0,
    totalJobs: 0,
    totalCandidates: 0,
    screenedCandidates: 0,
    shortlistedCandidates: 0,
    underReviewCandidates: 0,
    pendingScreeningJobs: 0,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name ? user.name.split(' ')[0] : 'Recruiter'}`}
        subtitle="Here's a live overview of your hiring activity from MongoDB."
        action={
          <Link to="/jobs/new">
            <Button>
              <Plus className="h-4 w-4" />
              <span>Create New Job</span>
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Active Jobs"
          value={summary.activeJobs}
          subtext={`${summary.totalJobs} total`}
          icon={Briefcase}
          accent="violet"
        />
        <StatCard
          label="Uploaded Candidates"
          value={summary.totalCandidates}
          subtext="Across all jobs"
          icon={Users}
          accent="slate"
        />
        <StatCard
          label="Screened"
          value={summary.screenedCandidates}
          subtext="AI evaluated"
          icon={FileCheck2}
          accent="violet"
        />
        <StatCard
          label="Shortlisted"
          value={summary.shortlistedCandidates}
          subtext="Recruiter shortlisted"
          icon={CheckCircle2}
          accent="success"
        />
        <StatCard
          label="Under Review"
          value={summary.underReviewCandidates}
          subtext="New & in review"
          icon={Clock}
          accent="warning"
        />
        <StatCard
          label="Pending Screening"
          value={summary.pendingScreeningJobs}
          subtext="Jobs awaiting AI run"
          icon={Sparkles}
          accent="slate"
        />
      </div>

      <QuickActions />

      <AnalyticsCharts
        pipeline={stats?.pipeline || []}
        departments={stats?.departments || []}
        jobStatusBreakdown={stats?.jobStatusBreakdown || []}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RecentJobsTable jobs={stats?.recentJobs || []} />
        </div>
        <div className="space-y-5">
          <TopCandidatesCard candidates={stats?.topCandidates || []} />
          <RecentActivityList activities={activities} />
        </div>
      </div>
    </div>
  );
}
