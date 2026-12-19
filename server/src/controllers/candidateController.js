import { asyncHandler } from '../utils/asyncHandler.js';
import * as candidateService from '../services/candidateService.js';
import { compareCandidates } from '../services/ai/candidateComparisonService.js';

export const listCandidates = asyncHandler(async (req, res) => {
  const data = await candidateService.listCandidates(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data,
  });
});

export const getCandidatesByJob = asyncHandler(async (req, res) => {
  const data = await candidateService.getCandidatesByJob(
    req.user._id,
    req.params.jobId
  );
  res.status(200).json({
    success: true,
    data,
  });
});

export const getCandidateProfile = asyncHandler(async (req, res) => {
  const data = await candidateService.getCandidateProfile(
    req.user._id,
    req.params.id
  );
  res.status(200).json({
    success: true,
    data,
  });
});

export const updateCandidateStatus = asyncHandler(async (req, res) => {
  const candidate = await candidateService.updateCandidateStatus(
    req.user._id,
    req.params.id,
    req.body.recruiterStatus
  );
  res.status(200).json({
    success: true,
    message: 'Candidate status updated.',
    data: { candidate },
  });
});

export const downloadCandidateResume = asyncHandler(async (req, res) => {
  const { filePath, fileName, mimeType } =
    await candidateService.getSecureResumeFile(req.user._id, req.params.id);

  const disposition = req.query.download === 'true' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', mimeType);
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename="${encodeURIComponent(fileName)}"`
  );
  res.sendFile(filePath);
});

export const compareJobCandidates = asyncHandler(async (req, res) => {
  const data = await compareCandidates(req.user._id, req.body);
  res.status(200).json({
    success: true,
    data,
  });
});
