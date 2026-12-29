'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ApiError, useAuth } from '../../lib/auth-client';
import { PrimaryButton } from '../../components/ui';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { apiFetch, logout, mustChangePassword } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      await logout();
      router.replace('/login');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Password update failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8FB] p-6">
      <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-[#1B2430]">
          {mustChangePassword ? 'Change Temporary Password' : 'Change Password'}
        </h1>
        <p className="mt-1 text-sm text-[#5E6B7A]">
          {mustChangePassword
            ? 'You must set a new password before continuing.'
            : 'Choose a password with at least 8 characters, one letter, and one digit.'}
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
            <label className="block text-sm font-medium text-[#1B2430]">
              Current Password
            </label>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm focus:border-[#1F4EA3] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1B2430]">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm focus:border-[#1F4EA3] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1B2430]">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm focus:border-[#1F4EA3] focus:outline-none"
            />
          </div>
          <PrimaryButton type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Updating...' : 'Update Password'}
          </PrimaryButton>
        </form>
      </div>
    </main>
  );
}
