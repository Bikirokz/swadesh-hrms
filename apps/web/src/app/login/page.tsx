'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ApiError, useAuth } from '../../lib/auth-client';
import { PrimaryButton } from '../../components/ui';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [employeeCode, setEmployeeCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(employeeCode, password);
      if (res.mustChangePassword) {
        router.replace('/change-password');
      } else if (res.locationConsentRequired) {
        router.replace('/consent');
      } else if (res.user.role === 'ADMIN' || res.user.role === 'HR') {
        router.replace('/employees');
      } else {
        router.replace('/profile');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach the server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8FB] p-6">
      <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#1F4EA3]">Swadesh HRMS</h1>
        <p className="mt-1 text-sm text-[#5E6B7A]">
          Sign in with your employee code and password.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-[#FFCDD2] bg-[#FFEBEE] px-3 py-2.5 text-sm text-[#C62828]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="employee_code"
              className="block text-sm font-medium text-[#1B2430]"
            >
              Employee Code
            </label>
            <input
              id="employee_code"
              type="text"
              required
              autoComplete="username"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder="e.g. ADMIN001"
              className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm text-[#1B2430] focus:border-[#1F4EA3] focus:outline-none focus:ring-2 focus:ring-[#1F4EA3]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#1B2430]"
            >
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 pr-16 text-sm text-[#1B2430] focus:border-[#1F4EA3] focus:outline-none focus:ring-2 focus:ring-[#1F4EA3]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-[#1F4EA3] hover:bg-[#E8EEF8]"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <PrimaryButton type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Signing in...' : 'Sign In'}
          </PrimaryButton>
        </form>

        <div className="mt-4 text-center">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-[#1F4EA3] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>
    </main>
  );
}
