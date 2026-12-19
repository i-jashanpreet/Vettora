export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const JOB_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'paused', label: 'Paused' },
  { value: 'closed', label: 'Closed' },
];

export const JOB_STATUS_BADGE_MAP = {
  active: { label: 'Active', variant: 'success' },
  draft: { label: 'Draft', variant: 'neutral' },
  paused: { label: 'Paused', variant: 'warning' },
  closed: { label: 'Closed', variant: 'error' },
};

export const DEPARTMENT_SUGGESTIONS = [
  'Engineering',
  'Product',
  'Design',
  'Data Science',
  'Marketing',
  'Sales',
  'Operations',
  'People & HR',
  'Finance',
];
