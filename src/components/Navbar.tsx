'use client';

import { Building2, ShieldCheck, UserCircle, Briefcase } from 'lucide-react';
import { UserRole } from '@/models/User';

interface NavbarProps {
  currentUser: {
    name: string;
    role: UserRole;
    email: string;
  } | null;
  onSwitchRole: (role: UserRole) => void;
  loadingRole: boolean;
}

export default function Navbar({ currentUser, onSwitchRole, loadingRole }: NavbarProps) {
  const roles: { label: string; value: UserRole; icon: React.ReactNode }[] = [
    { label: 'Jobseeker View', value: 'JOBSEEKER', icon: <UserCircle className="w-4 h-4" /> },
    { label: 'Recruiter (Acme)', value: 'RECRUITER', icon: <Building2 className="w-4 h-4" /> },
    { label: 'SuperAdmin', value: 'SUPERADMIN', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-slate-900">TalentSync</span>
            <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              Multi-Tenant SaaS
            </span>
          </div>
        </div>

        {/* 1-Click Demo Role Switcher */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {roles.map((r) => {
            const isActive = currentUser?.role === r.value;
            return (
              <button
                key={r.value}
                disabled={loadingRole}
                onClick={() => onSwitchRole(r.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r.icon}
                <span className="hidden sm:inline">{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}