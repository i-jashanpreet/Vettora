import { z } from 'zod';
import { JOB_POSTING_STATUSES } from '../models/JobPosting.js';

export const createJobPostingSchema = z.object({
  sourceJobId: z.string().trim().nullable().optional().default(null),
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(160),
  companyName: z.string().trim().max(120).optional().default(''),
  department: z.string().trim().max(80).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  employmentType: z.string().trim().optional().default('Full-time'),
  workMode: z.string().trim().optional().default('Hybrid'),
  overview: z.string().trim().optional().default(''),
  aboutRole: z.string().trim().optional().default(''),
  responsibilities: z.array(z.string().trim()).optional().default([]),
  requiredQualifications: z.array(z.string().trim()).optional().default([]),
  preferredQualifications: z.array(z.string().trim()).optional().default([]),
  requiredSkills: z.array(z.string().trim()).optional().default([]),
  benefits: z.array(z.string().trim()).optional().default([]),
  applicationInstructions: z.string().trim().optional().default(''),
  generatedContent: z.any().optional().default(null),
  recommendedPlatforms: z.array(z.any()).optional().default([]),
  status: z.enum(JOB_POSTING_STATUSES).optional().default('draft'),
});

export const updateJobPostingSchema = createJobPostingSchema.partial();
