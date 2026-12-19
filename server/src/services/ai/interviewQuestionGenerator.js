import mongoose from 'mongoose';
import { z } from 'zod';
import Candidate from '../../models/Candidate.js';
import Job from '../../models/Job.js';
import { AppError } from '../../utils/AppError.js';
import { getAIProvider } from './index.js';

export const QUESTION_CATEGORIES = [
  'Technical',
  'Project-based',
  'Problem-solving',
  'Experience-based',
  'Role-specific',
];

const singleQuestionSchema = z.object({
  question: z.string().trim().min(10),
  category: z.enum([
    'Technical',
    'Project-based',
    'Problem-solving',
    'Experience-based',
    'Role-specific',
  ]),
  whyItMatters: z.string().trim().min(10),
  strongAnswer: z.string().trim().min(10),
});

const interviewQuestionsResponseSchema = z.object({
  questions: z.array(singleQuestionSchema).min(6).max(12),
});

const SYSTEM_INSTRUCTION = `You are an expert technical interviewer preparing personalized, structured interview questions for a recruiter.

RULES:
1. Base questions strictly on the provided job description and the candidate's actual resume, projects, skills, and experience.
2. NEVER invent candidate projects, employers, or skills that are not present in the resume.
3. Generate 8 to 10 questions covering all 5 categories:
   - "Technical"
   - "Project-based"
   - "Problem-solving"
   - "Experience-based"
   - "Role-specific"
4. Return strict JSON matching this exact schema:
{
  "questions": [
    {
      "question": string,
      "category": "Technical" | "Project-based" | "Problem-solving" | "Experience-based" | "Role-specific",
      "whyItMatters": string,
      "strongAnswer": string
    }
  ]
}`;

export async function generateInterviewQuestions(userId, candidateId) {
  if (!mongoose.Types.ObjectId.isValid(candidateId)) {
    throw new AppError('Invalid candidate ID.', 400);
  }

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  });

  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const job = await Job.findOne({ _id: candidate.jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Associated job opening not found.', 404);
  }

  const provider = getAIProvider();

  const userPrompt = `JOB DESCRIPTION:
Title: ${job.title}
Department: ${job.department}
Experience Required: ${job.experience}
Required Skills: ${(job.requiredSkills || []).join(', ') || 'Not specified'}
Responsibilities: ${(job.responsibilities || []).join('; ') || 'Not specified'}
Description: ${job.description}

CANDIDATE PROFILE:
Name: ${candidate.fullName || 'Candidate'}
Total Experience: ${candidate.totalExperience || 'Not specified'}
Skills: ${(candidate.skills || []).join(', ') || 'Not specified'}
Previous Companies: ${(candidate.previousCompanies || []).join(', ') || 'Not specified'}
Projects: ${
    (candidate.projects || [])
      .map((p) => `${p.name || 'Project'}: ${p.description || ''}`)
      .join(' | ') || 'Not specified'
  }
Resume Excerpt:
${(candidate.resumeText || '').slice(0, 14000)}`;

  const raw = await provider.generateStructuredJson({
    systemInstruction: SYSTEM_INSTRUCTION,
    userPrompt,
    timeoutMs: 25000,
  });

  const parsed = interviewQuestionsResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError(
      'AI returned an invalid interview questions format. Please retry.',
      502
    );
  }

  candidate.interviewQuestions = parsed.data.questions.slice(0, 10);
  await candidate.save();

  return {
    candidateId: candidate._id,
    jobId: job._id,
    questions: candidate.interviewQuestions,
  };
}
