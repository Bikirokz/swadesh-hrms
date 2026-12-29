'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  AgeingChip,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDateTime, formatInrPaise } from '../../lib/format';

interface DashboardData {
  filters: { from: string; to: string; departmentId: string | null };
  asOf: string;
  computedAt: string;
  tiles: {
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees: number;
    todayPresent: number;
    todayAbsent: number;
    todayAbsentLabel: string;
    employeesOnLeaveToday: number;
    notWorkingToday: number;
    employedActiveToday: number;
    isTodayProvisional: boolean;
    attendancePct: number;
    departmentDistribution: Array<{
      departmentId: string | null;
      departmentName: string;
      activeCount: number;
    }>;
    monthlyAttendanceTrend: Array<{
      month: string;
      attendancePct: number;
    }>;
    pendingApprovals: {
      total: number;
      byEntityType: Record<string, number>;
      byAgeingBand: { NORMAL: number; AGEING: number; OVERDUE: number };
    };
    monthlyPayrollSummary: {
      periodLabel: string;
      status: string;
      isProvisional: boolean;
      scope: 'FULL' | 'AGGREGATES_ONLY';
      headcount: number;
      totalGrossPaise: number;
      totalDeductionsPaise: number;
      totalNetPayablePaise: number;
      paidNetPaise: number;
      unpaidNetPaise: number;
    } | null;
    monthlyReimbursementSummary: {
      month: string;
      submittedCount: number;
      totalOriginalPaise: number;
      totalApprovedPaise: number;
      paidAmountPaise: number;
      approvedUnpaidPaise: number;
      awaitingApprovalPaise: number;
    };
  };
}

interface DepartmentOption {
  id: string;
  name: string;
}

