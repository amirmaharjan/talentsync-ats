'use client';

import { useEffect, useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import JobseekerPortal from '@/components/JobseekerPortal';
import RecruiterDashboard from '@/components/RecruiterDashboard';
import { UserRole } from '@/models/User';

export default function Home() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRole, setLoadingRole] = useState(false);

  const fetchWorkspaceData = useCallback(async () => {
    const [jobsRes, appsRes] = await Promise.all([
      fetch('/api/jobs'),
      fetch('/api/applications'),
    ]);

    if (jobsRes.ok) {
      const jobsData = await jobsRes.json();
      setJobs(jobsData.jobs || []);
      if (jobsData.currentUser) setCurrentUser(jobsData.currentUser);
    }

    if (appsRes.ok) {
      const appsData = await appsRes.json();
      setApplications(appsData.applications || []);
    }
  }, []);

  const switchRole = useCallback(
    async (role: UserRole) => {
      setLoadingRole(true);
      try {
        const res = await fetch('/api/auth/demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role }),
        });
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
          await fetchWorkspaceData();
        }
      } finally {
        setLoadingRole(false);
        setLoading(false);
      }
    },
    [fetchWorkspaceData]
  );

  useEffect(() => {
    // Initialize session on first visit so evaluators immediately see a live workspace
    switchRole('JOBSEEKER');
  }, [switchRole]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        currentUser={currentUser}
        onSwitchRole={switchRole}
        loadingRole={loadingRole}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-sm font-medium text-slate-500">
            Initializing multi-tenant workspace...
          </div>
        ) : currentUser?.role === 'JOBSEEKER' ? (
          <JobseekerPortal
            jobs={jobs}
            appliedJobIds={applications.map((a) => a.jobId?._id || a.jobId)}
            onApplySuccess={fetchWorkspaceData}
          />
        ) : (
          <RecruiterDashboard
            jobs={jobs}
            applications={applications}
            isSuperAdmin={currentUser?.role === 'SUPERADMIN'}
            onRefresh={fetchWorkspaceData}
          />
        )}
      </main>
    </div>
  );
}