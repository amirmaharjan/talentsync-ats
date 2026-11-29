'use client';

import { useState } from 'react';
import {
  Plus,
  Users,
  Briefcase,
  ArrowRight,
  Pencil,
  Trash2,
  MapPin,
  DollarSign,
} from 'lucide-react';
import { ApplicationStatus } from '@/models/Application';

interface RecruiterDashboardProps {
  jobs: any[];
  applications: any[];
  isSuperAdmin?: boolean;
  onRefresh: () => void;
}

const STAGES: ApplicationStatus[] = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'];

export default function RecruiterDashboard({
  jobs,
  applications,
  isSuperAdmin = false,
  onRefresh,
}: RecruiterDashboardProps) {
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Remote');
  const [skillsInput, setSkillsInput] = useState('TypeScript, React, Node.js');
  const [salaryRange, setSalaryRange] = useState('$120k - $150k');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingJobId(null);
    setTitle('');
    setDescription('');
    setLocation('Remote');
    setSkillsInput('TypeScript, React, Node.js');
    setSalaryRange('$120k - $150k');
    setShowJobForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowJobForm(true);
  };

  const openEditForm = (job: any) => {
    setEditingJobId(job._id);
    setTitle(job.title);
    setDescription(job.description);
    setLocation(job.location || 'Remote');
    setSalaryRange(job.salaryRange || '$120k - $150k');
    setSkillsInput((job.requiredSkills || []).join(', '));
    setShowJobForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...(editingJobId ? { jobId: editingJobId } : {}),
      title,
      description,
      location,
      salaryRange,
      requiredSkills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch('/api/jobs', {
        method: editingJobId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        resetForm();
        onRefresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save job');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (jobId: string, jobTitle: string) => {
    const confirmed = window.confirm(
      `Delete "${jobTitle}"? This will also remove any applications submitted to this role.`
    );
    if (!confirmed) return;

    setDeletingId(jobId);
    try {
      const res = await fetch(`/api/jobs?jobId=${jobId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        if (editingJobId === jobId) resetForm();
        onRefresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete job');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (applicationId: string, newStatus: ApplicationStatus) => {
    await fetch('/api/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, status: newStatus }),
    });
    onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {isSuperAdmin ? 'Global SuperAdmin Overview' : 'Tenant Workspace: Acme AI Labs'}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {isSuperAdmin ? 'All Platform Workspaces & Pipelines' : 'Recruitment Pipeline'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isSuperAdmin
              ? 'Cross-tenant visibility across all organizations on TalentSync.'
              : 'Tenant-isolated view: Manage your organization’s roles and candidate pipeline.'}
          </p>
        </div>

        {!isSuperAdmin && (
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" /> Post New Role
          </button>
        )}
      </div>

      {/* Create / Edit Job Drawer */}
      {showJobForm && (
        <form
          onSubmit={handleSaveJob}
          className="bg-white p-6 rounded-2xl border border-indigo-200 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editingJobId ? 'Edit Tenant Job Posting' : 'Create Tenant Job Posting'}
            </h2>
            {editingJobId && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Editing Mode
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role Title</label>
              <input
                required
                placeholder="e.g., Full Stack TypeScript Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <input
                required
                placeholder="e.g., Remote, Hybrid"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Range</label>
              <input
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Required Skills (comma-separated)
            </label>
            <input
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description</label>
            <textarea
              required
              rows={3}
              placeholder="Describe responsibilities, tech stack, and architectural ownership..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
            >
              {saving ? 'Saving...' : editingJobId ? 'Update Job' : 'Publish Job'}
            </button>
          </div>
        </form>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Active Roles</p>
            <p className="text-2xl font-bold text-slate-900">{jobs.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Candidates</p>
            <p className="text-2xl font-bold text-slate-900">{applications.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <ArrowRight className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">In Interview Stage</p>
            <p className="text-2xl font-bold text-slate-900">
              {applications.filter((a) => a.status === 'INTERVIEW').length}
            </p>
          </div>
        </div>
      </div>

      {/* Posted Jobs Management List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {isSuperAdmin ? 'All Platform Job Postings' : 'Posted Jobs'}
          </h2>
          <span className="text-xs font-medium text-slate-500">{jobs.length} active</span>
        </div>

        {jobs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No active jobs posted yet. Click <strong>Post New Role</strong> above to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">{job.title}</h3>
                    {isSuperAdmin && job.tenantId?.name && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                        {job.tenantId.name}
                      </span>
                    )}
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </span>
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> {job.salaryRange}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">{job.description}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(job.requiredSkills || []).map((skill: string) => (
                      <span
                        key={skill}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {!isSuperAdmin && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => openEditForm(job)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      Edit
                    </button>
                    <button
                      disabled={deletingId === job._id}
                      onClick={() => handleDeleteJob(job._id, job.title)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {deletingId === job._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Candidate Pipeline Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">Candidate Applications</h2>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No applications yet. Switch to <strong>Jobseeker</strong> on the login screen and apply to a role to test the end-to-end flow!
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {applications.map((app) => (
              <div
                key={app._id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {app.candidateId?.name || 'Candidate'}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-semibold text-indigo-600">
                      {app.jobId?.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{app.resumeSnapshot}</p>
                </div>

                {/* Pipeline Stage Selector */}
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-500">Stage:</label>
                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app._id, e.target.value as ApplicationStatus)
                    }
                    className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 bg-white text-black focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}