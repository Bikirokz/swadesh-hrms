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

interface DeptSummary {
  departmentId: string | null;
  departmentName: string;
  headcount: number;
  totalGrossPaise: number;
  totalDeductionsPaise: number;
  totalReimbursementsAddedPaise: number;
  totalNetPayablePaise: number;
  paidNetPaise: number;
  unpaidNetPaise: number;
}

interface PayrollReportResponse {
  runId: string;
  month: number;
  year: number;
  periodLabel: string;
  status: string;
  isProvisional: boolean;
  scope: 'FULL' | 'AGGREGATES_ONLY';
  headcount: number;
  totalGrossPaise: number;
  totalDeductionsPaise: number;
  totalReimbursementsAddedPaise: number;
  totalNetPayablePaise: number;
  paidNetPaise: number;
  unpaidNetPaise: number;
  byDepartment: DeptSummary[];
}

export default function PayrollReportsPage() {
  const { apiFetch, apiFetchBlob } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState<PayrollReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<PayrollReportResponse>(
        `/reports/payroll/summary?month=${month}&year=${year}`,
      );
      setReport(res);
    } catch (e) {
      setReport(null);
      setError(e instanceof Error ? e.message : 'Unable to load payroll summary');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, month, year]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleExport(fmt: 'csv' | 'xlsx') {
    const blob = await apiFetchBlob(
      `/reports/payroll/summary?month=${month}&year=${year}&format=${fmt}`,
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll-summary-${year}-${String(month).padStart(2, '0')}.${fmt}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Payroll Summary Report</h1>
            <p className="text-sm text-[#5E6B7A]">
              Reads stored payroll item values. Admins see department aggregates only.
            </p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant="secondary" onClick={() => void handleExport('csv')} disabled={!report}>
              Export CSV
            </PrimaryButton>
            <PrimaryButton variant="secondary" onClick={() => void handleExport('xlsx')} disabled={!report}>
              Export XLSX
            </PrimaryButton>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            >
              {[1,2,3,4,5,6,7,8,9,10,11,12].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Year</label>
            <input
              type="number"
              min={2000}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-28 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            />
          </div>
          <PrimaryButton onClick={() => void load()}>Load</PrimaryButton>
        </div>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : !report ? (
          <EmptyState title="No payroll run" description="Select a month with a payroll run." />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip label={report.periodLabel} tone="info" />
              <StatusChip label={report.status} tone={report.isProvisional ? 'warning' : 'success'} />
              {report.isProvisional ? (
                <StatusChip label="Provisional (DRAFT)" tone="warning" />
              ) : null}
              {report.scope === 'AGGREGATES_ONLY' ? (
                <StatusChip label="Aggregates Only" tone="neutral" />
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Headcount</p>
                <p className="mt-1 text-lg font-semibold">{report.headcount}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Total Gross</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(report.totalGrossPaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Total Deductions</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(report.totalDeductionsPaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Net Payable</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(report.totalNetPayablePaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Paid / Unpaid</p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {formatInrPaise(report.paidNetPaise)} / {formatInrPaise(report.unpaidNetPaise)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="min-w-full divide-y divide-[#E1E6EE] text-sm">
                <thead className="bg-[#F6F8FB] text-left text-xs font-semibold uppercase tracking-wide text-[#5E6B7A]">
                  <tr>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3 text-right">Headcount</th>
                    <th className="px-4 py-3 text-right">Gross</th>
                    <th className="px-4 py-3 text-right">Deductions</th>
                    <th className="px-4 py-3 text-right">Reimb.</th>
                    <th className="px-4 py-3 text-right">Net Payable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E6EE]">
                  {report.byDepartment.map((d) => (
                    <tr key={d.departmentName}>
                      <td className="px-4 py-3 font-medium text-[#1B2430]">{d.departmentName}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{d.headcount}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(d.totalGrossPaise)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(d.totalDeductionsPaise)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(d.totalReimbursementsAddedPaise)}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatInrPaise(d.totalNetPayablePaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
