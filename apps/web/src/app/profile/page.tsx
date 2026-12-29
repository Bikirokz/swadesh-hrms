'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { ApiError, useAuth } from '../../lib/auth-client';
import { formatIndianDate, formatIndianDateTime } from '../../lib/format';

interface ProfileData {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  designation: string | null;
  status: string;
  dateOfJoining: string | null;
  department: { id: string; name: string } | null;
  primaryLocation: { id: string; name: string } | null;
  manager: { id: string; employeeCode: string; name: string } | null;
  bankAccountNoMasked: string | null;
  bankIfsc: string | null;
  bankAccountName: string | null;
  bankDetailsUpdatedAt: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelation: string | null;
}

export default function ProfilePage() {
  const { apiFetch } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ecName, setEcName] = useState('');
  const [ecPhone, setEcPhone] = useState('');
  const [ecRelation, setEcRelation] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<ProfileData>('/me');
      setProfile(data);
      setEcName(data.emergencyContactName ?? '');
      setEcPhone(data.emergencyContactPhone ?? '');
      setEcRelation(data.emergencyContactRelation ?? '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSaveEmergency(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      const updated = await apiFetch<ProfileData>('/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          emergency_contact_name: ecName || null,
          emergency_contact_phone: ecPhone || null,
          emergency_contact_relation: ecRelation || null,
        }),
      });
      setProfile(updated);
      setSavedMsg('Emergency contact updated.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">My Profile</h1>
            <p className="text-sm text-[#5E6B7A]">
              Contact HR/Admin to update your email, phone, or bank details.
            </p>
          </div>
          {profile ? (
            <StatusChip
              label={profile.status}
              tone={profile.status === 'ACTIVE' ? 'success' : 'neutral'}
            />
          ) : null}
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : profile ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <h2 className="text-base font-semibold text-[#1B2430]">
                Employment Details
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-[#5E6B7A]">Employee Code</dt>
                  <dd className="font-medium text-[#1B2430]">{profile.employeeCode}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Name</dt>
                  <dd className="font-medium text-[#1B2430]">{profile.name}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Email</dt>
                  <dd className="text-[#1B2430]">{profile.email ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Phone</dt>
                  <dd className="text-[#1B2430]">{profile.phone ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Department</dt>
                  <dd className="text-[#1B2430]">{profile.department?.name ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Designation</dt>
                  <dd className="text-[#1B2430]">{profile.designation ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Primary Location</dt>
                  <dd className="text-[#1B2430]">
                    {profile.primaryLocation?.name ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Date of Joining</dt>
                  <dd className="text-[#1B2430]">
                    {formatIndianDate(profile.dateOfJoining)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Manager</dt>
                  <dd className="text-[#1B2430]">
                    {profile.manager
                      ? `${profile.manager.name} (${profile.manager.employeeCode})`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5E6B7A]">Bank Account</dt>
                  <dd className="text-[#1B2430]">
                    {profile.bankAccountNoMasked ?? 'Not configured'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#5E6B7A]">Bank Details Updated</dt>
                  <dd className="text-[#1B2430]">
                    {formatIndianDateTime(profile.bankDetailsUpdatedAt)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <h2 className="text-base font-semibold text-[#1B2430]">
                Emergency Contact
              </h2>
              <p className="mt-1 text-xs text-[#5E6B7A]">
                You can update only your emergency contact information here.
              </p>
              {savedMsg ? (
                <div className="mt-3 rounded-[8px] border border-[#C8E6C9] bg-[#E8F5E9] px-3 py-2 text-sm text-[#2E7D32]">
                  {savedMsg}
                </div>
              ) : null}
              <form onSubmit={handleSaveEmergency} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1B2430]">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    value={ecName}
                    onChange={(e) => setEcName(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B2430]">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+919876543210"
                    value={ecPhone}
                    onChange={(e) => setEcPhone(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B2430]">
                    Relationship
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Spouse, Parent"
                    value={ecRelation}
                    onChange={(e) => setEcRelation(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Emergency Contact'}
                </PrimaryButton>
              </form>
            </section>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
