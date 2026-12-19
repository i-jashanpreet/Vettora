import { z } from 'zod';
import { getAIProvider } from './index.js';

/**
 * Verified platform catalog.
 * Only factual platform metadata (official URLs, general audience focus, known pros/cons)
 * is stored here—no fabricated pricing, traffic stats, or direct publishing claims.
 */
const VERIFIED_PLATFORMS = [
  {
    platformId: 'linkedin',
    platformName: 'LinkedIn Jobs',
    targetAudience: 'Mid-to-senior professionals, tech, product, and corporate roles globally',
    advantages: [
      'Strong passive candidate reach and professional profile context',
      'Supports detailed role, seniority, and skill-based discovery',
    ],
    limitations: [
      'Promoted listings typically require paid budget for higher visibility',
      'Popular roles can attract high volumes of under-qualified applicants',
    ],
    officialUrl: 'https://www.linkedin.com/jobs/',
    isVerifiedFact: true,
  },
  {
    platformId: 'indeed',
    platformName: 'Indeed',
    targetAudience: 'Broad cross-industry candidates across entry, mid, and operational roles',
    advantages: [
      'Wide geographic reach across diverse industries and experience levels',
      'Supports both organic job aggregation and sponsored placements',
    ],
    limitations: [
      'Less specialized filtering for niche engineering or startup roles',
      'May require stricter screening due to high inbound volume',
    ],
    officialUrl: 'https://www.indeed.com/',
    isVerifiedFact: true,
  },
  {
    platformId: 'wellfound',
    platformName: 'Wellfound (formerly AngelList Talent)',
    targetAudience: 'Startup-oriented engineers, designers, product managers, and early hires',
    advantages: [
      'Attracts candidates specifically interested in startups and equity-based roles',
      'Displays role expectations and startup stage upfront',
    ],
    limitations: [
      'Smaller candidate pool for non-tech or enterprise corporate roles',
      'Best suited for startup and growth-stage companies',
    ],
    officialUrl: 'https://wellfound.com/',
    isVerifiedFact: true,
  },
  {
    platformId: 'naukri',
    platformName: 'Naukri',
    targetAudience: 'Professionals and technical talent primarily in India across all levels',
    advantages: [
      'Extensive active candidate database in the Indian job market',
      'Strong coverage for IT, engineering, finance, and enterprise roles',
    ],
    limitations: [
      'Primarily India-focused; limited reach for non-India locations',
      'Requires active recruiter filtering for specialized niche roles',
    ],
    officialUrl: 'https://www.naukri.com/',
    isVerifiedFact: true,
  },
  {
    platformId: 'cutshort',
    platformName: 'Cutshort',
    targetAudience: 'Tech, product, and startup professionals in India and remote-friendly teams',
    advantages: [
      'Focused on curated tech and startup hiring',
      'Attracts active software and product talent',
    ],
    limitations: [
      'Smaller overall pool outside technology and startup functions',
      'Primarily focused on India and remote-first tech hubs',
    ],
    officialUrl: 'https://cutshort.io/',
    isVerifiedFact: true,
  },
  {
    platformId: 'internshala',
    platformName: 'Internshala',
    targetAudience: 'Students, recent graduates, and entry-level internship candidates',
    advantages: [
      'Purpose-built for internships and fresher/entry-level hiring',
      'High engagement from university students and early-career applicants',
    ],
    limitations: [
      'Not suitable for mid-level, senior, or leadership positions',
      'Primarily focused on India',
    ],
    officialUrl: 'https://internshala.com/',
    isVerifiedFact: true,
  },
  {
    platformId: 'tech_communities',
    platformName: 'Specialist Developer & Design Communities',
    targetAudience: 'Niche engineers, open-source contributors, AI/ML researchers, and designers',
    advantages: [
      'High signal-to-noise ratio for specialized technical skills',
      'Reaches practitioners who may not browse traditional job boards',
    ],
    limitations: [
      'Fragmented across communities (e.g., GitHub Discussions, Hacker News Who is Hiring, Dribbble)',
      'Manual posting and community etiquette required',
    ],
    officialUrl: 'https://news.ycombinator.com/jobs',
    isVerifiedFact: true,
  },
];

const aiReasoningSchema = z.object({
  recommendations: z.array(
    z.object({
      platformId: z.string(),
      suitabilityScore: z.number().min(0).max(100),
      suitabilityReason: z.string().trim().min(10),
    })
  ),
});

