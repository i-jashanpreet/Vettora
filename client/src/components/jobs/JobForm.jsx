import { useState } from 'react';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import {
  EMPLOYMENT_TYPES,
  WORK_MODES,
  JOB_STATUSES,
  DEPARTMENT_SUGGESTIONS,
} from '../../constants/jobOptions.js';

function toCommaString(arr) {
  return Array.isArray(arr) ? arr.join(', ') : arr || '';
}

function toLineString(arr) {
  return Array.isArray(arr) ? arr.join('\n') : arr || '';
}

export function JobForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Save Job',
  isSubmitting = false,
  serverError = '',
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    department: initialValues.department || '',
    employmentType: initialValues.employmentType || 'Full-time',
    workMode: initialValues.workMode || 'Hybrid',
    location: initialValues.location || '',
    experience: initialValues.experience || '',
    salaryRange: initialValues.salaryRange || '',
    description: initialValues.description || '',
    requiredSkills: toCommaString(initialValues.requiredSkills),
    preferredSkills: toCommaString(initialValues.preferredSkills),
    education: initialValues.education || '',
    responsibilities: toLineString(initialValues.responsibilities),
    openings: initialValues.openings ?? 1,
    status: initialValues.status || 'active',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      nextErrors.title = 'Job title must be at least 2 characters.';
    }
    if (!form.department.trim() || form.department.trim().length < 2) {
      nextErrors.department = 'Department is required.';
    }
    if (!form.location.trim() || form.location.trim().length < 2) {
      nextErrors.location = 'Location is required.';
    }
    if (!form.experience.trim()) {
      nextErrors.experience = 'Experience requirement is required.';
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      nextErrors.description = 'Job description must be at least 20 characters.';
    }
    const openingsNum = Number(form.openings);
    if (!Number.isInteger(openingsNum) || openingsNum < 1) {
      nextErrors.openings = 'Openings must be at least 1.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    onSubmit({
      ...form,
      openings: Number(form.openings),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {serverError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error">
          {serverError}
        </div>
      )}

      <Card>
        <h2 className="text-sm font-semibold text-vettora-navy mb-4">
          Role Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Job Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Senior Full-Stack Engineer"
            error={errors.title}
            required
          />

          <div>
            <Input
              label="Department"
              name="department"
              list="vettora-departments"
              value={form.department}
              onChange={handleChange}
              placeholder="e.g. Engineering"
              error={errors.department}
              required
            />
            <datalist id="vettora-departments">
              {DEPARTMENT_SUGGESTIONS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </div>

          <Select
            label="Employment Type"
            name="employmentType"
            value={form.employmentType}
            onChange={handleChange}
            options={EMPLOYMENT_TYPES}
          />

          <Select
            label="Work Mode"
            name="workMode"
            value={form.workMode}
            onChange={handleChange}
            options={WORK_MODES}
          />

          <Input
            label="Location"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. San Francisco, CA or Remote"
            error={errors.location}
            required
          />

          <Input
            label="Experience Required"
            name="experience"
            value={form.experience}
            onChange={handleChange}
            placeholder="e.g. 4–6 years"
            error={errors.experience}
            required
          />

          <Input
            label="Salary Range"
            name="salaryRange"
            value={form.salaryRange}
            onChange={handleChange}
            placeholder="e.g. $140,000 – $175,000"
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Number of Openings"
              name="openings"
              type="number"
              min={1}
              max={500}
              value={form.openings}
              onChange={handleChange}
              error={errors.openings}
              required
            />

            <Select
              label="Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              options={JOB_STATUSES}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-vettora-navy mb-4">
          Requirements & Description
        </h2>
        <div className="space-y-4">
          <Textarea
            label="Job Description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the role mission, team context, and impact..."
            error={errors.description}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Required Skills"
              name="requiredSkills"
              value={form.requiredSkills}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB, TypeScript"
              hint="Separate skills with commas"
            />

            <Input
              label="Preferred Skills"
              name="preferredSkills"
              value={form.preferredSkills}
              onChange={handleChange}
              placeholder="AWS, Docker, GraphQL"
              hint="Separate skills with commas"
            />
          </div>

          <Input
            label="Education Requirements"
            name="education"
            value={form.education}
            onChange={handleChange}
            placeholder="e.g. Bachelor's degree in Computer Science or equivalent experience"
          />

          <Textarea
            label="Key Responsibilities"
            name="responsibilities"
            rows={4}
            value={form.responsibilities}
            onChange={handleChange}
            placeholder={"Design and ship scalable APIs\nCollaborate with product and design\nMentor junior engineers"}
            hint="Enter one responsibility per line"
          />
        </div>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
