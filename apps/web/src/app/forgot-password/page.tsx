'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { API_BASE_URL } from '../../lib/auth-client';
import { PrimaryButton } from '../../components/ui';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'verify' | 'reset' | 'done'>('request');
  const [employeeCode, setEmployeeCode] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function postJson<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client-Type': 'web' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message ?? 'Request failed');
    return data as T;
  }

  async function handleRequest(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await postJson<{ message: string }>('/auth/forgot-password', {
        employee_code: employeeCode.trim().toUpperCase(),
      });
      setMessage(data.message);
      setStep('verify');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await postJson<{ resetToken: string }>('/auth/verify-otp', {
        employee_code: employeeCode.trim().toUpperCase(),
        otp: otp.trim(),
      });
      setResetToken(data.resetToken);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP');
    } finally {
      setBusy(false);
    }
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await postJson<{ message: string }>('/auth/reset-password', {
        reset_token: resetToken,
        new_password: newPassword,
      });
      setMessage(data.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8FB] p-6">
      <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-[#1B2430]">Reset Password</h1>

        {message ? (
          <div className="mt-4 rounded-[8px] border border-[#C8E6C9] bg-[#E8F5E9] px-3 py-2.5 text-sm text-[#2E7D32]">
            {message}
          </div>
        ) : null}
        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-[#FFCDD2] bg-[#FFEBEE] px-3 py-2.5 text-sm text-[#C62828]"
          >
            {error}
          </div>
        ) : null}

        {step === 'request' ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <p className="text-sm text-[#5E6B7A]">
              Enter your employee code to receive a 6-digit OTP.
            </p>
            <input
              type="text"
              required
              placeholder="Employee Code"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm"
            />
            <PrimaryButton type="submit" disabled={busy} className="w-full">
              {busy ? 'Sending...' : 'Send OTP'}
            </PrimaryButton>
          </form>
        ) : null}

        {step === 'verify' ? (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <input
              type="text"
              required
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm tracking-widest"
            />
            <PrimaryButton type="submit" disabled={busy} className="w-full">
              {busy ? 'Verifying...' : 'Verify OTP'}
            </PrimaryButton>
          </form>
        ) : null}

        {step === 'reset' ? (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Password (min 8 chars, letter + digit)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2.5 text-sm"
            />
            <PrimaryButton type="submit" disabled={busy} className="w-full">
              {busy ? 'Resetting...' : 'Reset Password'}
            </PrimaryButton>
          </form>
        ) : null}

        <div className="mt-6 text-center">
          <Link href="/login" className="text-sm font-medium text-[#1F4EA3] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
