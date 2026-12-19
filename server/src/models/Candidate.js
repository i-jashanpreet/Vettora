import mongoose from 'mongoose';

/**
 * Foundational Candidate model prepared for Commit 02 (Resume Ingestion & Candidate Management).
 * Not exposed via API in Commit 01.
 */
const candidateSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    source: {
      type: String,
      enum: ['direct', 'linkedin', 'referral', 'job_board', 'other'],
      default: 'direct',
    },
    resumeFileName: {
      type: String,
      trim: true,
    },
    resumeText: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      min: 0,
    },
    stage: {
      type: String,
      enum: ['applied', 'screened', 'shortlisted', 'interview', 'rejected', 'hired'],
      default: 'applied',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Candidate = mongoose.model('Candidate', candidateSchema);
export default Candidate;
