import { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Save,
  ExternalLink,
  Trash2,
  FileText,
  Globe,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  generateJobDescription,
  recommendPlatforms,
  regenerateJobSection,
} from '../../services/aiService.js';
import {
  createJobPosting,
  deleteJobPosting,
  fetchJobPostings,
  updateJobPosting,
} from '../../services/jobPostingService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card, CardHeader } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../../constants/jobOptions.js';
import { formatDate } from '../../utils/formatters.js';
import { cn } from '../../utils/cn.js';

const INITIAL_INPUTS = {
  title: '',
  companyName: '',
  department: '',
  location: '',
  employmentType: 'Full-time',
  workMode: 'Hybrid',
  experienceLevel: '',
  requiredSkills: '',
  preferredSkills: '',
  responsibilities: '',
  salaryRange: '',
  benefits: '',
  additionalInstructions: '',
  roughDescription: '',
  budget: '',
};

function linesToArray(text) {
  return String(text || '')
    .split('\n')
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

function commaToArray(text) {
  return String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function GeneratorPage() {
  const [activeTab, setActiveTab] = useState('generator');
  const [inputs, setInputs] = useState(INITIAL_INPUTS);

  const [posting, setPosting] = useState(null);
  const [editingPostingId, setEditingPostingId] = useState(null);
  const [postingStatus, setPostingStatus] = useState('draft');

  const [platforms, setPlatforms] = useState([]);
  const [platformDisclaimer, setPlatformDisclaimer] = useState('');

  const [savedPostings, setSavedPostings] = useState([]);
  const [postingToDelete, setPostingToDelete] = useState(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState('');
  const [isRecommending, setIsRecommending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSavedPostings = useCallback(async () => {
    try {
      const list = await fetchJobPostings();
      setSavedPostings(list || []);
    } catch {
      // Non-blocking on initial load
    }
  }, []);

  useEffect(() => {
    loadSavedPostings();
  }, [loadSavedPostings]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    setError('');
    setNotice('');
    setIsGenerating(true);

    try {
      const [generated, recRes] = await Promise.all([
        generateJobDescription(inputs),
        recommendPlatforms({
          title: inputs.title,
          department: inputs.department,
          location: inputs.location,
          employmentType: inputs.employmentType,
          workMode: inputs.workMode,
          experienceLevel: inputs.experienceLevel,
          budget: inputs.budget,
        }),
      ]);

      setPosting(generated);
      setPlatforms(recRes.recommendations || []);
      setPlatformDisclaimer(recRes.disclaimer || '');
      setNotice('Job posting and platform recommendations generated.');
    } catch (err) {
      setError(err.message || 'Failed to generate job posting.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRecommendPlatformsOnly = async () => {
    setError('');
    setIsRecommending(true);
    try {
      const recRes = await recommendPlatforms({
        title: posting?.title || inputs.title,
        department: inputs.department,
        location: inputs.location,
        employmentType: inputs.employmentType,
        workMode: inputs.workMode,
        experienceLevel: inputs.experienceLevel,
        budget: inputs.budget,
      });
      setPlatforms(recRes.recommendations || []);
      setPlatformDisclaimer(recRes.disclaimer || '');
    } catch (err) {
      setError(err.message || 'Failed to generate platform recommendations.');
    } finally {
      setIsRecommending(false);
    }
  };

  const handleRegenerateSection = async (section) => {
    if (!posting) return;
    setError('');
    setRegeneratingSection(section);
    try {
      const res = await regenerateJobSection({
        section,
        context: inputs,
        currentPosting: posting,
      });
      setPosting((prev) => ({ ...prev, [res.section]: res.value }));
      setNotice(`Regenerated "${section}" section.`);
    } catch (err) {
      setError(err.message || `Failed to regenerate ${section}.`);
    } finally {
      setRegeneratingSection('');
    }
  };

  const handleCopyFullPosting = async () => {
    if (!posting) return;
    const text = [
      posting.title,
      inputs.companyName ? `Company: ${inputs.companyName}` : '',
      inputs.location ? `Location: ${inputs.location} (${inputs.workMode})` : '',
      '',
      'OVERVIEW',
      posting.overview,
      '',
      'ABOUT THE ROLE',
      posting.aboutRole,
      '',
      'KEY RESPONSIBILITIES',
      ...(posting.responsibilities || []).map((r) => `• ${r}`),
      '',
      'REQUIRED QUALIFICATIONS',
      ...(posting.requiredQualifications || []).map((q) => `• ${q}`),
      '',
      'PREFERRED QUALIFICATIONS',
      ...(posting.preferredQualifications || []).map((q) => `• ${q}`),
      '',
      'REQUIRED TECHNICAL SKILLS',
      (posting.requiredSkills || []).join(', '),
      '',
      posting.benefits?.length ? 'BENEFITS & PERKS' : '',
      ...(posting.benefits || []).map((b) => `• ${b}`),
      '',
      'HOW TO APPLY',
      posting.applicationInstructions,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleSavePosting = async () => {
    if (!posting) return;
    setIsSaving(true);
    setError('');
    setNotice('');

    const payload = {
      title: posting.title,
      companyName: inputs.companyName,
      department: inputs.department,
      location: inputs.location,
      employmentType: inputs.employmentType,
      workMode: inputs.workMode,
      overview: posting.overview,
      aboutRole: posting.aboutRole,
      responsibilities: posting.responsibilities || [],
      requiredQualifications: posting.requiredQualifications || [],
      preferredQualifications: posting.preferredQualifications || [],
      requiredSkills: posting.requiredSkills || [],
      benefits: posting.benefits || [],
      applicationInstructions: posting.applicationInstructions || '',
      generatedContent: posting,
      recommendedPlatforms: platforms,
      status: postingStatus,
    };

    try {
      if (editingPostingId) {
        await updateJobPosting(editingPostingId, payload);
        setNotice('Saved job posting updated.');
      } else {
        const created = await createJobPosting(payload);
        setEditingPostingId(created._id);
        setNotice('Job posting saved to your workspace.');
      }
      await loadSavedPostings();
    } catch (err) {
      setError(err.message || 'Failed to save job posting.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSaved = (saved) => {
    setEditingPostingId(saved._id);
    setPostingStatus(saved.status || 'draft');
    setInputs((prev) => ({
      ...prev,
      title: saved.title || '',
      companyName: saved.companyName || '',
      department: saved.department || '',
      location: saved.location || '',
      employmentType: saved.employmentType || 'Full-time',
      workMode: saved.workMode || 'Hybrid',
    }));
    setPosting({
      title: saved.title,
      overview: saved.overview,
      aboutRole: saved.aboutRole,
      responsibilities: saved.responsibilities || [],
      requiredQualifications: saved.requiredQualifications || [],
      preferredQualifications: saved.preferredQualifications || [],
      requiredSkills: saved.requiredSkills || [],
      benefits: saved.benefits || [],
      applicationInstructions: saved.applicationInstructions || '',
    });
    setPlatforms(saved.recommendedPlatforms || []);
    setActiveTab('generator');
  };

  const handleConfirmDelete = async () => {
    if (!postingToDelete) return;
    setIsDeleting(true);
    try {
      await deleteJobPosting(postingToDelete._id);
      if (editingPostingId === postingToDelete._id) {
        setEditingPostingId(null);
      }
      setPostingToDelete(null);
      await loadSavedPostings();
    } catch (err) {
      setError(err.message || 'Failed to delete saved posting.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Job Generator & Platform Advisor"
        subtitle="Generate inclusive job postings, edit every section, and discover the best recruitment channels."
      />

      <div className="flex items-center gap-2 border-b border-vettora-border">
        <button
          type="button"
          onClick={() => setActiveTab('generator')}
          className={cn(
            'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'generator'
              ? 'border-vettora-violet text-vettora-violet'
              : 'border-transparent text-vettora-slate hover:text-vettora-navy'
          )}
        >
          Job Posting Generator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          className={cn(
            'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'saved'
              ? 'border-vettora-violet text-vettora-violet'
              : 'border-transparent text-vettora-slate hover:text-vettora-navy'
          )}
        >
          Saved Job Postings ({savedPostings.length})
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-vettora-error flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-vettora-success flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {activeTab === 'generator' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Structured Inputs */}
          <form onSubmit={handleGenerate} className="xl:col-span-5 space-y-5">
            <Card>
              <CardHeader
                title="Role Inputs"
                subtitle="Provide structured details or paste rough notes below"
              />
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Job Title"
                    name="title"
                    value={inputs.title}
                    onChange={handleInputChange}
                    placeholder="e.g. Senior Backend Engineer"
                  />
                  <Input
                    label="Company Name"
                    name="companyName"
                    value={inputs.companyName}
                    onChange={handleInputChange}
                    placeholder="e.g. Acme Labs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Department"
                    name="department"
                    value={inputs.department}
                    onChange={handleInputChange}
                    placeholder="e.g. Engineering"
                  />
                  <Input
                    label="Location"
                    name="location"
                    value={inputs.location}
                    onChange={handleInputChange}
                    placeholder="e.g. Bengaluru / Remote"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select
                    label="Employment Type"
                    name="employmentType"
                    value={inputs.employmentType}
                    onChange={handleInputChange}
                    options={EMPLOYMENT_TYPES}
                  />
                  <Select
                    label="Work Mode"
                    name="workMode"
                    value={inputs.workMode}
                    onChange={handleInputChange}
                    options={WORK_MODES}
                  />
                  <Input
                    label="Experience Level"
                    name="experienceLevel"
                    value={inputs.experienceLevel}
                    onChange={handleInputChange}
                    placeholder="e.g. 4+ years"
                  />
                </div>

                <Input
                  label="Required Skills"
                  name="requiredSkills"
                  value={inputs.requiredSkills}
                  onChange={handleInputChange}
                  placeholder="Node.js, MongoDB, TypeScript"
                />

                <Input
                  label="Preferred Skills"
                  name="preferredSkills"
                  value={inputs.preferredSkills}
                  onChange={handleInputChange}
                  placeholder="AWS, Docker, Redis"
                />

                <Textarea
                  label="Key Responsibilities (optional)"
                  name="responsibilities"
                  rows={2}
                  value={inputs.responsibilities}
                  onChange={handleInputChange}
                  placeholder="Lead API architecture, mentor engineers..."
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Salary Range (optional)"
                    name="salaryRange"
                    value={inputs.salaryRange}
                    onChange={handleInputChange}
                    placeholder="e.g. $140k - $170k"
                  />
                  <Input
                    label="Hiring Budget (optional)"
                    name="budget"
                    value={inputs.budget}
                    onChange={handleInputChange}
                    placeholder="e.g. Free / Sponsored"
                  />
                </div>

                <Input
                  label="Benefits (optional)"
                  name="benefits"
                  value={inputs.benefits}
                  onChange={handleInputChange}
                  placeholder="Health insurance, remote stipend"
                />

                <Input
                  label="Additional Instructions"
                  name="additionalInstructions"
                  value={inputs.additionalInstructions}
                  onChange={handleInputChange}
                  placeholder="Concise tone, emphasize ownership"
                />

                <Textarea
                  label="Rough or Incomplete Job Description"
                  name="roughDescription"
                  rows={4}
                  value={inputs.roughDescription}
                  onChange={handleInputChange}
                  placeholder="Paste messy notes, Slack messages, or an incomplete JD here..."
                />

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Button
                    type="submit"
                    isLoading={isGenerating}
                    className="flex-1"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {posting ? 'Regenerate Posting' : 'Generate Job Posting'}
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    isLoading={isRecommending}
                    onClick={handleRecommendPlatformsOnly}
                  >
                    <Globe className="h-4 w-4" />
                    <span>Advise Platforms</span>
                  </Button>
                </div>
              </div>
            </Card>
          </form>

          {/* Right: Editable Preview + Platform Advisor */}
          <div className="xl:col-span-7 space-y-6">
            {!posting ? (
              <EmptyState
                icon={FileText}
                title="Generated job posting preview will appear here"
                description="Fill in role details or paste rough notes on the left and click Generate Job Posting."
              />
            ) : (
              <Card className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-vettora-border">
                  <div>
                    <h2 className="text-base font-bold text-vettora-navy">
                      Editable Job Posting Preview
                    </h2>
                    <p className="text-xs text-vettora-slate">
                      Refine any field or regenerate individual sections before saving.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={postingStatus}
                      onChange={(e) => setPostingStatus(e.target.value)}
                      options={[
                        { value: 'draft', label: 'Draft' },
                        { value: 'ready', label: 'Ready' },
                        { value: 'archived', label: 'Archived' },
                      ]}
                      className="h-8 text-xs"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCopyFullPosting}
                    >
                      {copiedAll ? (
                        <Check className="h-3.5 w-3.5 text-vettora-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedAll ? 'Copied' : 'Copy All'}</span>
                    </Button>
                    <Button
                      size="sm"
                      isLoading={isSaving}
                      onClick={handleSavePosting}
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>
                        {editingPostingId ? 'Update Posting' : 'Save Posting'}
                      </span>
                    </Button>
                  </div>
                </div>

                <Input
                  label="Professional Job Title"
                  value={posting.title || ''}
                  onChange={(e) =>
                    setPosting((p) => ({ ...p, title: e.target.value }))
                  }
                />

                {[
                  { key: 'overview', label: 'Job Overview', rows: 3 },
                  { key: 'aboutRole', label: 'About the Role', rows: 3 },
                ].map((sec) => (
                  <div key={sec.key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-vettora-navy">
                        {sec.label}
                      </label>
                      <button
                        type="button"
                        disabled={regeneratingSection === sec.key}
                        onClick={() => handleRegenerateSection(sec.key)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-vettora-violet hover:text-vettora-violet-hover"
                      >
                        <RefreshCw
                          className={cn(
                            'h-3 w-3',
                            regeneratingSection === sec.key && 'animate-spin'
                          )}
                        />
                        <span>Regenerate</span>
                      </button>
                    </div>
                    <Textarea
                      rows={sec.rows}
                      value={posting[sec.key] || ''}
                      onChange={(e) =>
                        setPosting((p) => ({ ...p, [sec.key]: e.target.value }))
                      }
                    />
                  </div>
                ))}

                {[
                  { key: 'responsibilities', label: 'Key Responsibilities' },
                  {
                    key: 'requiredQualifications',
                    label: 'Required Qualifications',
                  },
                  {
                    key: 'preferredQualifications',
                    label: 'Preferred Qualifications',
                  },
                  { key: 'benefits', label: 'Benefits & Perks' },
                ].map((sec) => (
                  <div key={sec.key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-vettora-navy">
                        {sec.label} (one per line)
                      </label>
                      <button
                        type="button"
                        disabled={regeneratingSection === sec.key}
                        onClick={() => handleRegenerateSection(sec.key)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-vettora-violet hover:text-vettora-violet-hover"
                      >
                        <RefreshCw
                          className={cn(
                            'h-3 w-3',
                            regeneratingSection === sec.key && 'animate-spin'
                          )}
                        />
                        <span>Regenerate</span>
                      </button>
                    </div>
                    <Textarea
                      rows={4}
                      value={(posting[sec.key] || []).join('\n')}
                      onChange={(e) =>
                        setPosting((p) => ({
                          ...p,
                          [sec.key]: linesToArray(e.target.value),
                        }))
                      }
                    />
                  </div>
                ))}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-vettora-navy">
                      Required Technical Skills (comma separated)
                    </label>
                    <button
                      type="button"
                      disabled={regeneratingSection === 'requiredSkills'}
                      onClick={() => handleRegenerateSection('requiredSkills')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-vettora-violet hover:text-vettora-violet-hover"
                    >
                      <RefreshCw
                        className={cn(
                          'h-3 w-3',
                          regeneratingSection === 'requiredSkills' &&
                            'animate-spin'
                        )}
                      />
                      <span>Regenerate</span>
                    </button>
                  </div>
                  <Input
                    value={(posting.requiredSkills || []).join(', ')}
                    onChange={(e) =>
                      setPosting((p) => ({
                        ...p,
                        requiredSkills: commaToArray(e.target.value),
                      }))
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-vettora-navy">
                      Application Instructions
                    </label>
                    <button
                      type="button"
                      disabled={
                        regeneratingSection === 'applicationInstructions'
                      }
                      onClick={() =>
                        handleRegenerateSection('applicationInstructions')
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-vettora-violet hover:text-vettora-violet-hover"
                    >
                      <RefreshCw
                        className={cn(
                          'h-3 w-3',
                          regeneratingSection === 'applicationInstructions' &&
                            'animate-spin'
                        )}
                      />
                      <span>Regenerate</span>
                    </button>
                  </div>
                  <Textarea
                    rows={2}
                    value={posting.applicationInstructions || ''}
                    onChange={(e) =>
                      setPosting((p) => ({
                        ...p,
                        applicationInstructions: e.target.value,
                      }))
                    }
                  />
                </div>
              </Card>
            )}

            {/* Recruitment Platform Advisor */}
            {platforms.length > 0 && (
              <Card>
                <CardHeader
                  title="Recruitment Platform Recommendations"
                  subtitle="Ranked by role, seniority, location, and hiring channel fit"
                />
                {platformDisclaimer && (
                  <p className="mb-4 p-2.5 rounded-lg bg-slate-50 border border-vettora-border text-[11px] text-vettora-slate">
                    {platformDisclaimer}
                  </p>
                )}
                <div className="space-y-3">
                  {platforms.map((plat) => (
                    <div
                      key={plat.platformId || plat.platformName}
                      className="p-4 rounded-xl border border-vettora-border bg-white space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-vettora-navy">
                              {plat.platformName}
                            </h3>
                            <Badge variant="violet">
                              {plat.suitabilityScore}% Fit
                            </Badge>
                          </div>
                          <p className="text-xs text-vettora-slate mt-0.5">
                            {plat.targetAudience}
                          </p>
                        </div>
                        {plat.officialUrl && (
                          <a
                            href={plat.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-vettora-violet hover:underline shrink-0"
                          >
                            <span>Visit</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      <p className="text-xs text-slate-700">
                        <span className="font-semibold text-vettora-navy">
                          Why it suits this role:
                        </span>{' '}
                        {plat.suitabilityReason}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] pt-1">
                        <div>
                          <p className="font-semibold text-vettora-success mb-1">
                            Advantages
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                            {(plat.advantages || []).map((a, i) => (
                              <li key={i}>{a}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-amber-700 mb-1">
                            Potential Limitations
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                            {(plat.limitations || []).map((l, i) => (
                              <li key={i}>{l}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : savedPostings.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No saved job postings yet"
          description="Generate a job posting and click Save Posting to manage it here."
          action={
            <Button size="sm" onClick={() => setActiveTab('generator')}>
              Generate a Job Posting
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedPostings.map((item) => (
            <Card key={item._id} hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-vettora-navy">
                    {item.title}
                  </h3>
                  <Badge
                    variant={
                      item.status === 'ready'
                        ? 'success'
                        : item.status === 'archived'
                        ? 'neutral'
                        : 'violet'
                    }
                  >
                    {item.status}
                  </Badge>
                </div>
                <p className="text-xs text-vettora-slate mt-1">
                  {[item.companyName, item.department, item.location]
                    .filter(Boolean)
                    .join(' · ') || 'No metadata'}
                </p>
                <p className="text-xs text-slate-600 mt-3 line-clamp-3">
                  {item.overview || item.aboutRole}
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-vettora-border">
                <span className="text-[11px] text-vettora-slate">
                  {formatDate(item.updatedAt)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleLoadSaved(item)}
                  >
                    Open & Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPostingToDelete(item)}
                    className="hover:text-vettora-error hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(postingToDelete)}
        onClose={() => setPostingToDelete(null)}
        title="Delete saved job posting"
        description={`Delete "${postingToDelete?.title}"?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPostingToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-xs text-vettora-slate">
          This permanently removes the saved job posting from MongoDB.
        </p>
      </Modal>
    </div>
  );
}
