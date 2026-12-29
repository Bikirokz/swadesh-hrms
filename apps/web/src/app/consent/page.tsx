'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, useAuth } from '../../lib/auth-client';
import { PrimaryButton } from '../../components/ui';

export default function ConsentPage() {
  const router = useRouter();
  const { apiFetch, clearConsentFlag, user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleAccept() {
    setError(null);
    setBusy(true);
    try {
      await apiFetch('/auth/accept-location-consent', { method: 'POST' });
      clearConsentFlag();
      if (user?.role === 'ADMIN' || user?.role === 'HR') {
        router.replace('/employees');
      } else {
        router.replace('/profile');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save consent');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8FB] p-6">
      <div className="w-full max-w-lg rounded-[12px] border border-[#E1E6EE] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-[#1B2430]">
          Location Privacy &amp; Consent
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#5E6B7A]">
          Swadesh HRMS records your GPS location <strong>only in the foreground</strong>{' '}
          at the exact moment you tap Check In or Check Out to verify that you are
          within your assigned office geofence. We never track your location in the
          background.
        </p>
        {error ? (
          <div className="mt-4 rounded-[8px] border border-[#FFCDD2] bg-[#FFEBEE] px-3 py-2 text-sm text-[#C62828]">
            {error}
          </div>
        ) : null}
        <div className="mt-6">
          <PrimaryButton onClick={handleAccept} disabled={busy} className="w-full">
            {busy ? 'Saving...' : 'Accept & Continue'}
          </PrimaryButton>
        </div>
      </div>
    </main>
  );
}
