import mongoose from 'mongoose';

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const JOB_STATUSES = ['draft', 'active', 'paused', 'closed'];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [80, 'Department cannot exceed 80 characters'],
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Hybrid',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    experience: {
      type: String,
      required: [true, 'Experience requirement is required'],
      trim: true,
      maxlength: [80, 'Experience cannot exceed 80 characters'],
    },
    salaryRange: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Salary range cannot exceed 80 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    preferredSkills: {
      type: [String],
      default: [],
    },
    education: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Education requirement cannot exceed 200 characters'],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    openings: {
      type: Number,
      default: 1,
      min: [1, 'Number of openings must be at least 1'],
      max: [500, 'Number of openings cannot exceed 500'],
    },
    status: {
      type: String,
      enum: JOB_STATUSES,
      default: 'active',
    },
    applicationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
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
        delete ret.__v;
        return ret;
      },
    },
  }
);

jobSchema.index({ createdBy: 1, status: 1, createdAt: -1 });
jobSchema.index({ title: 'text', department: 'text', location: 'text' });

const Job = mongoose.model('Job', jobSchema);
export default Job;
