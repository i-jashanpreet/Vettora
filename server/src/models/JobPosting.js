import mongoose from 'mongoose';

export const JOB_POSTING_STATUSES = ['draft', 'ready', 'archived'];

const platformRecommendationSchema = new mongoose.Schema(
  {
    platformId: { type: String, trim: true, default: '' },
    platformName: { type: String, trim: true, required: true },
    suitabilityScore: { type: Number, min: 0, max: 100, default: 75 },
    suitabilityReason: { type: String, trim: true, default: '' },
    targetAudience: { type: String, trim: true, default: '' },
    advantages: { type: [String], default: [] },
    limitations: { type: [String], default: [] },
    officialUrl: { type: String, trim: true, default: '' },
    isVerifiedFact: { type: Boolean, default: true },
  },
  { _id: false }
);

const jobPostingSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sourceJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Job posting title is required'],
      trim: true,
      maxlength: 160,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    department: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    employmentType: {
      type: String,
      trim: true,
      default: 'Full-time',
    },
    workMode: {
      type: String,
      trim: true,
      default: 'Hybrid',
    },
    overview: {
      type: String,
      trim: true,
      default: '',
    },
    aboutRole: {
      type: String,
      trim: true,
      default: '',
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    requiredQualifications: {
      type: [String],
      default: [],
    },
    preferredQualifications: {
      type: [String],
      default: [],
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    applicationInstructions: {
      type: String,
      trim: true,
      default: '',
    },
    generatedContent: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    recommendedPlatforms: {
      type: [platformRecommendationSchema],
      default: [],
    },
    status: {
      type: String,
      enum: JOB_POSTING_STATUSES,
      default: 'draft',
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

jobPostingSchema.index({ recruiterId: 1, createdAt: -1 });

const JobPosting = mongoose.model('JobPosting', jobPostingSchema);
export default JobPosting;
