import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Candidate from '../models/Candidate.js';
import Evaluation from '../models/Evaluation.js';
import Job from '../models/Job.js';
import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RESUME_STORAGE_DIR = path.resolve(__dirname, '../../storage/resumes');

function assertValidObjectId(id, label = 'identifier') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
}

export async function listCandidates(userId, query = {}) {
  const {
    search = '',
    jobId = 'all',
    recruiterStatus = 'all',
    minScore = '',
    sortBy = 'highest_score',
    page = 1,
    limit = 20,
  } = query;

  const filter = { uploadedBy: userId };

  if (jobId && jobId !== 'all') {
    assertValidObjectId(jobId, 'job ID');
    filter.jobId = jobId;
  }

  if (recruiterStatus && recruiterStatus !== 'all') {
    if (recruiterStatus === 'new') {
      filter.recruiterStatus = { $in: ['new', 'pending_review'] };
    } else {
      filter.recruiterStatus = recruiterStatus;
    }
  }

  const [candidates, jobs, evaluations] = await Promise.all([
    Candidate.find(filter).sort({ createdAt: -1 }),
    Job.find({ createdBy: userId }).select('title department status'),
    Evaluation.find({ evaluatedBy: userId }),
  ]);

  const jobMap = new Map(jobs.map((j) => [String(j._id), j.toJSON()]));
  const evalMap = new Map(
    evaluations.map((e) => [String(e.candidateId), e.toJSON()])
  );

  let rows = candidates.map((cand) => {
    const json = cand.toJSON();
    const { resumeText: _omit, ...summary } = json;
    const evaluation = evalMap.get(String(cand._id)) || null;
    const job = jobMap.get(String(cand.jobId)) || null;

    return {
      ...summary,
      recruiterStatus:
        summary.recruiterStatus === 'pending_review'
          ? 'new'
          : summary.recruiterStatus,
      jobTitle: job?.title || 'Unknown Job',
      jobDepartment: job?.department || '',
      evaluation,
    };
  });

  if (search) {
    const term = search.toLowerCase();
    rows = rows.filter((item) => {
      const name = (item.fullName || '').toLowerCase();
      const email = (item.email || '').toLowerCase();
      const file = (item.resumeFileName || '').toLowerCase();
      const skills = (item.skills || []).join(' ').toLowerCase();
      return (
        name.includes(term) ||
        email.includes(term) ||
        file.includes(term) ||
        skills.includes(term)
      );
    });
  }

  if (minScore !== '' && minScore !== undefined) {
    const min = Number(minScore);
    if (!Number.isNaN(min)) {
      rows = rows.filter(
        (item) =>
          item.evaluation?.overallScore !== null &&
          item.evaluation?.overallScore !== undefined &&
          item.evaluation.overallScore >= min
      );
    }
  }

  rows.sort((a, b) => {
    const scoreA = a.evaluation?.overallScore ?? -1;
    const scoreB = b.evaluation?.overallScore ?? -1;

    switch (sortBy) {
      case 'lowest_score':
        if (scoreA === -1 && scoreB === -1) return 0;
        if (scoreA === -1) return 1;
        if (scoreB === -1) return -1;
        return scoreA - scoreB;
      case 'experience':
        return (b.experienceYears ?? -1) - (a.experienceYears ?? -1);
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'highest_score':
      default:
        return scoreB - scoreA;
    }
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const paginated = rows.slice(start, start + limit);

  return {
    candidates: paginated,
    jobs,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  };
}

export async function getCandidatesByJob(userId, jobId) {
  assertValidObjectId(jobId, 'job ID');
  const result = await listCandidates(userId, { jobId, limit: 100 });
  return result;
}

export async function getCandidateProfile(userId, candidateId) {
  assertValidObjectId(candidateId, 'candidate ID');

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  });

  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const [job, evaluation] = await Promise.all([
    Job.findOne({ _id: candidate.jobId, createdBy: userId }),
    Evaluation.findOne({ candidateId: candidate._id, jobId: candidate.jobId }),
  ]);

  if (!job) {
    throw new AppError('Associated job opening not found.', 404);
  }

  const candidateJson = candidate.toJSON();
  if (candidateJson.recruiterStatus === 'pending_review') {
    candidateJson.recruiterStatus = 'new';
  }

  return {
    candidate: candidateJson,
    job: job.toJSON(),
    evaluation: evaluation ? evaluation.toJSON() : null,
  };
}

export async function updateCandidateStatus(userId, candidateId, recruiterStatus) {
  assertValidObjectId(candidateId, 'candidate ID');

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  });

  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  candidate.recruiterStatus = recruiterStatus;
  await candidate.save();

  const labelMap = {
    new: 'New',
    under_review: 'Under Review',
    shortlisted: 'Shortlisted',
    interview: 'Interview',
    on_hold: 'On Hold',
    hired: 'Hired',
    archived: 'Archived',
  };

  await Activity.create({
    userId,
    type:
      recruiterStatus === 'shortlisted'
        ? 'candidate_shortlisted'
        : 'candidate_status_updated',
    title:
      recruiterStatus === 'shortlisted'
        ? 'Candidate shortlisted'
        : 'Candidate status updated',
    description: `${candidate.fullName || candidate.resumeFileName} marked as ${
      labelMap[recruiterStatus] || recruiterStatus
    }`,
    entityId: candidate._id,
    entityType: 'Candidate',
  });

  const json = candidate.toJSON();
  return json;
}

export async function getSecureResumeFile(userId, candidateId) {
  assertValidObjectId(candidateId, 'candidate ID');

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  }).select('+resumeStoragePath');

  if (!candidate) {
    throw new AppError('Candidate resume not found.', 404);
  }

  const resolvedPath = path.resolve(candidate.resumeStoragePath || '');
  if (!resolvedPath.startsWith(RESUME_STORAGE_DIR)) {
    throw new AppError('Access to resume file is denied.', 403);
  }

  if (!fs.existsSync(resolvedPath)) {
    throw new AppError('Original resume file is no longer available on disk.', 404);
  }

  return {
    filePath: resolvedPath,
    fileName: path.basename(candidate.resumeFileName || 'resume'),
    mimeType: candidate.resumeMimeType || 'application/octet-stream',
  };
}
