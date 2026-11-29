'use client';

import { useEffect, useState, useCallback } from 'react';
import LoginPage from '@/components/LoginPage';
import Navbar from '@/components/Navbar';
import JobseekerPortal from '@/components/JobseekerPortal';
import RecruiterDashboard from '@/components/RecruiterDashboard';

export default function Home() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [checkingSession, setCheckingSession] = useState(true);

  const fetchWorkspaceData = useCallback(async () => {
    const [jobsRes, appsRes] = await Promise.all([
      fetch('/api/jobs'),
      fetch('/api/applications'),
    ]);

    if (jobsRes.ok) {
      const jobsData = await jobsRes.json();
      setJobs(jobsData.jobs || []);
      if (jobsData.currentUser) {
        setCurrentUser(jobsData.currentUser);
      }
    }

    if (appsRes.ok) {
      const appsData = await appsRes.json();
      setApplications(appsData.applications || []);
    }
    setCheckingSession(false);
  }, []);

  useEffect(() => {
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  const handleLoginSuccess = async (user: any) => {
    setCurrentUser(user);
    await fetchWorkspaceData();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/demo', { method: 'DELETE' });
    setCurrentUser(null);
    setJobs([]);
    setApplications([]);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-medium text-slate-500">
        Loading TalentSync...
      </div>
    );
  }

  // Show Login Page if no user is authenticated
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar currentUser={currentUser} onLogout={handleLogout} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser.role === 'JOBSEEKER' ? (
          <JobseekerPortal
            jobs={jobs}
            appliedJobIds={applications.map((a) => a.jobId?._id || a.jobId)}
            onApplySuccess={fetchWorkspaceData}
          />
        ) : (
          <RecruiterDashboard
            jobs={jobs}
            applications={applications}
            isSuperAdmin={currentUser.role === 'SUPERADMIN'}
            onRefresh={fetchWorkspaceData}
          />
        )}
      </main>
    </div>
  );
}