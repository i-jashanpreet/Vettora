import { Router } from 'express';
import authRoutes from './authRoutes.js';
import jobRoutes from './jobRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import screeningRoutes from './screeningRoutes.js';
import candidateRoutes from './candidateRoutes.js';
import aiRoutes from './aiRoutes.js';
import jobPostingRoutes from './jobPostingRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'vettora-api',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/jobs', jobRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/resumes', resumeRoutes);
router.use('/screening', screeningRoutes);
router.use('/candidates', candidateRoutes);
router.use('/ai', aiRoutes);
router.use('/job-postings', jobPostingRoutes);

export default router;
