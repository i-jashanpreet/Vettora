import { Link } from 'react-router-dom';
import { Trash2, RotateCw, Eye, FileText, AlertTriangle } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const PARSING_BADGE = {
  parsed: { label: 'Parsed', variant: 'success' },
  pending: { label: 'Pending', variant: 'neutral' },
  ocr_required: { label: 'OCR Required', variant: 'warning' },
  failed: { label: 'Parse Failed', variant: 'error' },
};

const SCREENING_BADGE = {
  pending: { label: 'Not Screened', variant: 'neutral' },
  processing: { label: 'Screening...', variant: 'violet' },
  completed: { label: 'Screened', variant: 'success' },
  manual_review: { label: 'Manual Review', variant: 'warning' },
  failed: { label: 'Failed', variant: 'error' },
};

export function UploadedResumesList({
  candidates = [],
  onDelete,
  onRetryCandidate,
  isScreening = false,
}) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="px-5 pt-5 pb-3 border-b border-vettora-border">
        <CardHeader
          title={`Uploaded Resumes (${candidates.length})`}
          subtitle="Extracted candidate profiles and individual processing status"
          className="mb-0"
        />
      </div>

      {candidates.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={FileText}
            title="No resumes uploaded for this job yet"
            description="Drop PDF or DOCX resumes above to extract candidate details and prepare AI screening."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-vettora-border bg-slate-50/70">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                  File & Candidate
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                  Size
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                  Parsing Status
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate">
                  Screening Status
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vettora-border">
              {candidates.map((cand) => {
                const parseMeta =
                  PARSING_BADGE[cand.parsingStatus] || PARSING_BADGE.pending;
                const screenMeta =
                  SCREENING_BADGE[cand.screeningStatus] || SCREENING_BADGE.pending;
                const canRetry =
                  cand.parsingStatus === 'parsed' &&
                  (cand.screeningStatus === 'failed' ||
                    cand.screeningStatus === 'manual_review');

                return (
                  <tr key={cand._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5 text-sm">
                      <p className="font-medium text-vettora-navy">
                        {cand.fullName || 'Unidentified Candidate'}
                      </p>
                      <p className="text-xs text-vettora-slate">
                        {cand.resumeFileName}
                        {cand.email ? ` · ${cand.email}` : ''}
                      </p>
                      {cand.parsingError && (
                        <p className="mt-1 text-xs text-vettora-error flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>{cand.parsingError}</span>
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-vettora-slate tabular-nums">
                      {formatBytes(cand.resumeFileSize)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={parseMeta.variant} dot>
                        {parseMeta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={screenMeta.variant} dot>
                        {screenMeta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {cand.screeningStatus === 'completed' && (
                          <Link to={`/screening/candidate/${cand._id}`}>
                            <Button variant="ghost" size="sm" title="View evaluation">
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        )}
                        {canRetry && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isScreening}
                            onClick={() => onRetryCandidate(cand._id)}
                            title="Retry AI screening"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isScreening}
                          onClick={() => onDelete(cand)}
                          title="Delete resume"
                          className="hover:text-vettora-error hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