function computeBaselineSuitability(platform, job) {
  const title = (job.title || '').toLowerCase();
  const dept = (job.department || '').toLowerCase();
  const location = (job.location || '').toLowerCase();
  const empType = (job.employmentType || '').toLowerCase();
  const exp = (job.experienceLevel || job.experience || '').toLowerCase();
  const isIndia =
    location.includes('india') ||
    location.includes('bengaluru') ||
    location.includes('bangalore') ||
    location.includes('mumbai') ||
    location.includes('delhi') ||
    location.includes('hyderabad') ||
    location.includes('pune');
  const isTech =
    dept.includes('eng') ||
    dept.includes('data') ||
    dept.includes('product') ||
    dept.includes('design') ||
    title.includes('engineer') ||
    title.includes('developer') ||
    title.includes('designer');
  const isIntern =
    empType.includes('intern') ||
    title.includes('intern') ||
    exp.includes('0') ||
    exp.includes('fresher');

  let score = 65;
  let reason = `General suitability for ${job.title || 'this role'}.`;

  switch (platform.platformId) {
    case 'linkedin':
      score = isIntern ? 68 : 88;
      reason = 'Strong fit for professional networking and direct skill-targeted outreach.';
      break;
    case 'indeed':
      score = 78;
      reason = 'Broad cross-industry reach for active job seekers in this location.';
      break;
    case 'wellfound':
      score = isTech ? 84 : 62;
      reason = isTech
        ? 'Well-suited for reaching product and engineering talent open to modern teams.'
        : 'Moderate fit outside core product and engineering functions.';
      break;
    case 'naukri':
      score = isIndia ? 89 : 35;
      reason = isIndia
        ? 'High relevance for active candidates in the Indian market.'
        : 'Lower suitability because the role location is outside India.';
      break;
    case 'cutshort':
      score = isIndia && isTech ? 85 : isTech ? 60 : 35;
      reason =
        isIndia && isTech
          ? 'Strong match for India-based or remote tech hiring.'
          : 'Most effective for India-focused technology roles.';
      break;
    case 'internshala':
      score = isIntern ? 92 : 20;
      reason = isIntern
        ? 'Specifically designed for internship and entry-level campus talent.'
        : 'Not recommended for experienced or senior-level roles.';
      break;
    case 'tech_communities':
      score = isTech ? 80 : 30;
      reason = isTech
        ? 'High-signal channel for reaching specialized technical practitioners.'
        : 'Primarily oriented toward software and design practitioners.';
      break;
    default:
      break;
  }

  return { score, reason };
}

export async function recommendPlatforms(jobInput) {
  const provider = getAIProvider();
  let aiMap = new Map();

  if (provider.isConfigured()) {
    try {
      const raw = await provider.generateStructuredJson({
        systemInstruction: `You are a recruitment channel advisor. Rank the provided verified platforms for the given job.
RULES:
1. NEVER invent pricing, user counts, or conversion statistics.
2. Score each platformId from 0 to 100 based strictly on role, experience level, location, employment type, and budget.
3. Return strict JSON: { "recommendations": [{ "platformId": string, "suitabilityScore": number, "suitabilityReason": string }] }`,
        userPrompt: `JOB DETAILS:
Title: ${jobInput.title || 'Not specified'}
Department: ${jobInput.department || 'Not specified'}
Location: ${jobInput.location || 'Not specified'}
Employment Type: ${jobInput.employmentType || 'Full-time'}
Work Mode: ${jobInput.workMode || 'Hybrid'}
Experience Level: ${jobInput.experienceLevel || jobInput.experience || 'Not specified'}
Hiring Budget: ${jobInput.budget || 'Not specified'}

PLATFORMS TO EVALUATE:
${VERIFIED_PLATFORMS.map(
  (p) => `- ${p.platformId} (${p.platformName}): ${p.targetAudience}`
).join('\n')}`,
        timeoutMs: 18000,
      });

      const parsed = aiReasoningSchema.safeParse(raw);
      if (parsed.success) {
        aiMap = new Map(
          parsed.data.recommendations.map((r) => [r.platformId, r])
        );
      }
    } catch {
      // Fall back cleanly to deterministic suitability scoring without failing
    }
  }

  const recommendations = VERIFIED_PLATFORMS.map((platform) => {
    const aiRec = aiMap.get(platform.platformId);
    const baseline = computeBaselineSuitability(platform, jobInput);

    return {
      ...platform,
      suitabilityScore: Math.max(
        0,
        Math.min(100, Math.round(aiRec?.suitabilityScore ?? baseline.score))
      ),
      suitabilityReason: aiRec?.suitabilityReason || baseline.reason,
      reasoningSource: aiRec ? 'AI Suitability Assessment' : 'Rule-based Assessment',
    };
  });

  recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  return {
    recommendations,
    disclaimer:
      'Platform descriptions and official links are verified catalog facts. Suitability scores and reasoning are advisory assessments—Vettora does not publish directly to external job boards.',
  };
}
