import { z } from 'zod';
import {
  EMPLOYMENT_TYPES,
  WORK_MODES,
  JOB_STATUSES,
} from '../models/Job.js';

const stringArrayOrCommaList = z
  .union([z.array(z.string().trim().min(1)), z.string()])
  .optional()
  .transform((val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val.map((item) => item.trim()).filter(Boolean);
    return val
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  });

const responsibilitiesInput = z
  .union([z.array(z.string().trim().min(1)), z.string()])
  .optional()
  .transform((val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val.map((item) => item.trim()).filter(Boolean);
    return val
      .split('\n')
      .map((item) => item.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
  });

export const createJobSchema = z.object({
  title: z
    .string({ required_error: 'Job title is required' })
    .trim()
    .min(2, 'Job title must be at least 2 characters')
    .max(140, 'Job title cannot exceed 140 characters'),
  department: z
    .string({ required_error: 'Department is required' })
    .trim()
    .min(2, 'Department must be at least 2 characters')
    .max(80, 'Department cannot exceed 80 characters'),
  employmentType: z.enum(EMPLOYMENT_TYPES).default('Full-time'),
  workMode: z.enum(WORK_MODES).default('Hybrid'),
  location: z
    .string({ required_error: 'Location is required' })
    .trim()
    .min(2, 'Location must be at least 2 characters')
    .max(120, 'Location cannot exceed 120 characters'),
  experience: z
    .string({ required_error: 'Experience requirement is required' })
    .trim()
    .min(1, 'Experience requirement is required')
    .max(80, 'Experience requirement cannot exceed 80 characters'),
  salaryRange: z.string().trim().max(80).optional().default(''),
  description: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(20, 'Job description must be at least 20 characters'),
  requiredSkills: stringArrayOrCommaList,
  preferredSkills: stringArrayOrCommaList,
  education: z.string().trim().max(200).optional().default(''),
  responsibilities: responsibilitiesInput,
  openings: z.coerce
    .number()
    .int('Number of openings must be a whole number')
    .min(1, 'Number of openings must be at least 1')
    .max(500, 'Number of openings cannot exceed 500')
    .default(1),
  status: z.enum(JOB_STATUSES).default('active'),
});

export const updateJobSchema = createJobSchema.partial();

export const jobQuerySchema = z.object({
  search: z.string().trim().optional().default(''),
  department: z.string().trim().optional().default(''),
  status: z.string().trim().optional().default(''),
  sortBy: z.enum(['newest', 'oldest', 'title']).optional().default('newest'),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});
