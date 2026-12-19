import { Router } from 'express';
import * as screeningController from '../controllers/screeningController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  screeningResultsQuerySchema,
  startScreeningSchema,
} from '../validators/screeningValidator.js';

const router = Router();

router.use(protect);

router.post(
  '/:jobId/start',
  validate(startScreeningSchema),
  screeningController.startScreening
);
router.get(
  '/:jobId/results',
  validate(screeningResultsQuerySchema, 'query'),
  screeningController.getScreeningResults
);
router.get('/candidate/:candidateId', screeningController.getCandidateScreeningDetails);
router.post('/:jobId/recalculate', screeningController.recalculateScreening);

export default router;
