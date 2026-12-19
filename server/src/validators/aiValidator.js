import { z } from 'zod';
import { REGENERATABLE_SECTIONS } from '../services/ai/jobDescriptionGenerator.js';

export const generateInterviewQuestionsSchema = z.object({
  candidateId: z.string().trim().min(1, 'Candidate ID is required'),
});

export const generateJobDescriptionSchema = z
  .object({
    title: z.string().trim().optional().default(''),
    companyName: z.string().trim().optional().default(''),
    department: z.string().trim().optional().default(''),
    location: z.string().trim().optional().default(''),
    employmentType: z.string().trim().optional().default('Full-time'),
    workMode: z.string().trim().optional().default('Hybrid'),
    experienceLevel: z.string().trim().optional().default(''),
    requiredSkills: z.string().trim().optional().default(''),
    preferredSkills: z.string().trim().optional().default(''),
    responsibilities: z.string().trim().optional().default(''),
    salaryRange: z.string().trim().optional().default(''),
    benefits: z.string().trim().optional().default(''),
    additionalInstructions: z.string().trim().optional().default(''),
    roughDescription: z.string().trim().optional().default(''),
  })
  .refine(
    (data) => Boolean(data.title.trim() || data.roughDescription.trim()),
    {
      message:
        'Provide either a Job Title or a rough job description to generate a posting.',
    }
  );

export const regenerateJobSectionSchema = z.object({
  section: z.enum(REGENERATABLE_SECTIONS),
  context: z.record(z.any()).optional().default({}),
  currentPosting: z.record(z.any()).optional().default({}),
});

export const recommendPlatformsSchema = z.object({
  title: z.string().trim().optional().default(''),
  department: z.string().trim().optional().default(''),
  location: z.string().trim().optional().default(''),
  employmentType: z.string().trim().optional().default('Full-time'),
  workMode: z.string().trim().optional().default('Hybrid'),
  experienceLevel: z.string().trim().optional().default(''),
  budget: z.string().trim().optional().default(''),
});