export default function HrDashboardPage() {
  const { apiFetch } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const firstOfMonth = `${today.slice(0, 7)}-01`;
  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(today);
  const [deptId, setDeptId] = useState('');
  const [depts, setDepts] = useState<DepartmentOption[]>([]);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      if (deptId) qs.set('department_id', deptId);
      const [dash, deptRes] = await Promise.all([
        apiFetch<DashboardData>(`/reports/hr-dashboard?${qs.toString()}`),
        apiFetch<{ items: DepartmentOption[] }>('/departments'),
      ]);
      setData(dash);
      setDepts(deptRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load HR Dashboard');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, from, to, deptId]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxDept = Math.max(
    1,
    ...(data?.tiles.departmentDistribution.map((d) => d.activeCount) ?? [1]),
  );
  const trend = data?.tiles.monthlyAttendanceTrend ?? [];

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">HR Dashboard</h1>
            <p className="text-sm text-[#5E6B7A]">
              Live snapshot & workforce overview · Today&apos;s attendance buckets are provisional until the nightly job runs.
            </p>
          </div>
          {data ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip label="Live / Provisional Today" tone="warning" />
              <span className="text-xs text-[#5E6B7A]">
                Updated {formatIndianDateTime(data.computedAt)}
              </span>
            </div>
          ) : null}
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
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Department</label>
            <select
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              className="min-w-[180px] rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            >
              <option value="">All Departments</option>
              {depts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <PrimaryButton onClick={() => void load()}>Refresh</PrimaryButton>
        </div>

        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : !data ? null : (
          <>
            {/* Tiles 1-3: Headcount snapshot */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">1. Total Employees</p>
                <p className="mt-2 text-3xl font-semibold text-[#1B2430]">{data.tiles.totalEmployees}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">2. Active Employees</p>
                <p className="mt-2 text-3xl font-semibold text-[#2E7D32]">{data.tiles.activeEmployees}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">3. Inactive Employees</p>
                <p className="mt-2 text-3xl font-semibold text-[#5E6B7A]">{data.tiles.inactiveEmployees}</p>
              </div>
            </div>

            {/* Tiles 4-7: Live Today buckets + finalised Attendance % */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">4. Today&apos;s Present</p>
                <p className="mt-2 text-3xl font-semibold text-[#2E7D32]">{data.tiles.todayPresent}</p>
                <p className="mt-1 text-xs text-[#5E6B7A]">Not working today: {data.tiles.notWorkingToday}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">5. Today&apos;s Absent</p>
                <p className="mt-2 text-3xl font-semibold text-[#C62828]">{data.tiles.todayAbsent}</p>
                <p className="mt-1 text-xs text-[#5E6B7A]">Provisional ({data.tiles.todayAbsentLabel})</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5E6B7A]">6. On Leave Today</p>
                <p className="mt-2 text-3xl font-semibold text-[#1F4EA3]">{data.tiles.employeesOnLeaveToday}</p>
                <p className="mt-1 text-xs text-[#5E6B7A]">Employed active today: {data.tiles.employedActiveToday}</p>
              </div>
              <div className="rounded-[12px] border border-[#1F4EA3]/30 bg-[#E8EEF8] p-5">
                <p className="text-xs font-medium uppercase text-[#163A7A]">7. Attendance %</p>
                <p className="mt-2 text-3xl font-semibold text-[#163A7A]">{data.tiles.attendancePct.toFixed(2)}%</p>
                <p className="mt-1 text-xs text-[#163A7A]">Finalised days only</p>
              </div>
            </div>

            {/* Tiles 8 & 9: Distribution Bar Chart + Monthly Trend Line */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <h2 className="text-base font-semibold text-[#1B2430]">8. Department-wise Distribution</h2>
                <p className="mb-4 text-xs text-[#5E6B7A]">Active employees per department (snapshot)</p>
                {data.tiles.departmentDistribution.length === 0 ? (
                  <p className="text-sm text-[#5E6B7A]">No active employees.</p>
                ) : (
                  <div className="space-y-3" role="img" aria-label="Department distribution bar chart">
                    {data.tiles.departmentDistribution.map((d) => {
                      const pct = Math.max(4, Math.round((d.activeCount / maxDept) * 100));
                      return (
                        <div key={d.departmentName}>
                          <div className="mb-1 flex justify-between text-xs text-[#1B2430]">
                            <span className="font-medium">{d.departmentName}</span>
                            <span className="tabular-nums">{d.activeCount}</span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-[#F1F4F8]">
                            <div
                              className="h-3 rounded-full bg-[#1F4EA3]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <h2 className="text-base font-semibold text-[#1B2430]">9. Monthly Attendance Trend</h2>
                <p className="mb-4 text-xs text-[#5E6B7A]">Attendance % per calendar month (finalised days)</p>
                {trend.length === 0 ? (
                  <p className="text-sm text-[#5E6B7A]">No trend data.</p>
                ) : (
                  <div className="space-y-3">
                    <svg
                      viewBox="0 0 360 120"
                      className="h-32 w-full"
                      role="img"
                      aria-label="Monthly attendance trend line chart"
                    >
                      <line x1="20" y1="100" x2="340" y2="100" stroke="#E1E6EE" strokeWidth="1" />
                      <line x1="20" y1="50" x2="340" y2="50" stroke="#E1E6EE" strokeDasharray="3 3" strokeWidth="1" />
                      <polyline
                        fill="none"
                        stroke="#16A394"
                        strokeWidth="2.5"
                        points={trend
                          .map((pt, idx) => {
                            const x =
                              trend.length === 1
                                ? 180
                                : 20 + (idx / (trend.length - 1)) * 320;
                            const y = 100 - Math.min(100, Math.max(0, pt.attendancePct)) * 0.8;
                            return `${x},${y}`;
                          })
                          .join(' ')}
                      />
                      {trend.map((pt, idx) => {
                        const x =
                          trend.length === 1
                            ? 180
                            : 20 + (idx / (trend.length - 1)) * 320;
                        const y = 100 - Math.min(100, Math.max(0, pt.attendancePct)) * 0.8;
                        return <circle key={pt.month} cx={x} cy={y} r="3.5" fill="#1F4EA3" />;
                      })}
                    </svg>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-[#5E6B7A] sm:grid-cols-6">
                      {trend.map((pt) => (
                        <div key={pt.month}>
                          <div className="font-medium text-[#1B2430]">{pt.attendancePct.toFixed(1)}%</div>
                          <div>{pt.month}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tiles 10-12 */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B2430]">10. Pending Approvals</h2>
                  <Link href="/approvals" className="text-xs font-medium text-[#1F4EA3] hover:underline">
                    View Overview
                  </Link>
                </div>
                <p className="mt-2 text-3xl font-semibold text-[#1B2430]">{data.tiles.pendingApprovals.total}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <AgeingChip band="NORMAL" />
                  <span className="text-xs text-[#5E6B7A]">{data.tiles.pendingApprovals.byAgeingBand.NORMAL}</span>
                  <AgeingChip band="AGEING" />
                  <span className="text-xs text-[#5E6B7A]">{data.tiles.pendingApprovals.byAgeingBand.AGEING}</span>
                  <AgeingChip band="OVERDUE" />
                  <span className="text-xs text-[#5E6B7A]">{data.tiles.pendingApprovals.byAgeingBand.OVERDUE}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1 text-xs text-[#5E6B7A]">
                  {Object.entries(data.tiles.pendingApprovals.byEntityType).map(([k, v]) => (
                    <div key={k} className="flex justify-between rounded bg-[#F6F8FB] px-2 py-1">
                      <span>{k}</span>
                      <strong className="text-[#1B2430]">{v}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B2430]">11. Monthly Payroll</h2>
                  <Link href="/reports/payroll" className="text-xs font-medium text-[#1F4EA3] hover:underline">
                    Open Report
                  </Link>
                </div>
                {!data.tiles.monthlyPayrollSummary ? (
                  <p className="mt-4 text-sm text-[#5E6B7A]">No payroll run for this month yet.</p>
                ) : (
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex flex-wrap gap-1.5">
                      <StatusChip label={data.tiles.monthlyPayrollSummary.periodLabel} tone="info" />
                      <StatusChip
                        label={data.tiles.monthlyPayrollSummary.status}
                        tone={data.tiles.monthlyPayrollSummary.isProvisional ? 'warning' : 'success'}
                      />
                      {data.tiles.monthlyPayrollSummary.scope === 'AGGREGATES_ONLY' ? (
                        <StatusChip label="Aggregates Only" tone="neutral" />
                      ) : null}
                    </div>
                    <p className="text-2xl font-semibold tabular-nums text-[#1B2430]">
                      {formatInrPaise(data.tiles.monthlyPayrollSummary.totalNetPayablePaise)}
                    </p>
                    <p className="text-xs text-[#5E6B7A]">
                      Headcount: {data.tiles.monthlyPayrollSummary.headcount} · Gross{' '}
                      {formatInrPaise(data.tiles.monthlyPayrollSummary.totalGrossPaise)} · Ded{' '}
                      {formatInrPaise(data.tiles.monthlyPayrollSummary.totalDeductionsPaise)}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B2430]">12. Monthly Reimbursements</h2>
                  <Link href="/reports/reimbursements" className="text-xs font-medium text-[#1F4EA3] hover:underline">
                    Open Report
                  </Link>
                </div>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-[#1B2430]">
                  {formatInrPaise(data.tiles.monthlyReimbursementSummary.totalApprovedPaise)}
                </p>
                <p className="text-xs text-[#5E6B7A]">
                  {data.tiles.monthlyReimbursementSummary.month} ·{' '}
                  {data.tiles.monthlyReimbursementSummary.submittedCount} submitted claims
                </p>
                <div className="mt-3 space-y-1 text-xs text-[#5E6B7A]">
                  <div className="flex justify-between">
                    <span>Paid</span>
                    <strong className="text-[#16A394] tabular-nums">
                      {formatInrPaise(data.tiles.monthlyReimbursementSummary.paidAmountPaise)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Approved Unpaid</span>
                    <strong className="text-[#1B2430] tabular-nums">
                      {formatInrPaise(data.tiles.monthlyReimbursementSummary.approvedUnpaidPaise)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Awaiting Approval</span>
                    <strong className="text-[#B26A00] tabular-nums">
                      {formatInrPaise(data.tiles.monthlyReimbursementSummary.awaitingApprovalPaise)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
