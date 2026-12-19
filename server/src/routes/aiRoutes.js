import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  generateInterviewQuestionsSchema,
  generateJobDescriptionSchema,
  recommendPlatformsSchema,
  regenerateJobSectionSchema,
} from '../validators/aiValidator.js';

const router = Router();

router.use(protect);

router.post(
  '/generate-interview-questions',
  validate(generateInterviewQuestionsSchema),
  aiController.generateCandidateInterviewQuestions
);
router.post(
  '/generate-job-description',
  validate(generateJobDescriptionSchema),
  aiController.generateJobPosting
);
router.post(
  '/regenerate-job-section',
  validate(regenerateJobSectionSchema),
  aiController.regenerateJobPostingSection
);
router.post(
  '/recommend-platforms',
  validate(recommendPlatformsSchema),
  aiController.recommendRecruitmentPlatforms
);

export default router;
