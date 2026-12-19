import mongoose from 'mongoose';
import Candidate from '../../models/Candidate.js';
import Evaluation from '../../models/Evaluation.js';
import Job from '../../models/Job.js';
import { AppError } from '../../utils/AppError.js';

export async function compareCandidates(userId, { jobId, candidateIds }) {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new AppError('Invalid job ID.', 400);
  }

  const uniqueIds = [...new Set(candidateIds)];
  if (uniqueIds.length < 2 || uniqueIds.length > 3) {
    throw new AppError('Select between 2 and 3 distinct candidates to compare.', 400);
  }

  for (const id of uniqueIds) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(`Invalid candidate ID: ${id}`, 400);
    }
  }

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  const [candidates, evaluations] = await Promise.all([
    Candidate.find({
      _id: { $in: uniqueIds },
      jobId,
      uploadedBy: userId,
    }),
    Evaluation.find({
      candidateId: { $in: uniqueIds },
      jobId,
      evaluatedBy: userId,
    }),
  ]);

  if (candidates.length !== uniqueIds.length) {
    throw new AppError(
      'All selected candidates must belong to the selected job opening.',
      400
    );
  }

  const evalMap = new Map(
    evaluations.map((e) => [String(e.candidateId), e.toJSON()])
  );

  const requiredSkills = job.requiredSkills || [];

  const comparisonItems = uniqueIds.map((id) => {
    const cand = candidates.find((c) => String(c._id) === id).toJSON();
    const { resumeText: _omit, ...candidateSummary } = cand;
    const ev = evalMap.get(id) || null;

    const matchingSkillNames = (ev?.matchingSkills || []).map((m) =>
      m.skill.toLowerCase()
    );
    const candidateSkillNames = (candidateSummary.skills || []).map((s) =>
      s.toLowerCase()
    );

    let coveredCount = 0;
    if (requiredSkills.length > 0) {
      coveredCount = requiredSkills.filter((reqSkill) => {
        const lower = reqSkill.toLowerCase();
        return (
          matchingSkillNames.includes(lower) ||
          candidateSkillNames.includes(lower)
        );
      }).length;
    }

    const requiredSkillCoverage =
      requiredSkills.length > 0
        ? Math.round((coveredCount / requiredSkills.length) * 100)
        : null;

    return {
      candidate: {
        ...candidateSummary,
        recruiterStatus:
          candidateSummary.recruiterStatus === 'pending_review'
            ? 'new'
            : candidateSummary.recruiterStatus,
      },
      evaluation: ev,
      requiredSkillCoverage,
    };
  });

  // Compute factual differences without declaring an automatic winner
  const scores = comparisonItems
    .map((item) => item.evaluation?.overallScore)
    .filter((s) => typeof s === 'number');

  const scoreSpread =
    scores.length >= 2 ? Math.max(...scores) - Math.min(...scores) : null;

  return {
    job: job.toJSON(),
    candidates: comparisonItems,
    summary: {
      scoreSpread,
      note: 'Side-by-side comparison reflects stored evaluations and candidate profiles. Final hiring decisions remain with the recruiter.',
    },
  };
}
