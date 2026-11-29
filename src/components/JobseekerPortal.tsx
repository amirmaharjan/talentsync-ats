'use client';

import { useState } from 'react';
import { MapPin, DollarSign, Building2, CheckCircle2, Search, Send } from 'lucide-react';

interface JobItem {
  _id: string;
  title: string;
  description: string;
  location: string;
  salaryRange: string;
  requiredSkills: string[];
  tenantId: { _id: string; name: string };
}

interface JobseekerPortalProps {
  jobs: JobItem[];
  appliedJobIds: string[];
  onApplySuccess: () => void;
}

export default function JobseekerPortal({
  jobs,
  appliedJobIds,
  onApplySuccess,
}: JobseekerPortalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [resumeText, setResumeText] = useState(
    'Full Stack Engineer with 4+ years of C#, TypeScript, React, and Node.js experience. Experienced in scalable system architecture, REST APIs, and high-performance real-time applications.'
  );
  const [submitting, setSubmitting] = useState(false);

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.requiredSkills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob._id,
          resumeSnapshot: resumeText,
        }),
      });

      if (res.ok) {
        setSelectedJob(null);
        onApplySuccess();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to apply');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Hero */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Explore Open Roles</h1>
        <p className="text-slate-500 text-sm mt-1">
          Viewing active opportunities across all verified company workspaces.
        </p>

        <div className="mt-4 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by job title or skill (e.g., TypeScript, React, AWS)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white text-black placeholder:text-slate-400 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredJobs.map((job) => {
          const hasApplied = appliedJobIds.includes(job._id);
          return (
            <div
              key={job._id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                    <Building2 className="w-3.5 h-3.5" />
                    {job.tenantId?.name || 'Enterprise Tenant'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {job.location}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 mt-3">{job.title}</h2>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  {job.salaryRange}
                </span>

                {hasApplied ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                    <CheckCircle2 className="w-4 h-4" /> Applied
                  </span>
                ) : (
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Quick Apply
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Apply to {selectedJob.title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Workspace: {selectedJob.tenantId?.name}
            </p>

            <form onSubmit={handleApply} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Candidate Profile / Resume Summary
                </label>
                <textarea
                  rows={5}
                  required
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full p-3 text-sm text-black bg-white placeholder:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}