import mongoose from 'mongoose';
import Candidate from '../models/Candidate.js';
import Evaluation from '../models/Evaluation.js';
import Job from '../models/Job.js';
import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';
import { evaluateCandidateAgainstJob } from './ai/candidateEvaluator.js';
import { sortRankedCandidates } from './ai/candidateRanking.js';
import { getAIProvider } from './ai/index.js';

function assertValidObjectId(id, label = 'identifier') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
}

async function runScreeningBatch(userId, job, candidatesToScreen) {
  const provider = getAIProvider();
  if (!provider.isConfigured()) {
    throw new AppError(
      'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to your server .env file to run AI screening.',
      503
    );
  }

  const batchSummary = {
    processed: 0,
    succeeded: 0,
    manualReview: 0,
    failed: 0,
    errors: [],
  };

  for (const candidate of candidatesToScreen) {
    batchSummary.processed += 1;

    await Candidate.updateOne(
      { _id: candidate._id },
      { screeningStatus: 'processing' }
    );

    try {
      const evaluationData = await evaluateCandidateAgainstJob(candidate, job);

      await Evaluation.findOneAndUpdate(
        { jobId: job._id, candidateId: candidate._id },
        {
          ...evaluationData,
          candidateId: candidate._id,
          jobId: job._id,
          evaluationStatus: 'completed',
          errorMessage: null,
          evaluatedBy: userId,
          evaluatedAt: new Date(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      await Candidate.updateOne(
        { _id: candidate._id },
        { screeningStatus: 'completed' }
      );

      batchSummary.succeeded += 1;
    } catch (err) {
      const isMalformed = err.code === 'MALFORMED_AI_RESPONSE';
      const nextStatus = isMalformed ? 'manual_review' : 'failed';

      await Evaluation.findOneAndUpdate(
        { jobId: job._id, candidateId: candidate._id },
        {
          candidateId: candidate._id,
          jobId: job._id,
          evaluationStatus: nextStatus,
          recommendation: 'review',
          matchCategory: 'Needs Review',
          errorMessage: err.message || 'Evaluation failed.',
          evaluatedBy: userId,
          evaluatedAt: new Date(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      await Candidate.updateOne(
        { _id: candidate._id },
        { screeningStatus: nextStatus }
      );

      if (isMalformed) {
        batchSummary.manualReview += 1;
      } else {
        batchSummary.failed += 1;
      }

      batchSummary.errors.push({
        candidateId: candidate._id,
        fileName: candidate.resumeFileName,
        message: err.message,
      });
    }
  }

  if (batchSummary.processed > 0) {
    await Activity.create({
      userId,
      type: 'screening_completed',
      title: 'Screening completed',
      description: `${batchSummary.succeeded}/${batchSummary.processed} candidates evaluated for ${job.title}`,
      entityId: job._id,
      entityType: 'Job',
    });
  }

  return batchSummary;
}

export async function startJobScreening(userId, jobId, { candidateIds } = {}) {
  assertValidObjectId(jobId, 'job ID');

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  const filter = {
    jobId,
    uploadedBy: userId,
    parsingStatus: 'parsed',
    screeningStatus: { $in: ['pending', 'failed', 'manual_review'] },
  };

  if (Array.isArray(candidateIds) && candidateIds.length > 0) {
    filter._id = { $in: candidateIds };
  }

  const candidates = await Candidate.find(filter);

  if (candidates.length === 0) {
    throw new AppError(
      'No pending or failed parsed resumes found to screen for this job.',
      400
    );
  }

  const summary = await runScreeningBatch(userId, job, candidates);
  return {
    jobId,
    ...summary,
  };
}

export async function recalculateJobScreening(userId, jobId) {
  assertValidObjectId(jobId, 'job ID');

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  const candidates = await Candidate.find({
    jobId,
    uploadedBy: userId,
    parsingStatus: 'parsed',
  });

  if (candidates.length === 0) {
    throw new AppError('No parsed resumes found to recalculate for this job.', 400);
  }

  const summary = await runScreeningBatch(userId, job, candidates);
  return {
    jobId,
    recalculated: true,
    ...summary,
  };
}

export async function getJobScreeningResults(userId, jobId, query = {}) {
  assertValidObjectId(jobId, 'job ID');

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  const [candidates, evaluations] = await Promise.all([
    Candidate.find({ jobId, uploadedBy: userId }).sort({ createdAt: -1 }),
    Evaluation.find({ jobId, evaluatedBy: userId }),
  ]);

  const evalMap = new Map(
    evaluations.map((ev) => [String(ev.candidateId), ev.toJSON()])
  );

  let combined = candidates.map((cand) => {
    const candidateJson = cand.toJSON();
    // Omit full raw resumeText from list payload for bandwidth efficiency
    const { resumeText: _omit, ...candidateSummary } = candidateJson;
    return {
      candidate: candidateSummary,
      evaluation: evalMap.get(String(cand._id)) || null,
    };
  });

  const { search = '', minScore, maxScore, category = 'all', sortBy = 'highest_score' } =
    query;

  if (search) {
    const term = search.toLowerCase();
    combined = combined.filter(({ candidate }) => {
      const name = (candidate.fullName || '').toLowerCase();
      const file = (candidate.resumeFileName || '').toLowerCase();
      const skills = (candidate.skills || []).join(' ').toLowerCase();
      return name.includes(term) || file.includes(term) || skills.includes(term);
    });
  }

  if (category && category !== 'all') {
    combined = combined.filter(
      ({ evaluation }) => evaluation?.matchCategory === category
    );
  }

  if (minScore !== undefined && minScore !== '') {
    const min = Number(minScore);
    combined = combined.filter(
      ({ evaluation }) =>
        evaluation?.overallScore !== null &&
        evaluation?.overallScore !== undefined &&
        evaluation.overallScore >= min
    );
  }

  if (maxScore !== undefined && maxScore !== '') {
    const max = Number(maxScore);
    combined = combined.filter(
      ({ evaluation }) =>
        evaluation?.overallScore !== null &&
        evaluation?.overallScore !== undefined &&
        evaluation.overallScore <= max
    );
  }

  const ranked = sortRankedCandidates(combined, sortBy);

  const stats = {
    totalUploaded: candidates.length,
    successfullyParsed: candidates.filter((c) => c.parsingStatus === 'parsed').length,
    evaluated: candidates.filter((c) => c.screeningStatus === 'completed').length,
    requiringReview: candidates.filter(
      (c) =>
        c.screeningStatus === 'failed' ||
        c.screeningStatus === 'manual_review' ||
        c.parsingStatus === 'ocr_required' ||
        c.parsingStatus === 'failed' ||
        evalMap.get(String(c._id))?.matchCategory === 'Needs Review'
    ).length,
  };

  return {
    job,
    stats,
    results: ranked,
  };
}

export async function getCandidateScreeningDetails(userId, candidateId) {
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

  return {
    candidate: candidate.toJSON(),
    job,
    evaluation: evaluation ? evaluation.toJSON() : null,
  };
}
