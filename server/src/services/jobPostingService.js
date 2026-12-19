import mongoose from 'mongoose';
import JobPosting from '../models/JobPosting.js';
import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid job posting identifier.', 400);
  }
}

export async function createJobPosting(userId, payload) {
  const posting = await JobPosting.create({
    ...payload,
    recruiterId: userId,
  });

  await Activity.create({
    userId,
    type: 'job_posting_created',
    title: 'Job posting saved',
    description: `${posting.title}${
      posting.companyName ? ` · ${posting.companyName}` : ''
    }`,
    entityId: posting._id,
    entityType: 'JobPosting',
  });

  return posting;
}

export async function listJobPostings(userId) {
  const postings = await JobPosting.find({ recruiterId: userId }).sort({
    createdAt: -1,
  });
  return postings;
}

export async function getJobPostingById(userId, id) {
  assertValidObjectId(id);
  const posting = await JobPosting.findOne({ _id: id, recruiterId: userId });
  if (!posting) {
    throw new AppError('Saved job posting not found.', 404);
  }
  return posting;
}

export async function updateJobPosting(userId, id, updates) {
  assertValidObjectId(id);
  const posting = await JobPosting.findOne({ _id: id, recruiterId: userId });
  if (!posting) {
    throw new AppError('Saved job posting not found.', 404);
  }

  Object.assign(posting, updates);
  await posting.save();

  await Activity.create({
    userId,
    type: 'job_posting_updated',
    title: 'Job posting updated',
    description: posting.title,
    entityId: posting._id,
    entityType: 'JobPosting',
  });

  return posting;
}

export async function deleteJobPosting(userId, id) {
  assertValidObjectId(id);
  const posting = await JobPosting.findOneAndDelete({
    _id: id,
    recruiterId: userId,
  });
  if (!posting) {
    throw new AppError('Saved job posting not found.', 404);
  }
  return posting;
}
