import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sparkles, Briefcase, Plus, CheckCircle2, AlertTriangle } from 'lucide-react';
import { fetchJobs } from '../../services/jobService.js';
import {
  deleteResume,
  fetchResumesByJob,
  uploadResumes,
} from '../../services/resumeService.js';
import {
  fetchScreeningResults,
  recalculateJobScreening,
  startJobScreening,
} from '../../services/screeningService.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { LoadingState } from '../../components/ui/LoadingState.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { ResumeDropzone } from '../../components/screening/ResumeDropzone.jsx';
import { UploadedResumesList } from '../../components/screening/UploadedResumesList.jsx';
import { ScreeningResultsSection } from '../../components/screening/ScreeningResultsSection.jsx';
import { cn } from '../../utils/cn.js';

export function ScreeningPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [candidates, setCandidates] = useState([]);
  const [resultsData, setResultsData] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');

  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isLoadingJobData, setIsLoadingJobData] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isScreening, setIsScreening] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);

  const [banner, setBanner] = useState(null);
  const [error, setError] = useState('');
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Results filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [minScore, setMinScore] = useState('');
  const [sortBy, setSortBy] = useState('highest_score');
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    let isMounted = true;
    async function loadJobsList() {
      setIsLoadingJobs(true);
      try {
        const data = await fetchJobs({ sortBy: 'newest', limit: 100 });
        if (!isMounted) return;
        const jobList = data.jobs || [];
        setJobs(jobList);
        if (!selectedJobId && jobList.length > 0) {
          setSelectedJobId(jobList[0]._id);
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load jobs.');
      } finally {
        if (isMounted) setIsLoadingJobs(false);
      }
    }
    loadJobsList();
    return () => {
      isMounted = false;
    };
  }, []);

  const selectedJob = useMemo(
    () => jobs.find((j) => j._id === selectedJobId) || null,
    [jobs, selectedJobId]
  );

  const loadJobScreeningData = useCallback(async () => {
    if (!selectedJobId) return;
    setIsLoadingJobData(true);
    setError('');
    try {
      const [resumesRes, resultsRes] = await Promise.all([
        fetchResumesByJob(selectedJobId),
        fetchScreeningResults(selectedJobId, {
          search: debouncedSearch,
          category,
          minScore,
          sortBy,
        }),
      ]);
      setCandidates(resumesRes.candidates || []);
      setResultsData(resultsRes);
    } catch (err) {
      setError(err.message || 'Failed to load screening data.');
    } finally {
      setIsLoadingJobData(false);
    }
  }, [selectedJobId, debouncedSearch, category, minScore, sortBy]);

  useEffect(() => {
    if (selectedJobId) {
      setSearchParams({ jobId: selectedJobId }, { replace: true });
      loadJobScreeningData();
    }
  }, [selectedJobId, loadJobScreeningData, setSearchParams]);

  const handleUpload = async (files) => {
    if (!selectedJobId) return false;
    setIsUploading(true);
    setUploadProgress(0);
    setError('');
    setBanner(null);

    try {
      const res = await uploadResumes(selectedJobId, files, setUploadProgress);
      const uploadedCount = res.results.filter((r) => r.status === 'uploaded').length;
      const duplicateCount = res.results.filter((r) => r.status === 'duplicate').length;
      const failedCount = res.results.filter(
        (r) => r.status === 'rejected' || r.status === 'failed' || r.status === 'ocr_required'
      ).length;

      setBanner({
        type: failedCount > 0 ? 'warning' : 'success',
        message: `Processed ${res.results.length} file(s): ${uploadedCount} parsed, ${duplicateCount} duplicate(s), ${failedCount} requiring attention.`,
      });

      await loadJobScreeningData();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to upload resumes.');
      return false;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const screenableCount = useMemo(
    () =>
      candidates.filter(
        (c) =>
          c.parsingStatus === 'parsed' &&
          ['pending', 'failed', 'manual_review'].includes(c.screeningStatus)
      ).length,
    [candidates]
  );

  const handleStartScreening = async (candidateIds = undefined) => {
    if (!selectedJobId) return;
    setIsScreening(true);
    setError('');
    setBanner(null);
    try {
      const res = await startJobScreening(selectedJobId, candidateIds);
      setBanner({
        type: res.failed > 0 || res.manualReview > 0 ? 'warning' : 'success',
        message: `Screening complete: ${res.succeeded} evaluated, ${res.manualReview} manual review, ${res.failed} failed.`,
      });
      await loadJobScreeningData();
      setActiveTab('results');
    } catch (err) {
      setError(err.message || 'AI screening failed.');
    } finally {
      setIsScreening(false);
    }
  };

  const handleRecalculate = async () => {
    if (!selectedJobId) return;
    setIsRecalculating(true);
    setError('');
    setBanner(null);
    try {
      const res = await recalculateJobScreening(selectedJobId);
      setBanner({
        type: res.failed > 0 ? 'warning' : 'success',
        message: `Recalculated ${res.succeeded}/${res.processed} candidate evaluations.`,
      });
      await loadJobScreeningData();
    } catch (err) {
      setError(err.message || 'Failed to recalculate screening.');
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!candidateToDelete) return;
    setIsDeleting(true);
    try {
      await deleteResume(candidateToDelete._id);
      setCandidateToDelete(null);
      await loadJobScreeningData();
    } catch (err) {
      setError(err.message || 'Failed to delete resume.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoadingJobs) {
    return <LoadingState label="Loading job requisitions..." />;
  }

  if (jobs.length === 0) {
    return (
      <div>
        <PageHeader
          title="Resume Screening"
          subtitle="Discover the strongest candidates using intelligent resume analysis."
        />
        <EmptyState
          icon={Briefcase}
          title="Create a job opening first"
          description="Select or create a job requisition before uploading resumes for AI screening."
          action={
            <Link to="/jobs/new">
              <Button>
                <Plus className="h-4 w-4" />
                <span>Create Job Opening</span>
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume Screening"
        subtitle="Discover the strongest candidates using intelligent resume analysis."
        action={
          <Button
            onClick={() => handleStartScreening()}
            isLoading={isScreening}
            disabled={!selectedJobId || screenableCount === 0 || isUploading}
          >
            <Sparkles className="h-4 w-4" />
            <span>
              Start AI Screening{screenableCount > 0 ? ` (${screenableCount})` : ''}
            </span>
          </Button>
        }
      />

      {/* Job Selection */}
      <Card>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <Select
            label="Target Job Opening"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            options={jobs.map((j) => ({
              value: j._id,
              label: `${j.title} — ${j.department}`,
            }))}
          />

          {selectedJob && (
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <p className="text-[11px] font-medium text-vettora-slate">
                  Department & Mode
                </p>
                <p className="text-xs font-semibold text-vettora-navy mt-1">
                  {selectedJob.department} · {selectedJob.workMode}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-vettora-slate">
                  Experience Requirement
                </p>
                <p className="text-xs font-semibold text-vettora-navy mt-1">
                  {selectedJob.experience}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-vettora-slate">
                  Required Skills
                </p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(selectedJob.requiredSkills || []).slice(0, 4).map((skill) => (
                    <Badge key={skill} variant="violet">
                      {skill}
                    </Badge>
                  ))}
                  {(selectedJob.requiredSkills || []).length === 0 && (
                    <span className="text-xs text-vettora-slate">Not specified</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {banner && (
        <div
          className={cn(
            'p-3.5 rounded-lg border text-xs flex items-center gap-2',
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-vettora-success'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          )}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{banner.message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-vettora-border">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={cn(
            'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'upload'
              ? 'border-vettora-violet text-vettora-violet'
              : 'border-transparent text-vettora-slate hover:text-vettora-navy'
          )}
        >
          Upload & Resumes ({candidates.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('results')}
          className={cn(
            'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'results'
              ? 'border-vettora-violet text-vettora-violet'
              : 'border-transparent text-vettora-slate hover:text-vettora-navy'
          )}
        >
          Screening Results ({resultsData?.stats?.evaluated ?? 0} evaluated)
        </button>
      </div>

      {isLoadingJobData && !resultsData ? (
        <LoadingState label="Loading screening workspace..." />
      ) : activeTab === 'upload' ? (
        <div className="space-y-5">
          <ResumeDropzone
            disabled={!selectedJobId || isScreening}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            onUpload={handleUpload}
          />
          <UploadedResumesList
            candidates={candidates}
            isScreening={isScreening}
            onDelete={(cand) => setCandidateToDelete(cand)}
            onRetryCandidate={(candId) => handleStartScreening([candId])}
          />
        </div>
      ) : (
        <ScreeningResultsSection
          stats={resultsData?.stats}
          results={resultsData?.results || []}
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          minScore={minScore}
          onMinScoreChange={setMinScore}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onRecalculate={handleRecalculate}
          isRecalculating={isRecalculating}
        />
      )}

      <Modal
        isOpen={Boolean(candidateToDelete)}
        onClose={() => setCandidateToDelete(null)}
        title="Delete candidate resume"
        description={`Remove "${candidateToDelete?.resumeFileName}" from this job?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setCandidateToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Delete Resume
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          This permanently deletes the uploaded file, extracted profile, and any AI evaluation for this job.
        </p>
      </Modal>
    </div>
  );
}
