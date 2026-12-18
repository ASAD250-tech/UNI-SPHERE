import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_IMAGES } from '../data/assets';
import { BrandLogo, LocalModeNotice, MediaFrame, roleLabel } from '../components/ui/Primitives';
import type { UserRole } from '../types';

function AuthSplitLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#F6F8FB] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Institutional Image Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0B192C] text-white flex-col justify-between p-10 overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <MediaFrame
            src={CAMPUS_IMAGES.heroCampus}
            alt="UNI SPHERE campus courtyard"
            aspectClass="h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#060F1E]/95 via-[#0B192C]/70 to-[#0B192C]/80" />

        <div className="relative z-10">
          <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
            <BrandLogo inverted />
          </button>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <h2 className="font-display text-3xl font-bold tracking-tight leading-tight">
            Your University. Your Community. One Platform.
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed">
            Access academic resources, department notices, campus events, faculty communication, and
            student services from a single role-based workspace.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </button>
          <span className="lg:hidden">
            <BrandLogo size="sm" />
          </span>
        </div>

        <div className="w-full max-w-md mx-auto py-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B192C]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>

          <div className="mt-5">
            <LocalModeNotice compact />
          </div>

          <div className="mt-6">{children}</div>
        </div>

        <p className="text-xs text-slate-500 text-center">
          Administrator privileges cannot be self-assigned during registration.
        </p>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { loginAsEmail, enterPreviewRole, navigate, db } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid university email address.');
      return;
    }
    const result = loginAsEmail(trimmed);
    if (!result.ok) {
      setError(result.error ?? 'Could not sign in.');
    }
  };

  return (
    <AuthSplitLayout
      title="Sign in to UNI SPHERE"
      subtitle="Enter a local preview account email or select a sample role below to explore the workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
            University email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@unisphere.edu"
            className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        {error ? (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg hover:bg-[#173054] transition-colors cursor-pointer"
        >
          <span>Continue in local preview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-200">
        <p className="text-xs font-semibold text-slate-500 mb-3">
          Quick preview access by role (local sample profiles)
        </p>
        <div className="space-y-2">
          {(['student', 'teacher', 'admin'] as UserRole[]).map((role) => {
            const sample = db.users.find((u) => u.role === role);
            return (
              <button
                key={role}
                type="button"
                onClick={() => enterPreviewRole(role)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg hover:border-[#3730A3] transition-colors text-left cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0B192C]">
                    {roleLabel(role)} Workspace
                  </p>
                  <p className="text-xs text-slate-500">
                    {sample ? `${sample.name} · ${sample.email}` : 'Sample profile'}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-sm text-slate-600 text-center">
        New to the platform?{' '}
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
        >
          Create a preview profile
        </button>
      </p>
    </AuthSplitLayout>
  );
}

export function RegisterPage() {
  const { registerAccount, navigate } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [department, setDepartment] = useState('Computer Science');
  const [identifier, setIdentifier] = useState('');
  const [yearOrTitle, setYearOrTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid university email address.');
      return;
    }
    if (identifier.trim().length < 3) {
      setError(`Please enter a valid ${role === 'student' ? 'Student ID' : 'Faculty ID'}.`);
      return;
    }

    const res = registerAccount({
      name,
      email,
      role,
      department,
      identifier,
      yearOrTitle:
        yearOrTitle.trim() ||
        (role === 'student' ? `Undergraduate · ${department}` : `Faculty Member · ${department}`),
    });

    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
    }
  };

  return (
    <AuthSplitLayout
      title="Create a preview profile"
      subtitle="Register locally as a student or faculty member. No password is collected because cloud authentication is not connected."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <span className="block text-xs font-semibold text-[#0B192C] mb-1.5">Account role</span>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/70 rounded-lg">
            {(['student', 'teacher'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  role === r ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {r === 'student' ? 'Student' : 'Teacher'}
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
            <span>
              Administrator access cannot be requested via self-registration and is granted strictly
              through institutional provisioning.
            </span>
          </p>
        </div>

        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tariq Mahmood"
            className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
            University email
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@unisphere.edu"
            className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="reg-dept" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
              Department
            </label>
            <select
              id="reg-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            >
              <option>Computer Science</option>
              <option>Electrical Engineering</option>
              <option>Mathematics</option>
              <option>Architecture &amp; Design</option>
              <option>Business Administration</option>
              <option>Physics</option>
            </select>
          </div>
          <div>
            <label htmlFor="reg-id" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
              {role === 'student' ? 'Student ID' : 'Faculty ID'}
            </label>
            <input
              id="reg-id"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={role === 'student' ? 'CS-2026-0412' : 'FAC-CS-219'}
              className="w-full h-10 px-3.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-title" className="block text-xs font-semibold text-[#0B192C] mb-1.5">
            {role === 'student' ? 'Academic year & program (optional)' : 'Academic title (optional)'}
          </label>
          <input
            id="reg-title"
            type="text"
            value={yearOrTitle}
            onChange={(e) => setYearOrTitle(e.target.value)}
            placeholder={
              role === 'student'
                ? '2nd Year · B.S. Computer Science'
                : 'Assistant Professor · Systems'
            }
            className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        {error ? (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#3730A3] rounded-lg hover:bg-[#312E81] transition-colors cursor-pointer"
        >
          <span>Create local preview profile</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-600 text-center">
        Already have a preview account?{' '}
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
        >
          Sign in
        </button>
      </p>
    </AuthSplitLayout>
  );
}
