'use client';

import { Briefcase, LogOut, ShieldCheck, Building2, UserCircle } from 'lucide-react';
import { UserRole } from '@/models/User';

interface NavbarProps {
  currentUser: {
    name: string;
    role: UserRole;
    email: string;
  };
  onLogout: () => void;
}

export default function Navbar({ currentUser, onLogout }: NavbarProps) {
  const roleBadge: Record<UserRole, { label: string; style: string; icon: React.ReactNode }> = {
    JOBSEEKER: {
      label: 'Jobseeker Account',
      style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <UserCircle className="w-3.5 h-3.5" />,
    },
    RECRUITER: {
      label: 'Recruiter • Acme AI Labs',
      style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: <Building2 className="w-3.5 h-3.5" />,
    },
    HIRING_MANAGER: {
      label: 'Hiring Manager',
      style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: <Building2 className="w-3.5 h-3.5" />,
    },
    SUPERADMIN: {
      label: 'SuperAdmin Console',
      style: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
    },
  };

  const badge = roleBadge[currentUser.role] || roleBadge.JOBSEEKER;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">TalentSync</span>
        </div>

        {/* Active Role Badge & Logout */}
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${badge.style}`}
          >
            {badge.icon}
            {badge.label}
          </span>

          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Role / Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}