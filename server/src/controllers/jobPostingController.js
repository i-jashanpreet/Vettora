import { asyncHandler } from '../utils/asyncHandler.js';
import * as jobPostingService from '../services/jobPostingService.js';

export const createJobPosting = asyncHandler(async (req, res) => {
  const posting = await jobPostingService.createJobPosting(
    req.user._id,
    req.body
  );
  res.status(201).json({
    success: true,
    message: 'Job posting saved successfully.',
    data: { posting },
  });
});

export const getJobPostings = asyncHandler(async (req, res) => {
  const postings = await jobPostingService.listJobPostings(req.user._id);
  res.status(200).json({
    success: true,
    data: { postings },
  });
});

export const getJobPostingById = asyncHandler(async (req, res) => {
  const posting = await jobPostingService.getJobPostingById(
    req.user._id,
    req.params.id
  );
  res.status(200).json({
    success: true,
    data: { posting },
  });
});

export const updateJobPosting = asyncHandler(async (req, res) => {
  const posting = await jobPostingService.updateJobPosting(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Job posting updated successfully.',
    data: { posting },
  });
});

export const deleteJobPosting = asyncHandler(async (req, res) => {
  await jobPostingService.deleteJobPosting(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Job posting deleted successfully.',
  });
});
