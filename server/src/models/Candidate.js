import mongoose from 'mongoose';

export const PARSING_STATUSES = ['pending', 'parsed', 'ocr_required', 'failed'];
export const SCREENING_STATUSES = [
  'pending',
  'processing',
  'completed',
  'failed',
  'manual_review',
];
export const RECRUITER_STATUSES = [
  'new',
  'under_review',
  'shortlisted',
  'interview',
  'on_hold',
  'hired',
  'archived',
  'pending_review',
  'rejected',
];

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, required: true },
    category: { type: String, trim: true, required: true },
    whyItMatters: { type: String, trim: true, default: '' },
    strongAnswer: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const educationItemSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, default: null },
    institution: { type: String, trim: true, default: null },
    year: { type: String, trim: true, default: null },
  },
  { _id: false }
);

const projectItemSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: null },
    description: { type: String, trim: true, default: null },
    technologies: { type: [String], default: [] },
  },
  { _id: false }
);

const candidateSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    fullName: {
      type: String,
      trim: true,
      default: null,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    location: {
      type: String,
      trim: true,
      default: null,
    },
    education: {
      type: [educationItemSchema],
      default: [],
    },
    totalExperience: {
      type: String,
      trim: true,
      default: null,
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    projects: {
      type: [projectItemSchema],
      default: [],
    },
    previousCompanies: {
      type: [String],
      default: [],
    },
    resumeFileName: {
      type: String,
      required: true,
      trim: true,
    },
    resumeStoragePath: {
      type: String,
      required: true,
      select: false,
    },
    resumeMimeType: {
      type: String,
      required: true,
    },
    resumeFileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    fileHash: {
      type: String,
      required: true,
      index: true,
    },
    resumeText: {
      type: String,
      default: '',
    },
    parsingStatus: {
      type: String,
      enum: PARSING_STATUSES,
      default: 'pending',
    },
    parsingError: {
      type: String,
      default: null,
    },
    screeningStatus: {
      type: String,
      enum: SCREENING_STATUSES,
      default: 'pending',
    },
    recruiterStatus: {
      type: String,
      enum: RECRUITER_STATUSES,
      default: 'new',
    },
    interviewQuestions: {
      type: [interviewQuestionSchema],
      default: [],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.resumeStoragePath;
        delete ret.__v;
        return ret;
      },
    },
  }
);

candidateSchema.index({ jobId: 1, fileHash: 1 }, { unique: true });
candidateSchema.index({ jobId: 1, screeningStatus: 1 });
candidateSchema.index({ uploadedBy: 1, createdAt: -1 });

const Candidate = mongoose.model('Candidate', candidateSchema);
export default Candidate;
