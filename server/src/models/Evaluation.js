import mongoose from 'mongoose';

/**
 * Foundational Evaluation model prepared for Commit 02/03 (AI Screening & Explainable Ranking).
 * Not exposed via API in Commit 01.
 */
const evaluationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true,
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    skillMatchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    experienceScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    concerns: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      default: '',
    },
    recommendation: {
      type: String,
      enum: ['strong_match', 'potential_match', 'weak_match', 'pending'],
      default: 'pending',
    },
    provider: {
      type: String,
      default: 'gemini',
    },
    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

evaluationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

const Evaluation = mongoose.model('Evaluation', evaluationSchema);
export default Evaluation;
