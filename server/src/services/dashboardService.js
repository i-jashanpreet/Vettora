import Job from '../models/Job.js';
import Candidate from '../models/Candidate.js';
import Evaluation from '../models/Evaluation.js';
import Activity from '../models/Activity.js';

export async function getDashboardStats(userId) {
  const [
    totalJobs,
    activeJobs,
    draftJobs,
    pausedJobs,
    closedJobs,
    recentJobs,
    totalCandidates,
    screenedCandidates,
    shortlistedCandidates,
    underReviewCandidates,
    pendingScreeningCandidates,
    pipelineBreakdown,
    jobsByDepartment,
    topEvaluations,
  ] = await Promise.all([
    Job.countDocuments({ createdBy: userId }),
    Job.countDocuments({ createdBy: userId, status: 'active' }),
    Job.countDocuments({ createdBy: userId, status: 'draft' }),
    Job.countDocuments({ createdBy: userId, status: 'paused' }),
    Job.countDocuments({ createdBy: userId, status: 'closed' }),
    Job.find({ createdBy: userId }).sort({ createdAt: -1 }).limit(5),
    Candidate.countDocuments({ uploadedBy: userId }),
    Candidate.countDocuments({ uploadedBy: userId, screeningStatus: 'completed' }),
    Candidate.countDocuments({ uploadedBy: userId, recruiterStatus: 'shortlisted' }),
    Candidate.countDocuments({
      uploadedBy: userId,
      recruiterStatus: { $in: ['new', 'under_review', 'pending_review'] },
    }),
    Candidate.distinct('jobId', {
      uploadedBy: userId,
      parsingStatus: 'parsed',
      screeningStatus: { $in: ['pending', 'failed', 'manual_review'] },
    }),
    Candidate.aggregate([
      { $match: { uploadedBy: userId } },
      { $group: { _id: '$recruiterStatus', count: { $sum: 1 } } },
    ]),
    Job.aggregate([
      { $match: { createdBy: userId } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    Evaluation.find({
      evaluatedBy: userId,
      evaluationStatus: 'completed',
      overallScore: { $ne: null },
    })
      .sort({ overallScore: -1 })
      .limit(5)
      .populate('candidateId', 'fullName email resumeFileName recruiterStatus')
      .populate('jobId', 'title department'),
  ]);

  const stageCounts = pipelineBreakdown.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  const newCount = (stageCounts.new || 0) + (stageCounts.pending_review || 0);

  const topCandidates = topEvaluations
    .filter((ev) => ev.candidateId && ev.jobId)
    .map((ev) => ({
      candidateId: ev.candidateId._id,
      fullName:
        ev.candidateId.fullName || ev.candidateId.resumeFileName || 'Candidate',
      email: ev.candidateId.email,
      recruiterStatus: ev.candidateId.recruiterStatus,
      jobId: ev.jobId._id,
      jobTitle: ev.jobId.title,
      overallScore: ev.overallScore,
      matchCategory: ev.matchCategory,
    }));

  return {
    summary: {
      activeJobs,
      totalJobs,
      totalCandidates,
      screenedCandidates,
      shortlistedCandidates,
      underReviewCandidates,
      pendingScreeningJobs: pendingScreeningCandidates.length,
    },
    jobStatusBreakdown: [
      { name: 'Active', value: activeJobs },
      { name: 'Draft', value: draftJobs },
      { name: 'Paused', value: pausedJobs },
      { name: 'Closed', value: closedJobs },
    ],
    pipeline: [
      { stage: 'New', count: newCount },
      { stage: 'Under Review', count: stageCounts.under_review || 0 },
      { stage: 'Shortlisted', count: stageCounts.shortlisted || 0 },
      { stage: 'Interview', count: stageCounts.interview || 0 },
      { stage: 'Hired', count: stageCounts.hired || 0 },
    ],
    departments: jobsByDepartment.map((item) => ({
      department: item._id,
      jobs: item.count,
    })),
    recentJobs,
    topCandidates,
    capabilities: {
      candidateScreeningEnabled: true,
      aiJobGeneratorEnabled: true,
    },
  };
}

export async function getDashboardActivity(userId, limit = 10) {
  const activities = await Activity.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit);

  return activities;
}
