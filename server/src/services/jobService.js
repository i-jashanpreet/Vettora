import mongoose from 'mongoose';
import Job from '../models/Job.js';
import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid job identifier.', 400);
  }
}

export async function createJob(userId, jobData) {
  const job = await Job.create({
    ...jobData,
    createdBy: userId,
  });

  await Activity.create({
    userId,
    type: 'job_created',
    title: 'New job created',
    description: `${job.title} (${job.department})`,
    entityId: job._id,
    entityType: 'Job',
  });

  return job;
}

export async function listJobs(userId, query) {
  const { search, department, status, sortBy, limit } = query;
  const filter = { createdBy: userId };

  if (department && department !== 'all') {
    filter.department = department;
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escaped, $options: 'i' };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    title: { title: 1 },
  };

  const sortOption = sortMap[sortBy] || sortMap.newest;

  const [jobs, departments] = await Promise.all([
    Job.find(filter).sort(sortOption).limit(limit),
    Job.distinct('department', { createdBy: userId }),
  ]);

  return {
    jobs,
    departments: departments.sort(),
    total: jobs.length,
  };
}

export async function getJobById(userId, jobId) {
  assertValidObjectId(jobId);

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  return job;
}

export async function updateJob(userId, jobId, updates) {
  assertValidObjectId(jobId);

  const existingJob = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!existingJob) {
    throw new AppError('Job opening not found.', 404);
  }

  const previousStatus = existingJob.status;
  Object.assign(existingJob, updates);
  await existingJob.save();

  const statusChanged = updates.status && updates.status !== previousStatus;

  await Activity.create({
    userId,
    type: statusChanged ? 'job_status_changed' : 'job_updated',
    title: statusChanged ? 'Job status updated' : 'Job details updated',
    description: statusChanged
      ? `${existingJob.title} marked as ${existingJob.status}`
      : `${existingJob.title} (${existingJob.department})`,
    entityId: existingJob._id,
    entityType: 'Job',
  });

  return existingJob;
}

export async function deleteJob(userId, jobId) {
  assertValidObjectId(jobId);

  const job = await Job.findOneAndDelete({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  await Activity.create({
    userId,
    type: 'job_deleted',
    title: 'Job removed',
    description: `${job.title} (${job.department})`,
    entityId: job._id,
    entityType: 'Job',
  });

  return job;
}
