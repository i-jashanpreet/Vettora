import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Candidate from '../models/Candidate.js';
import Evaluation from '../models/Evaluation.js';
import Job from '../models/Job.js';
import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';
import {
  detectResumeFormat,
  extractBasicContactDetails,
  extractResumeText,
} from '../utils/resumeParser.js';
import { analyzeResumeText } from './ai/resumeAnalyzer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RESUME_STORAGE_DIR = path.resolve(__dirname, '../../storage/resumes');

function assertValidObjectId(id, label = 'identifier') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
}

async function ensureStorageDir() {
  await fs.mkdir(RESUME_STORAGE_DIR, { recursive: true });
}

async function syncJobApplicationCount(jobId) {
  const count = await Candidate.countDocuments({ jobId });
  await Job.findByIdAndUpdate(jobId, { applicationCount: count });
  return count;
}

export async function uploadAndProcessResumes(userId, jobId, files) {
  assertValidObjectId(jobId, 'job ID');

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  if (!files || files.length === 0) {
    throw new AppError('Please attach at least one PDF or DOCX resume.', 400);
  }

  await ensureStorageDir();

  const results = [];

  for (const file of files) {
    const safeDisplayName = path.basename(file.originalname || 'resume');
    const detected = detectResumeFormat(file.buffer);

    if (!detected) {
      results.push({
        fileName: safeDisplayName,
        status: 'rejected',
        error: 'Unsupported or invalid file content. Only PDF and DOCX files are allowed.',
      });
      continue;
    }

    const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');

    const existingDuplicate = await Candidate.findOne({ jobId, fileHash });
    if (existingDuplicate) {
      results.push({
        fileName: safeDisplayName,
        status: 'duplicate',
        candidateId: existingDuplicate._id,
        error: 'This exact resume has already been uploaded for this job.',
      });
      continue;
    }

    const serverFileName = `${crypto.randomUUID()}.${detected.ext}`;
    const storagePath = path.join(RESUME_STORAGE_DIR, serverFileName);

    try {
      await fs.writeFile(storagePath, file.buffer, { mode: 0o600 });

      const parsed = await extractResumeText(file.buffer, detected.mimeType);
      const basicContact = parsed.text
        ? extractBasicContactDetails(parsed.text)
        : { fullName: null, email: null, phone: null };

      let extractedProfile = {
        fullName: basicContact.fullName,
        email: basicContact.email,
        phone: basicContact.phone,
        location: null,
        education: [],
        totalExperience: null,
        experienceYears: null,
        skills: [],
        projects: [],
        previousCompanies: [],
      };

      if (parsed.status === 'parsed' && parsed.text) {
        const aiExtracted = await analyzeResumeText(parsed.text);
        if (aiExtracted) {
          extractedProfile = {
            fullName: aiExtracted.fullName || basicContact.fullName,
            email: aiExtracted.email || basicContact.email,
            phone: aiExtracted.phone || basicContact.phone,
            location: aiExtracted.location || null,
            education: aiExtracted.education || [],
            totalExperience: aiExtracted.totalExperience || null,
            experienceYears: aiExtracted.experienceYears ?? null,
            skills: aiExtracted.skills || [],
            projects: aiExtracted.projects || [],
            previousCompanies: aiExtracted.previousCompanies || [],
          };
        }
      }

      const candidate = await Candidate.create({
        jobId,
        ...extractedProfile,
        resumeFileName: safeDisplayName,
        resumeStoragePath: storagePath,
        resumeMimeType: detected.mimeType,
        resumeFileSize: file.size,
        fileHash,
        resumeText: parsed.text,
        parsingStatus: parsed.status,
        parsingError: parsed.error,
        screeningStatus: 'pending',
        uploadedBy: userId,
      });

      results.push({
        fileName: safeDisplayName,
        status: parsed.status === 'parsed' ? 'uploaded' : parsed.status,
        candidate: candidate.toJSON(),
        error: parsed.error,
      });
    } catch (err) {
      await fs.unlink(storagePath).catch(() => {});
      results.push({
        fileName: safeDisplayName,
        status: 'failed',
        error:
          err.code === 11000
            ? 'Duplicate resume detected for this job.'
            : 'Failed to process resume file.',
      });
    }
  }

  const totalApplications = await syncJobApplicationCount(jobId);

  const successfulCount = results.filter(
    (r) => r.status === 'uploaded' || r.status === 'ocr_required'
  ).length;

  if (successfulCount > 0) {
    await Activity.create({
      userId,
      type: 'resumes_uploaded',
      title: 'Resumes uploaded',
      description: `${successfulCount} resume${successfulCount === 1 ? '' : 's'} added to ${job.title}`,
      entityId: job._id,
      entityType: 'Job',
    });
  }

  return {
    jobId,
    totalApplications,
    results,
  };
}

export async function listResumesByJob(userId, jobId) {
  assertValidObjectId(jobId, 'job ID');

  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new AppError('Job opening not found.', 404);
  }

  const candidates = await Candidate.find({ jobId, uploadedBy: userId }).sort({
    createdAt: -1,
  });

  return {
    job,
    candidates,
    total: candidates.length,
  };
}

export async function getResumeById(userId, candidateId) {
  assertValidObjectId(candidateId, 'candidate ID');

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  });

  if (!candidate) {
    throw new AppError('Candidate resume not found.', 404);
  }

  return candidate;
}

export async function deleteResume(userId, candidateId) {
  assertValidObjectId(candidateId, 'candidate ID');

  const candidate = await Candidate.findOne({
    _id: candidateId,
    uploadedBy: userId,
  }).select('+resumeStoragePath');

  if (!candidate) {
    throw new AppError('Candidate resume not found.', 404);
  }

  const storagePath = candidate.resumeStoragePath;
  const jobId = candidate.jobId;

  await Promise.all([
    Candidate.deleteOne({ _id: candidate._id }),
    Evaluation.deleteMany({ candidateId: candidate._id }),
  ]);

  if (storagePath) {
    await fs.unlink(storagePath).catch(() => {});
  }

  await syncJobApplicationCount(jobId);

  return { deletedId: candidate._id, jobId };
}
