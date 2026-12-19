import { asyncHandler } from '../utils/asyncHandler.js';
import * as resumeService from '../services/resumeService.js';

export const uploadResumes = asyncHandler(async (req, res) => {
  const { jobId } = req.body;
  const data = await resumeService.uploadAndProcessResumes(
    req.user._id,
    jobId,
    req.files
  );

  res.status(201).json({
    success: true,
    message: 'Resume batch processed.',
    data,
  });
});

export const getResumesByJob = asyncHandler(async (req, res) => {
  const data = await resumeService.listResumesByJob(req.user._id, req.params.jobId);
  res.status(200).json({
    success: true,
    data,
  });
});

export const getResumeById = asyncHandler(async (req, res) => {
  const candidate = await resumeService.getResumeById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    data: { candidate },
  });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const data = await resumeService.deleteResume(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Resume deleted successfully.',
    data,
  });
});
