import { asyncHandler } from '../utils/asyncHandler.js';
import * as dashboardService from '../services/dashboardService.js';

export const getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(req.user._id);
  res.status(200).json({
    success: true,
    data: stats,
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
  const activities = await dashboardService.getDashboardActivity(req.user._id, limit);
  res.status(200).json({
    success: true,
    data: { activities },
  });
});
