import { useRef, useState } from 'react';
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { cn } from '../../utils/cn.js';

const MAX_FILES = 50;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx'];
const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeDropzone({
  disabled = false,
  isUploading = false,
  uploadProgress = 0,
  onUpload,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);

  const validateAndAddFiles = (incomingList) => {
    const incoming = Array.from(incomingList || []);
    if (incoming.length === 0) return;

    const nextErrors = [];
    const validToAdd = [];

    for (const file of incoming) {
      const lowerName = file.name.toLowerCase();
      const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) =>
        lowerName.endsWith(ext)
      );
      const hasValidMime =
        !file.type || ACCEPTED_MIME_TYPES.includes(file.type);

      if (!hasValidExt || !hasValidMime) {
        nextErrors.push(
          `${file.name}: Unsupported format. Only PDF and DOCX files are accepted.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        nextErrors.push(
          `${file.name}: Exceeds 10 MB maximum file size (${formatBytes(file.size)}).`
        );
        continue;
      }

      const alreadyQueued = queuedFiles.some(
        (existing) =>
          existing.name === file.name && existing.size === file.size
      );
      if (!alreadyQueued) {
        validToAdd.push(file);
      }
    }

    const combined = [...queuedFiles, ...validToAdd];
    if (combined.length > MAX_FILES) {
      nextErrors.push(
        `Maximum ${MAX_FILES} files allowed per batch. Extra files were ignored.`
      );
      setQueuedFiles(combined.slice(0, MAX_FILES));
    } else {
      setQueuedFiles(combined);
    }

    setValidationErrors(nextErrors);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    validateAndAddFiles(e.dataTransfer.files);
  };

  const removeFile = (index) => {
    setQueuedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUploadClick = async () => {
    if (queuedFiles.length === 0 || disabled || isUploading) return;
    const ok = await onUpload(queuedFiles);
    if (ok) {
      setQueuedFiles([]);
      setValidationErrors([]);
    }
  };

  return (
    <Card>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!disabled && !isUploading) inputRef.current?.click();
        }}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
          isDragging
            ? 'border-vettora-violet bg-vettora-lavender/40'
            : 'border-vettora-border bg-slate-50/50 hover:border-vettora-violet/50 hover:bg-slate-50',
          (disabled || isUploading) && 'opacity-60 cursor-not-allowed'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          disabled={disabled || isUploading}
          onChange={(e) => {
            validateAndAddFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="h-11 w-11 rounded-xl bg-vettora-lavender text-vettora-violet flex items-center justify-center mx-auto mb-3">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-vettora-navy">
          Drag and drop candidate resumes here, or click to browse
        </p>
        <p className="mt-1 text-xs text-vettora-slate">
          Supports PDF and DOCX · Up to {MAX_FILES} files per batch · Max 10 MB per file
        </p>
      </div>

      {validationErrors.length > 0 && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 space-y-1">
          {validationErrors.map((err, idx) => (
            <p key={idx} className="text-xs text-vettora-error flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{err}</span>
            </p>
          ))}
        </div>
      )}

      {queuedFiles.length > 0 && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-vettora-navy">
              Ready to upload ({queuedFiles.length}{' '}
              {queuedFiles.length === 1 ? 'file' : 'files'})
            </p>
            {!isUploading && (
              <button
                type="button"
                onClick={() => setQueuedFiles([])}
                className="text-xs text-vettora-slate hover:text-vettora-error"
              >
                Clear queue
              </button>
            )}
          </div>

          <ul className="divide-y divide-vettora-border border border-vettora-border rounded-lg max-h-52 overflow-y-auto bg-white">
            {queuedFiles.map((file, idx) => (
              <li
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center justify-between px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-vettora-violet shrink-0" />
                  <span className="font-medium text-vettora-navy truncate">
                    {file.name}
                  </span>
                  <span className="text-vettora-slate shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </div>
                {!isUploading && (
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="p-1 rounded text-vettora-slate hover:text-vettora-error hover:bg-red-50"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>

          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-vettora-slate">Uploading & extracting resumes...</span>
                <span className="font-medium text-vettora-navy tabular-nums">
                  {uploadProgress}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-vettora-violet transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={handleUploadClick}
              isLoading={isUploading}
              disabled={disabled}
            >
              Upload {queuedFiles.length}{' '}
              {queuedFiles.length === 1 ? 'Resume' : 'Resumes'}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
