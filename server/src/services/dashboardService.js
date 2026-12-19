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
    shortlistedCandidates,
    pendingReviews,
    pipelineBreakdown,
  ] = await Promise.all([
    Job.countDocuments({ createdBy: userId }),
    Job.countDocuments({ createdBy: userId, status: 'active' }),
    Job.countDocuments({ createdBy: userId, status: 'draft' }),
    Job.countDocuments({ createdBy: userId, status: 'paused' }),
    Job.countDocuments({ createdBy: userId, status: 'closed' }),
    Job.find({ createdBy: userId }).sort({ createdAt: -1 }).limit(5),
    Candidate.countDocuments({ uploadedBy: userId }),
    Candidate.countDocuments({ uploadedBy: userId, stage: 'shortlisted' }),
    Evaluation.countDocuments({ evaluatedBy: userId, recommendation: 'pending' }),
    Candidate.aggregate([
      { $match: { uploadedBy: userId } },
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ]),
  ]);

  const stageCounts = pipelineBreakdown.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  // Department distribution derived from real jobs
  const jobsByDepartment = await Job.aggregate([
    { $match: { createdBy: userId } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  return {
    summary: {
      activeJobs,
      totalJobs,
      totalCandidates,
      shortlistedCandidates,
      pendingReviews,
    },
    jobStatusBreakdown: [
      { name: 'Active', value: activeJobs },
      { name: 'Draft', value: draftJobs },
      { name: 'Paused', value: pausedJobs },
      { name: 'Closed', value: closedJobs },
    ],
    pipeline: [
      { stage: 'Applied', count: stageCounts.applied || 0 },
      { stage: 'Screened', count: stageCounts.screened || 0 },
      { stage: 'Shortlisted', count: stageCounts.shortlisted || 0 },
      { stage: 'Interview', count: stageCounts.interview || 0 },
      { stage: 'Hired', count: stageCounts.hired || 0 },
    ],
    departments: jobsByDepartment.map((item) => ({
      department: item._id,
      jobs: item.count,
    })),
    recentJobs,
    capabilities: {
      candidateScreeningEnabled: false,
      aiJobGeneratorEnabled: false,
    },
  };
}

export async function getDashboardActivity(userId, limit = 10) {
  const activities = await Activity.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit);

  return activities;
}
