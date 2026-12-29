'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  AgeingChip,
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDate } from '../../lib/format';

interface BalanceItem {
  leaveTypeId: string;
  code: string;
  name: string;
  isPaid: boolean;
  isQuotaLimited: boolean;
  allowHalfDay: boolean;
  requiresAttachmentAfterDays: number | null;
  opening: number;
  accrued: number;
  adjusted: number;
  used: number;
  pending: number;
  available: number;
}

interface LeaveRequestItem {
  id: string;
  leaveType: { code: string; name: string };
  fromDate: string;
  toDate: string;
  days: number;
  isHalfDay: boolean;
  status: string;
  pendingLabel: string | null;
  ageing?: { ageingBand: 'NORMAL' | 'AGEING' | 'OVERDUE'; pendingAgeHours: number } | null;
  createdAt: string;
}

interface CalendarItem {
  requestId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeCode: string;
  fromDate: string;
  toDate: string;
  days: number;
  status: string;
  isPending: boolean;
}

export default function LeavePage() {
  const { user, apiFetch, apiFetchBlob } = useAuth();
  const canViewCalendar = user?.role === 'MANAGER' || user?.role === 'HR' || user?.role === 'ADMIN';
  const year = new Date().getFullYear();

  const [tab, setTab] = useState<'my' | 'calendar'>('my');
  const [balances, setBalances] = useState<BalanceItem[]>([]);
  const [requests, setRequests] = useState<LeaveRequestItem[]>([]);
  const [calendar, setCalendar] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Apply form
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [halfDaySession, setHalfDaySession] = useState<'FIRST' | 'SECOND'>('FIRST');
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadMine = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [balRes, reqRes] = await Promise.all([
        apiFetch<{ items: BalanceItem[] }>(`/leave/balance?year=${year}`),
        apiFetch<{ items: LeaveRequestItem[] }>('/leave/requests'),
      ]);
      setBalances(balRes.items);
      if (!leaveTypeId && balRes.items.length > 0) setLeaveTypeId(balRes.items[0].leaveTypeId);
      setRequests(reqRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leave data');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, year, leaveTypeId]);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const from = `${year}-01-01`;
      const to = `${year}-12-31`;
      const res = await apiFetch<{ items: CalendarItem[] }>(`/leave/calendar?from=${from}&to=${to}`);
      setCalendar(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load calendar');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, year]);

  useEffect(() => {
    if (!user) return;
    if (tab === 'my') void loadMine();
    else if (canViewCalendar) void loadCalendar();
  }, [user, tab, loadMine, loadCalendar, canViewCalendar]);

  const onApply = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      let attachmentFileId: string | undefined;
      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('purpose', 'LEAVE_ATTACHMENT');
        const uploaded = await apiFetch<{ id: string }>('/files', { method: 'POST', body: fd });
        attachmentFileId = uploaded.id;
      }
      await apiFetch('/leave/requests', {
        method: 'POST',
        body: JSON.stringify({
          leave_type_id: leaveTypeId,
          from_date: fromDate,
          to_date: isHalfDay ? fromDate : toDate,
          is_half_day: isHalfDay,
          half_day_session: isHalfDay ? halfDaySession : undefined,
          reason: reason.trim(),
          attachment_file_id: attachmentFileId,
        }),
      });
      setReason('');
      setFile(null);
      setSuccess('Leave request submitted successfully.');
      await loadMine();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const onCancel = async (id: string) => {
    try {
      await apiFetch(`/leave/requests/${id}/cancel`, { method: 'POST' });
      await loadMine();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel request');
    }
  };

  const exportCalendar = async (format: 'csv' | 'xlsx') => {
    const blob = await apiFetchBlob(`/leave/calendar?from=${year}-01-01&to=${year}-12-31&format=${format}`);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave-calendar-${year}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Leave</h1>
            <p className="text-sm text-[#5E6B7A]">Balances, applications, and team leave calendar ({year}).</p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant={tab === 'my' ? 'primary' : 'secondary'} onClick={() => setTab('my')}>
              My Leave
            </PrimaryButton>
            {canViewCalendar ? (
              <PrimaryButton variant={tab === 'calendar' ? 'primary' : 'secondary'} onClick={() => setTab('calendar')}>
                Calendar
              </PrimaryButton>
            ) : null}
          </div>
        </div>

        {error ? <ErrorRetry message={error} onRetry={tab === 'my' ? loadMine : loadCalendar} /> : null}
        {success ? (
          <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{success}</div>
        ) : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : tab === 'my' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {balances.map((b) => (
                <div key={b.leaveTypeId} className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5E6B7A]">{b.code}</span>
                    <StatusChip label={b.isPaid ? 'Paid' : 'Unpaid'} tone={b.isPaid ? 'success' : 'neutral'} />
                  </div>
                  <p className="mt-1 font-medium text-[#1B2430]">{b.name}</p>
                  <p className="mt-3 text-2xl font-semibold text-[#1F4EA3]">{b.available}</p>
                  <p className="mt-1 text-xs text-[#5E6B7A]">
                    Used: {b.used} · Pending: {b.pending} · Credit: {b.opening + b.accrued + b.adjusted}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={onApply} className="space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-5">
              <h2 className="text-base font-semibold text-[#1B2430]">Apply Leave</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={leaveTypeId}
                  onChange={(e) => setLeaveTypeId(e.target.value)}
                  required
                  className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                >
                  {balances.map((b) => (
                    <option key={b.leaveTypeId} value={b.leaveTypeId}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  required
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                />
                {!isHalfDay ? (
                  <input
                    type="date"
                    required
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                ) : (
                  <select
                    value={halfDaySession}
                    onChange={(e) => setHalfDaySession(e.target.value as 'FIRST' | 'SECOND')}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  >
                    <option value="FIRST">First Half</option>
                    <option value="SECOND">Second Half</option>
                  </select>
                )}
                <label className="flex items-center gap-2 text-sm text-[#1B2430]">
                  <input
                    type="checkbox"
                    checked={isHalfDay}
                    onChange={(e) => setIsHalfDay(e.target.checked)}
                  />
                  Half-day
                </label>
              </div>
              <input
                type="text"
                required
                placeholder="Reason for leave"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="text-xs text-[#5E6B7A]"
                />
                <PrimaryButton type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Leave Request'}
                </PrimaryButton>
              </div>
            </form>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-[#1B2430]">My Leave Requests</h2>
              {requests.length === 0 ? (
                <EmptyState title="No leave requests" description="Your submitted leave requests will appear here." />
              ) : (
                requests.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[#1B2430]">
                          {r.leaveType.name} ({r.leaveType.code})
                        </span>
                        <StatusChip
                          label={r.status}
                          tone={
                            r.status === 'APPROVED'
                              ? 'success'
                              : r.status === 'REJECTED' || r.status === 'REVOKED'
                                ? 'danger'
                                : r.status === 'CANCELLED'
                                  ? 'neutral'
                                  : 'warning'
                          }
                        />
                        {r.ageing && (r.status === 'PENDING_MANAGER' || r.status === 'PENDING_HR') ? (
                          <AgeingChip band={r.ageing.ageingBand} hours={r.ageing.pendingAgeHours} />
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-[#5E6B7A]">
                        {formatIndianDate(r.fromDate)} – {formatIndianDate(r.toDate)} · {r.days} day(s)
                        {r.pendingLabel ? ` · ${r.pendingLabel}` : ''}
                      </p>
                    </div>
                    {r.status === 'PENDING_MANAGER' || r.status === 'PENDING_HR' ? (
                      <PrimaryButton variant="secondary" onClick={() => void onCancel(r.id)}>
                        Cancel
                      </PrimaryButton>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <PrimaryButton variant="secondary" onClick={() => void exportCalendar('csv')}>
                Export CSV
              </PrimaryButton>
              <PrimaryButton variant="secondary" onClick={() => void exportCalendar('xlsx')}>
                Export XLSX
              </PrimaryButton>
            </div>
            {calendar.length === 0 ? (
              <EmptyState title="No leaves in calendar" description="Approved and pending leaves will appear here without reasons or attachments." />
            ) : (
              <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                    <tr>
                      <th className="px-4 py-3">Employee</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3">Days</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calendar.map((c) => (
                      <tr key={c.requestId} className="border-b border-[#E1E6EE] last:border-0">
                        <td className="px-4 py-3 font-medium text-[#1B2430]">{c.employeeName} ({c.employeeCode})</td>
                        <td className="px-4 py-3 text-[#5E6B7A]">{c.departmentName}</td>
                        <td className="px-4 py-3">{c.leaveTypeCode}</td>
                        <td className="px-4 py-3">{formatIndianDate(c.fromDate)} – {formatIndianDate(c.toDate)}</td>
                        <td className="px-4 py-3">{c.days}</td>
                        <td className="px-4 py-3">
                          <StatusChip label={c.isPending ? 'PENDING' : 'APPROVED'} tone={c.isPending ? 'warning' : 'success'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
