import { z } from 'zod';
import { AppError } from '../../utils/AppError.js';
import { getAIProvider } from './index.js';

export const generatedJobPostingSchema = z.object({
  title: z.string().trim().min(2),
  overview: z.string().trim().min(20),
  aboutRole: z.string().trim().min(20),
  responsibilities: z.array(z.string().trim().min(3)).min(1),
  requiredQualifications: z.array(z.string().trim().min(3)).min(1),
  preferredQualifications: z.array(z.string().trim()).default([]),
  requiredSkills: z.array(z.string().trim().min(1)).default([]),
  benefits: z.array(z.string().trim()).default([]),
  applicationInstructions: z.string().trim().min(10),
});

export const REGENERATABLE_SECTIONS = [
  'overview',
  'aboutRole',
  'responsibilities',
  'requiredQualifications',
  'preferredQualifications',
  'requiredSkills',
  'benefits',
  'applicationInstructions',
];

const SYSTEM_INSTRUCTION = `You are a senior HR copywriter and talent acquisition architect.
Create clear, inclusive, professional job postings from structured recruiter inputs and/or rough notes.

STRICT CONTENT RULES:
1. Use inclusive, unbiased, non-discriminatory language.
2. Avoid unnecessary corporate jargon.
3. NEVER fabricate company history, funding, salary figures, or benefits that were not provided in the input. If benefits were not provided, return an empty array [] for "benefits" (or only list what the recruiter explicitly mentioned).
4. Return strict JSON matching this schema:
{
  "title": string,
  "overview": string,
  "aboutRole": string,
  "responsibilities": string[],
  "requiredQualifications": string[],
  "preferredQualifications": string[],
  "requiredSkills": string[],
  "benefits": string[],
  "applicationInstructions": string
}`;

function buildContextPrompt(input) {
  return `RECRUITER INPUTS:
Job Title: ${input.title || 'Not specified'}
Company Name: ${input.companyName || 'Not specified'}
Department: ${input.department || 'Not specified'}
Location: ${input.location || 'Not specified'}
Employment Type: ${input.employmentType || 'Full-time'}
Work Mode: ${input.workMode || 'Hybrid'}
Experience Level: ${input.experienceLevel || 'Not specified'}
Required Skills: ${input.requiredSkills || 'Not specified'}
Preferred Skills: ${input.preferredSkills || 'Not specified'}
Key Responsibilities: ${input.responsibilities || 'Not specified'}
Salary Range: ${input.salaryRange || 'Not provided (do not invent)'}
Benefits: ${input.benefits || 'Not provided (do not invent)'}
Additional Instructions: ${input.additionalInstructions || 'None'}

ROUGH / INCOMPLETE DESCRIPTION:
${input.roughDescription || 'None provided'}`;
}

export async function generateJobDescription(input) {
  const provider = getAIProvider();

  const raw = await provider.generateStructuredJson({
    systemInstruction: SYSTEM_INSTRUCTION,
    userPrompt: `Generate a complete, structured job posting from the following inputs:\n\n${buildContextPrompt(
      input
    )}`,
    timeoutMs: 25000,
  });

  const parsed = generatedJobPostingSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError(
      'AI returned an invalid job posting structure. Please retry.',
      502
    );
  }

  return parsed.data;
}

export async function regenerateJobSection({ section, context, currentPosting }) {
  if (!REGENERATABLE_SECTIONS.includes(section)) {
    throw new AppError(`Invalid job posting section: ${section}`, 400);
  }

  const provider = getAIProvider();
  const isArraySection = [
    'responsibilities',
    'requiredQualifications',
    'preferredQualifications',
    'requiredSkills',
    'benefits',
  ].includes(section);

  const schemaHint = isArraySection
    ? `{ "${section}": string[] }`
    : `{ "${section}": string }`;

  const raw = await provider.generateStructuredJson({
    systemInstruction: `You are refining a single section ("${section}") of a professional, inclusive job posting. Never invent salary, benefits, or company facts not in the context. Return strict JSON matching: ${schemaHint}`,
    userPrompt: `${buildContextPrompt(context || {})}

CURRENT POSTING TITLE: ${currentPosting?.title || context?.title || 'Role'}
CURRENT "${section}" CONTENT:
${JSON.stringify(currentPosting?.[section] ?? '')}

Rewrite and improve ONLY the "${section}" section.`,
    timeoutMs: 20000,
  });

  const sectionValidator = isArraySection
    ? z.object({ [section]: z.array(z.string().trim().min(1)) })
    : z.object({ [section]: z.string().trim().min(5) });

  const parsed = sectionValidator.safeParse(raw);
  if (!parsed.success) {
    throw new AppError(
      `AI returned an invalid format for section "${section}". Please retry.`,
      502
    );
  }

  return {
    section,
    value: parsed.data[section],
  };
}
