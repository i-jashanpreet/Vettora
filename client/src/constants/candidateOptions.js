export const RECRUITER_PIPELINE_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'hired', label: 'Hired' },
  { value: 'archived', label: 'Archived' },
];

export const RECRUITER_STATUS_BADGE_MAP = {
  new: { label: 'New', variant: 'neutral' },
  pending_review: { label: 'New', variant: 'neutral' },
  under_review: { label: 'Under Review', variant: 'violet' },
  shortlisted: { label: 'Shortlisted', variant: 'success' },
  interview: { label: 'Interview', variant: 'violet' },
  on_hold: { label: 'On Hold', variant: 'warning' },
  hired: { label: 'Hired', variant: 'success' },
  archived: { label: 'Archived', variant: 'neutral' },
  rejected: { label: 'Archived', variant: 'neutral' },
};

export const STATUSES_REQUIRING_CONFIRMATION = [
  'shortlisted',
  'hired',
  'archived',
];
