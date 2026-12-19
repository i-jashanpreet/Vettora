import { asyncHandler } from '../utils/asyncHandler.js';
import { generateInterviewQuestions } from '../services/ai/interviewQuestionGenerator.js';
import {
  generateJobDescription,
  regenerateJobSection,
} from '../services/ai/jobDescriptionGenerator.js';
import { recommendPlatforms } from '../services/ai/platformRecommendationService.js';

export const generateCandidateInterviewQuestions = asyncHandler(
  async (req, res) => {
    const data = await generateInterviewQuestions(
      req.user._id,
      req.body.candidateId
    );
    res.status(200).json({
      success: true,
      message: 'Interview questions generated successfully.',
      data,
    });
  }
);

export const generateJobPosting = asyncHandler(async (req, res) => {
  const posting = await generateJobDescription(req.body);
  res.status(200).json({
    success: true,
    message: 'Job posting generated successfully.',
    data: { posting },
  });
});

export const regenerateJobPostingSection = asyncHandler(async (req, res) => {
  const data = await regenerateJobSection(req.body);
  res.status(200).json({
    success: true,
    message: `Section "${data.section}" regenerated successfully.`,
    data,
  });
});

export const recommendRecruitmentPlatforms = asyncHandler(async (req, res) => {
  const data = await recommendPlatforms(req.body);
  res.status(200).json({
    success: true,
    data,
  });
});
