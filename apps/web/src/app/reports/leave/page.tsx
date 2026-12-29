'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { EmptyState, ErrorRetry, LoadingSkeleton, PrimaryButton } from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';

interface UtilisationRow {
  userId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeCode: string;
  opening: number;
  accrued: number;
  adjusted: number;
  used: number;
  pending: number;
  available: number;
  utilisationPct: number;
}

interface CorrectionsSummaryRow {
  month: string;
  submitted: number;
  approved: number;
  rejected: number;
  cancelled: number;
  stillPending: number;
  directHrAdminCorrections: number;
}

export default function LeaveReportsPage() {
  const { apiFetch, apiFetchBlob } = useAuth();
  const [tab, setTab] = useState<'utilisation' | 'corrections'>('utilisation');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [fromMonth, setFromMonth] = useState(`${new Date().getFullYear()}-01`);
  const [toMonth, setToMonth] = useState(`${new Date().getFullYear()}-12`);
  const [utilRows, setUtilRows] = useState<UtilisationRow[]>([]);
  const [corrRows, setCorrRows] = useState<CorrectionsSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'utilisation') {
        const res = await apiFetch<{ items: UtilisationRow[] }>(`/reports/leave/utilisation?year=${year}`);
        setUtilRows(res.items);
      } else {
        const res = await apiFetch<{ items: CorrectionsSummaryRow[] }>(
          `/reports/attendance/corrections-summary?from_month=${fromMonth}&to_month=${toMonth}`,
        );
        setCorrRows(res.items);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, tab, year, fromMonth, toMonth]);

  useEffect(() => {
    void load();
  }, [load]);

  const download = async (format: 'csv' | 'xlsx') => {
    const path =
      tab === 'utilisation'
        ? `/reports/leave/utilisation?year=${year}&format=${format}`
        : `/reports/attendance/corrections-summary?from_month=${fromMonth}&to_month=${toMonth}&format=${format}`;
    const blob = await apiFetchBlob(path);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tab === 'utilisation' ? `leave-utilisation-${year}.${format}` : `corrections-summary.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell allowedRoles={['MANAGER', 'HR', 'ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-[#1B2430]">Leave & Regularisation Reports</h1>
          <div className="flex gap-2">
            <PrimaryButton variant={tab === 'utilisation' ? 'primary' : 'secondary'} onClick={() => setTab('utilisation')}>
              Leave Utilisation
            </PrimaryButton>
            <PrimaryButton variant={tab === 'corrections' ? 'primary' : 'secondary'} onClick={() => setTab('corrections')}>
              Regularisation Summary
            </PrimaryButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          {tab === 'utilisation' ? (
            <input type="number" value={year} onChange={(e) => setYear(e.target.value)} className="w-28 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          ) : (
            <div className="flex items-center gap-2">
              <input type="month" value={fromMonth} onChange={(e) => setFromMonth(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              <span className="text-sm text-[#5E6B7A]">to</span>
              <input type="month" value={toMonth} onChange={(e) => setToMonth(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
            </div>
          )}
          <div className="flex gap-2">
            <PrimaryButton variant="secondary" onClick={() => void download('csv')}>Export CSV</PrimaryButton>
            <PrimaryButton variant="secondary" onClick={() => void download('xlsx')}>Export XLSX</PrimaryButton>
          </div>
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : tab === 'utilisation' ? (
          utilRows.length === 0 ? (
            <EmptyState title="No leave balance rows" description="Try another year or seed balances." />
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                  <tr>
                    <th className="px-3 py-3">Employee</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Open</th>
                    <th className="px-3 py-3">Accr</th>
                    <th className="px-3 py-3">Adj</th>
                    <th className="px-3 py-3">Used</th>
                    <th className="px-3 py-3">Pend</th>
                    <th className="px-3 py-3">Avail</th>
                    <th className="px-3 py-3">Util %</th>
                  </tr>
                </thead>
                <tbody>
                  {utilRows.map((r) => (
                    <tr key={`${r.userId}-${r.leaveTypeCode}`} className="border-b border-[#E1E6EE] last:border-0">
                      <td className="px-3 py-3 font-medium">{r.employeeName} ({r.employeeCode})</td>
                      <td className="px-3 py-3">{r.leaveTypeCode}</td>
                      <td className="px-3 py-3">{r.opening}</td>
                      <td className="px-3 py-3">{r.accrued}</td>
                      <td className="px-3 py-3">{r.adjusted}</td>
                      <td className="px-3 py-3">{r.used}</td>
                      <td className="px-3 py-3">{r.pending}</td>
                      <td className="px-3 py-3 font-semibold text-[#1F4EA3]">{r.available}</td>
                      <td className="px-3 py-3">{r.utilisationPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Approved</th>
                  <th className="px-4 py-3">Rejected</th>
                  <th className="px-4 py-3">Cancelled</th>
                  <th className="px-4 py-3">Pending</th>
                  <th className="px-4 py-3">Direct HR/Admin</th>
                </tr>
              </thead>
              <tbody>
                {corrRows.map((c) => (
                  <tr key={c.month} className="border-b border-[#E1E6EE] last:border-0">
                    <td className="px-4 py-3 font-medium">{c.month}</td>
                    <td className="px-4 py-3">{c.submitted}</td>
                    <td className="px-4 py-3">{c.approved}</td>
                    <td className="px-4 py-3">{c.rejected}</td>
                    <td className="px-4 py-3">{c.cancelled}</td>
                    <td className="px-4 py-3">{c.stillPending}</td>
                    <td className="px-4 py-3">{c.directHrAdminCorrections}</td>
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
