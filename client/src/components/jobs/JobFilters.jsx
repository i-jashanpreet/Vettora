import { Search } from 'lucide-react';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { JOB_STATUSES } from '../../constants/jobOptions.js';

export function JobFilters({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  departments = [],
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
}) {
  const departmentOptions = [
    { value: 'all', label: 'All Departments' },
    ...departments.map((dept) => ({ value: dept, label: dept })),
  ];

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    ...JOB_STATUSES,
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'title', label: 'Title (A–Z)' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      <Input
        leftIcon={Search}
        placeholder="Search jobs by title..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search jobs by title"
      />

      <Select
        value={department}
        onChange={(e) => onDepartmentChange(e.target.value)}
        options={departmentOptions}
        aria-label="Filter by department"
      />

      <Select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        options={statusOptions}
        aria-label="Filter by status"
      />

      <Select
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        options={sortOptions}
        aria-label="Sort jobs"
      />
    </div>
  );
}
