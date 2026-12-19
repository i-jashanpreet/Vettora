import { z } from 'zod';

export const PIPELINE_STATUS_VALUES = [
  'new',
  'under_review',
  'shortlisted',
  'interview',
  'on_hold',
  'hired',
  'archived',
];

export const candidateListQuerySchema = z.object({
  search: z.string().trim().optional().default(''),
  jobId: z.string().trim().optional().default('all'),
  recruiterStatus: z.string().trim().optional().default('all'),
  minScore: z.string().optional().default(''),
  sortBy: z
    .enum(['highest_score', 'lowest_score', 'experience', 'newest'])
    .optional()
    .default('highest_score'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const updateCandidateStatusSchema = z.object({
  recruiterStatus: z.enum(PIPELINE_STATUS_VALUES, {
    required_error: 'Valid recruiter status is required.',
  }),
});

export const compareCandidatesSchema = z.object({
  jobId: z.string().trim().min(1, 'Job ID is required'),
  candidateIds: z
    .array(z.string().trim().min(1))
    .min(2, 'Select at least 2 candidates to compare.')
    .max(3, 'You can compare up to 3 candidates at a time.'),
});
