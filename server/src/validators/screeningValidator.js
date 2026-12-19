import { z } from 'zod';

export const startScreeningSchema = z.object({
  candidateIds: z.array(z.string().trim().min(1)).optional(),
});

export const screeningResultsQuerySchema = z.object({
  search: z.string().trim().optional().default(''),
  category: z
    .enum(['all', 'Strong Match', 'Potential Match', 'Needs Review', 'Pending'])
    .optional()
    .default('all'),
  minScore: z.string().optional().default(''),
  maxScore: z.string().optional().default(''),
  sortBy: z
    .enum([
      'highest_score',
      'lowest_score',
      'skill_match',
      'experience',
      'screening_status',
    ])
    .optional()
    .default('highest_score'),
});
