import { asyncHandler } from '../utils/asyncHandler.js';
import * as jobService from '../services/jobService.js';

export const createJob = asyncHandler(async (req, res) => {
  const job = await jobService.createJob(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Job opening created successfully.',
    data: { job },
  });
});

export const getJobs = asyncHandler(async (req, res) => {
  const result = await jobService.listJobs(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await jobService.getJobById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    data: { job },
  });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await jobService.updateJob(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Job opening updated successfully.',
    data: { job },
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  await jobService.deleteJob(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Job opening deleted successfully.',
  });
});
