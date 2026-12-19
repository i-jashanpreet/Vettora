import mongoose from 'mongoose';

export const ACTIVITY_TYPES = [
  'job_created',
  'job_updated',
  'job_status_changed',
  'job_deleted',
  'resumes_uploaded',
  'screening_completed',
  'candidate_shortlisted',
  'candidate_status_updated',
  'job_posting_created',
  'job_posting_updated',
];

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    entityType: {
      type: String,
      enum: ['Job', 'Candidate', 'Evaluation', 'JobPosting'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

activitySchema.index({ userId: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
