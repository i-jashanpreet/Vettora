import { Router } from 'express';
import * as resumeController from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { handleResumeUploadMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.post('/upload', handleResumeUploadMiddleware, resumeController.uploadResumes);
router.get('/job/:jobId', resumeController.getResumesByJob);
router.get('/:id', resumeController.getResumeById);
router.delete('/:id', resumeController.deleteResume);

export default router;
