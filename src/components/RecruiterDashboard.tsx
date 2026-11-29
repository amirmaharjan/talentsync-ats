'use client';

import { useState } from 'react';
import { Plus, Users, Briefcase, ArrowRight } from 'lucide-react';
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
  const [showPostForm, setShowPostForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('TypeScript, React, Node.js');
  const [salaryRange, setSalaryRange] = useState('$120k - $150k');
  const [creating, setCreating] = useState(false);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          salaryRange,
          requiredSkills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        setShowPostForm(false);
        onRefresh();
      }
    } finally {
      setCreating(false);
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
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              : 'Tenant-isolated view: You only see jobs and applicants belonging to your organization.'}
          </p>
        </div>

        {!isSuperAdmin && (
          <button
            onClick={() => setShowPostForm(!showPostForm)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" /> Post New Role
          </button>
        )}
      </div>

      {/* Create Job Drawer */}
      {showPostForm && (
        <form
          onSubmit={handleCreateJob}
          className="bg-white p-6 rounded-2xl border border-indigo-200 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Create Tenant Job Posting</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              onClick={() => setShowPostForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              {creating ? 'Publishing...' : 'Publish Job'}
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

      {/* Candidate Pipeline Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">Candidate Applications</h2>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No applications yet. Switch to <strong>Jobseeker View</strong> in the top bar and apply to a role to test the end-to-end flow!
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
                    className="w-full px-3 py-2 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    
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