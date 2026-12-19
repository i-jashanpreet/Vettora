import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/stats', dashboardController.getStats);
router.get('/activity', dashboardController.getActivity);

export default router;
