'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import {
  AgeingChip,
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';
import { formatIndianDate } from '../../../lib/format';

interface CorrectionItem {
  id: string;
  employeeCode: string;
  employeeName: string;
  date: string;
  requestedCheckIn: string | null;
  requestedCheckOut: string | null;
  reason: string;
  status: string;
  pendingLabel: string | null;
  ageing?: { ageingBand: 'NORMAL' | 'AGEING' | 'OVERDUE'; pendingAgeHours: number } | null;
}

export default function CorrectionsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<CorrectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [date, setDate] = useState('');
  const [checkIn, setCheckIn] = useState('09:00');
  const [checkOut, setCheckOut] = useState('18:00');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: CorrectionItem[] }>('/attendance/corrections');
      setItems(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load corrections');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await apiFetch('/attendance/corrections', {
        method: 'POST',
        body: JSON.stringify({
          date,
          requested_check_in: checkIn ? new Date(`${date}T${checkIn}:00+05:30`).toISOString() : undefined,
          requested_check_out: checkOut ? new Date(`${date}T${checkOut}:00+05:30`).toISOString() : undefined,
          reason: reason.trim(),
        }),
      });
      setReason('');
      setSuccess('Correction request submitted for Manager → HR approval.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit correction');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Attendance Corrections</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {success ? <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{success}</div> : null}

        <form onSubmit={onSubmit} className="space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-5">
          <h2 className="text-base font-semibold text-[#1B2430]">Request Regularisation</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
            <input type="time" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
            <input type="time" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          </div>
          <input type="text" required placeholder="Reason for correction" value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          <PrimaryButton type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Correction Request'}
          </PrimaryButton>
        </form>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No correction requests" description="Submitted regularisation requests will appear here." />
        ) : (
          <div className="space-y-3">
            {items.map((c) => (
              <div key={c.id} className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[#1B2430]">{formatIndianDate(c.date)}</span>
                  <span className="text-xs text-[#5E6B7A]">{c.employeeName} ({c.employeeCode})</span>
                  <StatusChip
                    label={c.status}
                    tone={c.status === 'APPROVED' ? 'success' : c.status === 'REJECTED' ? 'danger' : 'warning'}
                  />
                  {c.ageing && (c.status === 'PENDING_MANAGER' || c.status === 'PENDING_HR') ? (
                    <AgeingChip band={c.ageing.ageingBand} hours={c.ageing.pendingAgeHours} />
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-[#5E6B7A]">
                  {c.reason} {c.pendingLabel ? `· ${c.pendingLabel}` : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
