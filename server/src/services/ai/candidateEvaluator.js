import { z } from 'zod';
import { getAIProvider } from './index.js';
import { categorizeScore } from './candidateRanking.js';

export const SCORING_WEIGHTS = {
  skillsScore: 0.35,
  experienceScore: 0.25,
  projectScore: 0.2,
  educationScore: 0.1,
  requirementScore: 0.1,
};

const matchingSkillSchema = z.object({
  skill: z.string().trim().min(1),
  evidence: z.string().trim().optional().default(''),
  verified: z.boolean().optional().default(true),
});

const relevantExperienceSchema = z.object({
  role: z.string().trim().optional().default(''),
  company: z.string().trim().optional().default(''),
  duration: z.string().trim().optional().default(''),
  evidence: z.string().trim().optional().default(''),
});

const projectEvidenceSchema = z.object({
  project: z.string().trim().optional().default(''),
  evidence: z.string().trim().optional().default(''),
});

export const aiEvaluationSchema = z.object({
  overallScore: z.number().min(0).max(100),
  skillsScore: z.number().min(0).max(100),
  experienceScore: z.number().min(0).max(100),
  projectScore: z.number().min(0).max(100),
  educationScore: z.number().min(0).max(100),
  requirementScore: z.number().min(0).max(100),
  matchingSkills: z.array(matchingSkillSchema).default([]),
  missingSkills: z.array(z.string().trim()).default([]),
  relevantExperience: z.array(relevantExperienceSchema).default([]),
  projectEvidence: z.array(projectEvidenceSchema).default([]),
  strengths: z.array(z.string().trim()).default([]),
  concerns: z.array(z.string().trim()).default([]),
  reasoning: z.string().trim().min(10),
  recommendation: z.enum(['strong_match', 'potential_match', 'review']),
});

/**
 * Inspects Job requirements and flags incomplete fields instead of inventing criteria.
 */
export function analyzeJobRequirements(job) {
  const incompleteFlags = [];

  if (!job.requiredSkills || job.requiredSkills.length === 0) {
    incompleteFlags.push('No explicit required technical skills specified on job.');
  }
  if (!job.experience || !job.experience.trim()) {
    incompleteFlags.push('No explicit experience requirement specified on job.');
  }
  if (!job.education || !job.education.trim()) {
    incompleteFlags.push('No explicit education requirement specified on job.');
  }
  if (!job.responsibilities || job.responsibilities.length === 0) {
    incompleteFlags.push('No explicit role responsibilities listed on job.');
  }

  return {
    title: job.title,
    department: job.department,
    employmentType: job.employmentType,
    workMode: job.workMode,
    experience: job.experience || 'Not specified',
    education: job.education || 'Not specified',
    requiredSkills: job.requiredSkills || [],
    preferredSkills: job.preferredSkills || [],
    responsibilities: job.responsibilities || [],
    description: job.description,
    incompleteFlags,
  };
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

export function computeWeightedScore(scores) {
  const weighted =
    scores.skillsScore * SCORING_WEIGHTS.skillsScore +
    scores.experienceScore * SCORING_WEIGHTS.experienceScore +
    scores.projectScore * SCORING_WEIGHTS.projectScore +
    scores.educationScore * SCORING_WEIGHTS.educationScore +
    scores.requirementScore * SCORING_WEIGHTS.requirementScore;

  return clampScore(weighted);
}

const SYSTEM_INSTRUCTION = `You are an objective, fair, and explainable AI technical recruiter evaluating a candidate resume against a job specification.

MANDATORY FAIRNESS & EVIDENCE RULES:
1. Evaluate ONLY against job-relevant qualifications. NEVER consider or infer age, gender, religion, caste, ethnicity, disability, nationality, or personal traits from names, addresses, or schools.
2. Distinguish between explicitly demonstrated skills (supported by work/project evidence -> verified: true) and skills merely listed without context (verified: false). Do not reward keyword stuffing.
3. Do not treat missing information as proof of lack of ability; note it under concerns as requiring recruiter verification.
4. Every evidence quote/excerpt must come directly from the resume text. Do not fabricate page numbers, employers, or metrics.
5. Score each dimension from 0 to 100 using these weights for overallScore:
   - skillsScore (35%)
   - experienceScore (25%)
   - projectScore (20%)
   - educationScore (10%)
   - requirementScore (10%)
6. Return strict JSON matching this schema:
{
  "overallScore": number (0-100),
  "skillsScore": number (0-100),
  "experienceScore": number (0-100),
  "projectScore": number (0-100),
  "educationScore": number (0-100),
  "requirementScore": number (0-100),
  "matchingSkills": [{ "skill": string, "evidence": string, "verified": boolean }],
  "missingSkills": string[],
  "relevantExperience": [{ "role": string, "company": string, "duration": string, "evidence": string }],
  "projectEvidence": [{ "project": string, "evidence": string }],
  "strengths": string[],
  "concerns": string[],
  "reasoning": string,
  "recommendation": "strong_match" | "potential_match" | "review"
}`;

export async function evaluateCandidateAgainstJob(candidate, job) {
  const provider = getAIProvider();
  const jobAnalysis = analyzeJobRequirements(job);

  const userPrompt = `JOB SPECIFICATION:
Title: ${jobAnalysis.title}
Department: ${jobAnalysis.department}
Experience Required: ${jobAnalysis.experience}
Education Required: ${jobAnalysis.education}
Required Technical Skills: ${jobAnalysis.requiredSkills.join(', ') || 'Not specified'}
Preferred Skills: ${jobAnalysis.preferredSkills.join(', ') || 'Not specified'}
Responsibilities:
${jobAnalysis.responsibilities.map((r) => `- ${r}`).join('\n') || 'Not specified'}
Description:
${jobAnalysis.description}
${
  jobAnalysis.incompleteFlags.length > 0
    ? `\nIncomplete Job Specification Flags:\n${jobAnalysis.incompleteFlags.join('\n')}`
    : ''
}

CANDIDATE RESUME TEXT:
${(candidate.resumeText || '').slice(0, 24000)}`;

  const rawResult = await provider.generateStructuredJson({
    systemInstruction: SYSTEM_INSTRUCTION,
    userPrompt,
    timeoutMs: 25000,
  });

  const validated = aiEvaluationSchema.safeParse(rawResult);
  if (!validated.success) {
    const err = new Error('AI evaluation response failed schema validation.');
    err.code = 'MALFORMED_AI_RESPONSE';
    throw err;
  }

  const data = validated.data;
  const subScores = {
    skillsScore: clampScore(data.skillsScore),
    experienceScore: clampScore(data.experienceScore),
    projectScore: clampScore(data.projectScore),
    educationScore: clampScore(data.educationScore),
    requirementScore: clampScore(data.requirementScore),
  };

  // Enforce deterministic weighted calculation on the server
  const overallScore = computeWeightedScore(subScores);
  const { recommendation, matchCategory } = categorizeScore(overallScore);

  return {
    ...subScores,
    overallScore,
    matchingSkills: data.matchingSkills,
    missingSkills: data.missingSkills,
    relevantExperience: data.relevantExperience,
    projectEvidence: data.projectEvidence,
    strengths: data.strengths,
    concerns: data.concerns,
    reasoning: data.reasoning,
    recommendation,
    matchCategory,
    incompleteJobFlags: jobAnalysis.incompleteFlags,
    provider: provider.name,
  };
}
