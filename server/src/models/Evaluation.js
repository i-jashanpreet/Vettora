import mongoose from 'mongoose';

export const EVALUATION_STATUSES = [
  'pending',
  'completed',
  'failed',
  'manual_review',
];

export const RECOMMENDATIONS = [
  'strong_match',
  'potential_match',
  'review',
  'pending',
];

export const MATCH_CATEGORIES = [
  'Strong Match',
  'Potential Match',
  'Needs Review',
  'Pending',
];

const matchingSkillSchema = new mongoose.Schema(
  {
    skill: { type: String, trim: true, required: true },
    evidence: { type: String, trim: true, default: '' },
    verified: { type: Boolean, default: true },
  },
  { _id: false }
);

const relevantExperienceSchema = new mongoose.Schema(
  {
    role: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    duration: { type: String, trim: true, default: '' },
    evidence: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const projectEvidenceSchema = new mongoose.Schema(
  {
    project: { type: String, trim: true, default: '' },
    evidence: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const evaluationSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    skillsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    experienceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    projectScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    educationScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    requirementScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    matchingSkills: {
      type: [matchingSkillSchema],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    relevantExperience: {
      type: [relevantExperienceSchema],
      default: [],
    },
    projectEvidence: {
      type: [projectEvidenceSchema],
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
    reasoning: {
      type: String,
      default: '',
    },
    recommendation: {
      type: String,
      enum: RECOMMENDATIONS,
      default: 'pending',
    },
    matchCategory: {
      type: String,
      enum: MATCH_CATEGORIES,
      default: 'Pending',
    },
    evaluationStatus: {
      type: String,
      enum: EVALUATION_STATUSES,
      default: 'pending',
    },
    incompleteJobFlags: {
      type: [String],
      default: [],
    },
    errorMessage: {
      type: String,
      default: null,
    },
    provider: {
      type: String,
      default: 'gemini',
    },
    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    evaluatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

evaluationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
evaluationSchema.index({ jobId: 1, overallScore: -1 });

const Evaluation = mongoose.model('Evaluation', evaluationSchema);
export default Evaluation;
