import { z } from 'zod';
import { getAIProvider } from './index.js';

const educationSchema = z.object({
  degree: z.string().trim().nullable().optional().default(null),
  institution: z.string().trim().nullable().optional().default(null),
  year: z.string().trim().nullable().optional().default(null),
});

const projectSchema = z.object({
  name: z.string().trim().nullable().optional().default(null),
  description: z.string().trim().nullable().optional().default(null),
  technologies: z.array(z.string().trim()).optional().default([]),
});

export const extractedCandidateSchema = z.object({
  fullName: z.string().trim().nullable().optional().default(null),
  email: z.string().trim().toLowerCase().nullable().optional().default(null),
  phone: z.string().trim().nullable().optional().default(null),
  location: z.string().trim().nullable().optional().default(null),
  education: z.array(educationSchema).optional().default([]),
  totalExperience: z.string().trim().nullable().optional().default(null),
  experienceYears: z.number().min(0).max(60).nullable().optional().default(null),
  skills: z.array(z.string().trim().min(1)).optional().default([]),
  projects: z.array(projectSchema).optional().default([]),
  previousCompanies: z.array(z.string().trim().min(1)).optional().default([]),
});

const SYSTEM_INSTRUCTION = `You are a precise resume information extractor for a recruitment platform.
Extract ONLY facts explicitly written in the resume text.
Rules:
1. Never invent, guess, or extrapolate qualifications, dates, companies, or skills.
2. If a field is not explicitly present, return null (for scalar fields) or [] (for arrays).
3. Return strict JSON matching this exact schema:
{
  "fullName": string | null,
  "email": string | null,
  "phone": string | null,
  "location": string | null,
  "education": [{ "degree": string | null, "institution": string | null, "year": string | null }],
  "totalExperience": string | null,
  "experienceYears": number | null,
  "skills": string[],
  "projects": [{ "name": string | null, "description": string | null, "technologies": string[] }],
  "previousCompanies": string[]
}`;

/**
 * Extracts structured candidate profile from resume text using configured AI provider.
 * Returns null if AI provider is not configured or fails, allowing deterministic fallback.
 */
export async function analyzeResumeText(resumeText) {
  const provider = getAIProvider();
  if (!provider.isConfigured() || !resumeText) {
    return null;
  }

  try {
    const truncatedText = resumeText.slice(0, 24000);
    const raw = await provider.generateStructuredJson({
      systemInstruction: SYSTEM_INSTRUCTION,
      userPrompt: `Extract candidate information from the following resume text:\n\n${truncatedText}`,
      timeoutMs: 20000,
    });

    const parsed = extractedCandidateSchema.safeParse(raw);
    if (!parsed.success) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}
