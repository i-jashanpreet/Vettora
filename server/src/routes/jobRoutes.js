import { Router } from 'express';
import * as jobController from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createJobSchema,
  jobQuerySchema,
  updateJobSchema,
} from '../validators/jobValidator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(validate(createJobSchema), jobController.createJob)
  .get(validate(jobQuerySchema, 'query'), jobController.getJobs);

router
  .route('/:id')
  .get(jobController.getJobById)
  .put(validate(updateJobSchema), jobController.updateJob)
  .delete(jobController.deleteJob);

export default router;
