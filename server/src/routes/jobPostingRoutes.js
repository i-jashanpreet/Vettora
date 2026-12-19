import { Router } from 'express';
import * as jobPostingController from '../controllers/jobPostingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createJobPostingSchema,
  updateJobPostingSchema,
} from '../validators/jobPostingValidator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(validate(createJobPostingSchema), jobPostingController.createJobPosting)
  .get(jobPostingController.getJobPostings);

router
  .route('/:id')
  .get(jobPostingController.getJobPostingById)
  .put(validate(updateJobPostingSchema), jobPostingController.updateJobPosting)
  .delete(jobPostingController.deleteJobPosting);

export default router;
