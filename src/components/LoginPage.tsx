'use client';

import { useState } from 'react';
import {
  Briefcase,
  UserCircle,
  Building2,
  ShieldCheck,
  Lock,
  User,
  KeyRound,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { UserRole } from '@/models/User';

interface LoginPageProps {
  onLoginSuccess: (user: any) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('RECRUITER');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const accountTypes: {
    role: UserRole;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      role: 'JOBSEEKER',
      title: 'Jobseeker',
      subtitle: 'Browse jobs & apply',
      icon: <UserCircle className="w-5 h-5" />,
    },
    {
      role: 'RECRUITER',
      title: 'Recruiter',
      subtitle: 'Acme AI Workspace',
      icon: <Building2 className="w-5 h-5" />,
    },
    {
      role: 'SUPERADMIN',
      title: 'SuperAdmin',
      subtitle: 'Global platform view',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          role: selectedRole,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }

      onLoginSuccess(data.user);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFill = () => {
    setUsername('admin');
    setPassword('1234');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center bg-indigo-600 p-3 rounded-2xl text-white shadow-md">
          <Briefcase className="w-7 h-7" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          TalentSync
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Multi-Tenant Recruitment & Career Intelligence Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-2xl sm:px-10 space-y-6">
          {/* Visible Demo Credentials Banner for Reviewers */}
          <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 space-y-0.5">
                <p className="font-bold text-indigo-950">Recruiter / Evaluator Demo Credentials</p>
                <p>
                  Username:{' '}
                  <code className="px-1.5 py-0.5 bg-white border border-indigo-200 rounded font-mono font-bold text-indigo-700">
                    admin
                  </code>{' '}
                  &nbsp;|&nbsp; Password:{' '}
                  <code className="px-1.5 py-0.5 bg-white border border-indigo-200 rounded font-mono font-bold text-indigo-700">
                    1234
                  </code>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAutoFill}
              className="shrink-0 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-white hover:bg-indigo-100/60 border border-indigo-200 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              Auto-fill
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Step 1: Select Account Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                1. Choose Account Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {accountTypes.map((item) => {
                  const isSelected = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setSelectedRole(item.role)}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div
                        className={`${
                          isSelected ? 'text-indigo-600' : 'text-slate-500'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            isSelected ? 'text-indigo-950' : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Enter Credentials */}
            <div className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Sign In
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter username (admin)"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-black placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Enter password (1234)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-black placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs font-medium text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs transition-all"
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  Sign In as {accountTypes.find((a) => a.role === selectedRole)?.title}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}