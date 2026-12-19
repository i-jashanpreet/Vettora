import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export const MAX_RESUME_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_RESUME_BATCH_COUNT = 50;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_SIZE,
    files: MAX_RESUME_BATCH_COUNT,
  },
});

export function handleResumeUploadMiddleware(req, res, next) {
  const uploader = upload.array('resumes', MAX_RESUME_BATCH_COUNT);

  uploader(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Each resume file must be 10 MB or smaller.', 400));
      }
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(
          new AppError(
            `You can upload at most ${MAX_RESUME_BATCH_COUNT} resumes per batch.`,
            400
          )
        );
      }
      return next(new AppError(`Upload error: ${err.message}`, 400));
    }

    return next(err);
  });
}
