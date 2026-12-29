'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';
import { formatInrPaise } from '../../../lib/format';

type TabKey = 'attendance' | 'leave' | 'reimbursements' | 'nwd';

export default function DetailReportsPage() {
  const { user, apiFetch, apiFetchBlob } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const firstOfMonth = `${today.slice(0, 7)}-01`;
  const [tab, setTab] = useState<TabKey>('attendance');
  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(today);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isHrOrAdmin = user?.role === 'HR' || user?.role === 'ADMIN';

  const endpointForTab = (t: TabKey) =>
    t === 'attendance'
      ? '/reports/attendance'
      : t === 'leave'
        ? '/reports/leave'
        : t === 'reimbursements'
          ? '/reports/reimbursements'
          : '/reports/non-working-day-punches';

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: Array<Record<string, unknown>> }>(
        `${endpointForTab(tab)}?from=${from}&to=${to}`,
      );
      setRows(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load report');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, tab, from, to]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  async function download(fmt: 'csv' | 'xlsx') {
    try {
      const blob = await apiFetchBlob(
        `${endpointForTab(tab)}?from=${from}&to=${to}&format=${fmt}`,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tab}-detail-${from}-to-${to}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed');
    }
  }

  return (
    <AppShell allowedRoles={['MANAGER', 'HR', 'ADMIN']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Detail Reports</h1>
            <p className="text-sm text-[#5E6B7A]">
              Managers see direct reports only. Leave reasons and bill images are never exposed.
            </p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant="secondary" onClick={() => void download('csv')}>
              Export CSV
            </PrimaryButton>
            <PrimaryButton variant="secondary" onClick={() => void download('xlsx')}>
              Export XLSX
            </PrimaryButton>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'attendance', label: 'Attendance Detail', show: true },
              { key: 'leave', label: 'Leave Detail', show: true },
              { key: 'reimbursements', label: 'Reimbursements Detail', show: isHrOrAdmin },
              { key: 'nwd', label: 'Non-Working-Day Punches', show: true },
            ] as const
          )
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-[8px] px-4 py-2 text-sm font-medium ${
                  tab === t.key
                    ? 'bg-[#1F4EA3] text-white'
                    : 'border border-[#E1E6EE] bg-white text-[#1B2430] hover:bg-[#F6F8FB]'
                }`}
              >
                {t.label}
              </button>
            ))}
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            />
          </div>
          <PrimaryButton onClick={() => void load()}>Apply</PrimaryButton>
        </div>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : rows.length === 0 ? (
          <EmptyState title="No records found" description="Try widening the date range." />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-sm">
              <thead className="bg-[#F6F8FB] text-left text-xs font-semibold uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  {tab === 'reimbursements' ? (
                    <>
                      <th className="px-4 py-3">Claim No</th>
                      <th className="px-4 py-3">Status / Route</th>
                      <th className="px-4 py-3 text-right">Approved</th>
                      <th className="px-4 py-3 text-right">Paid</th>
                    </>
                  ) : tab === 'leave' ? (
                    <>
                      <th className="px-4 py-3">Leave Type</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3 text-right">Days</th>
                      <th className="px-4 py-3">Status</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Classification</th>
                      <th className="px-4 py-3 text-right">Worked Min</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-[#F6F8FB]/60">
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1B2430]">{String(r.employeeName ?? '')}</div>
                      <div className="text-xs text-[#5E6B7A]">{String(r.employeeCode ?? '')}</div>
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">{String(r.departmentName ?? '')}</td>
                    {tab === 'reimbursements' ? (
                      <>
                        <td className="px-4 py-3 font-mono text-xs">{String(r.claimNo ?? '')}</td>
                        <td className="px-4 py-3">
                          <StatusChip label={`${String(r.status)} · ${String(r.paymentRoute)}`} tone="info" />
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatInrPaise(r.approvedPaise as number)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatInrPaise(r.paidPaise as number)}
                        </td>
                      </>
                    ) : tab === 'leave' ? (
                      <>
                        <td className="px-4 py-3">{String(r.leaveTypeName ?? '')}</td>
                        <td className="px-4 py-3 text-xs">{String(r.fromDate)} → {String(r.toDate)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{String(r.days ?? '')}</td>
                        <td className="px-4 py-3">
                          <StatusChip label={String(r.status ?? '')} tone="info" />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 tabular-nums">{String(r.date ?? '')}</td>
                        <td className="px-4 py-3">
                          <StatusChip label={String(r.status ?? r.classification ?? '')} tone="neutral" />
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{String(r.workedMinutes ?? 0)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
