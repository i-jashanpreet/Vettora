import { asyncHandler } from '../utils/asyncHandler.js';
import * as screeningService from '../services/screeningService.js';

export const startScreening = asyncHandler(async (req, res) => {
  const data = await screeningService.startJobScreening(
    req.user._id,
    req.params.jobId,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'AI screening batch completed.',
    data,
  });
});

export const getScreeningResults = asyncHandler(async (req, res) => {
  const data = await screeningService.getJobScreeningResults(
    req.user._id,
    req.params.jobId,
    req.query
  );
  res.status(200).json({
    success: true,
    data,
  });
});

export const getCandidateScreeningDetails = asyncHandler(async (req, res) => {
  const data = await screeningService.getCandidateScreeningDetails(
    req.user._id,
    req.params.candidateId
  );
  res.status(200).json({
    success: true,
    data,
  });
});

export const recalculateScreening = asyncHandler(async (req, res) => {
  const data = await screeningService.recalculateJobScreening(
    req.user._id,
    req.params.jobId
  );
  res.status(200).json({
    success: true,
    message: 'Screening scores recalculated.',
    data,
  });
});
