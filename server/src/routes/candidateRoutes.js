import { Router } from 'express';
import * as candidateController from '../controllers/candidateController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  candidateListQuerySchema,
  compareCandidatesSchema,
  updateCandidateStatusSchema,
} from '../validators/candidateValidator.js';

const router = Router();

router.use(protect);

router.get(
  '/',
  validate(candidateListQuerySchema, 'query'),
  candidateController.listCandidates
);
router.post(
  '/compare',
  validate(compareCandidatesSchema),
  candidateController.compareJobCandidates
);
router.get('/job/:jobId', candidateController.getCandidatesByJob);
router.get('/:id', candidateController.getCandidateProfile);
router.get('/:id/resume', candidateController.downloadCandidateResume);
router.patch(
  '/:id/status',
  validate(updateCandidateStatusSchema),
  candidateController.updateCandidateStatus
);

export default router;
