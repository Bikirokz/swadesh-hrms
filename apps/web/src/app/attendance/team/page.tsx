'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';
import { formatIndianDate } from '../../../lib/format';

interface TeamRow {
  id: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string | null;
  date: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: string;
  workedMinutes: number;
  missedCheckOut: boolean;
  source: string;
}

export default function TeamAttendancePage() {
  const { apiFetch, user } = useAuth();
  const canCorrect = user?.role === 'HR' || user?.role === 'ADMIN';

  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [items, setItems] = useState<TeamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<TeamRow | null>(null);
  const [checkInInput, setCheckInInput] = useState('');
  const [checkOutInput, setCheckOutInput] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: TeamRow[] }>(
        `/attendance/team?date=${date}`,
      );
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load team attendance');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [date]);

  async function submitCorrection(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/attendance/${editing.id}/correct`, {
        method: 'PATCH',
        body: JSON.stringify({
          check_in_at: checkInInput ? new Date(checkInInput).toISOString() : undefined,
          check_out_at: checkOutInput ? new Date(checkOutInput).toISOString() : undefined,
          reason: reason.trim(),
        }),
      });
      setEditing(null);
      setReason('');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Correction failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell allowedRoles={['MANAGER', 'HR', 'ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Team Attendance</h1>
            <p className="text-sm text-[#5E6B7A]">
              {canCorrect
                ? 'View all employees and apply audited direct corrections.'
                : 'Showing direct reports only.'}
            </p>
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm"
          />
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No attendance rows for this date"
            description="Select another date to inspect team attendance."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-sm">
              <thead className="bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Worked</th>
                  {canCorrect ? <th className="px-4 py-3">Action</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {items.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{r.employeeName}</div>
                      <div className="text-xs text-[#5E6B7A]">{r.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {r.departmentName ?? 'Unassigned'}
                    </td>
                    <td className="px-4 py-3">{formatIndianDate(r.date)}</td>
                    <td className="px-4 py-3">
                      <StatusChip
                        label={r.missedCheckOut ? `${r.status} (Missed Out)` : r.status}
                        tone={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'danger' : 'warning'}
                      />
                    </td>
                    <td className="px-4 py-3">{(r.workedMinutes / 60).toFixed(2)} hrs</td>
                    {canCorrect ? (
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(r);
                            setCheckInInput(r.checkInAt ? r.checkInAt.slice(0, 16) : '');
                            setCheckOutInput(r.checkOutAt ? r.checkOutAt.slice(0, 16) : '');
                            setReason('');
                          }}
                          className="text-xs font-medium text-[#1F4EA3] hover:underline"
                        >
                          Correct
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={submitCorrection}
            className="w-full max-w-md space-y-4 rounded-[12px] bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-semibold text-[#1B2430]">
              Correct Attendance — {editing.employeeName} ({formatIndianDate(editing.date)})
            </h3>
            <div>
              <label className="block text-xs font-medium text-[#5E6B7A]">
                Check-in (local)
              </label>
              <input
                type="datetime-local"
                value={checkInInput}
                onChange={(e) => setCheckInInput(e.target.value)}
                className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E6B7A]">
                Check-out (local)
              </label>
              <input
                type="datetime-local"
                value={checkOutInput}
                onChange={(e) => setCheckOutInput(e.target.value)}
                className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E6B7A]">
                Reason (mandatory)
              </label>
              <textarea
                required
                minLength={5}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Correction'}
              </PrimaryButton>
            </div>
          </form>
        </div>
      ) : null}
    </AppShell>
  );
}
