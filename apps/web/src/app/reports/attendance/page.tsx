'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
} from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';
import { formatIndianDate } from '../../../lib/format';

interface MonthlyRow {
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  present: number;
  halfDay: number;
  absent: number;
  leave: number;
  weekoff: number;
  holiday: number;
  totalWorkedHours: number;
  attendancePct: number;
}

interface DeptRow {
  departmentName: string;
  headcount: number;
  present: number;
  halfDay: number;
  absent: number;
  leave: number;
  weekoff: number;
  holiday: number;
  totalWorkedHours: number;
  attendancePct: number;
}

export default function AttendanceReportsPage() {
  const { apiFetch, apiFetchBlob, user } = useAuth();
  const isHrAdmin = user?.role === 'HR' || user?.role === 'ADMIN';

  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [tab, setTab] = useState<'monthly' | 'dept'>('monthly');
  const [month, setMonth] = useState(defaultMonth);
  const [from, setFrom] = useState(`${defaultMonth}-01`);
  const [to, setTo] = useState(now.toISOString().slice(0, 10));
  const [asOf, setAsOf] = useState('');
  const [monthlyRows, setMonthlyRows] = useState<MonthlyRow[]>([]);
  const [deptRows, setDeptRows] = useState<DeptRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'monthly') {
        const res = await apiFetch<{ asOf: string; items: MonthlyRow[] }>(
          `/reports/attendance/monthly-summary?month=${month}`,
        );
        setAsOf(res.asOf);
        setMonthlyRows(res.items);
      } else {
        const res = await apiFetch<{ asOf: string; items: DeptRow[] }>(
          `/reports/attendance/department-wise?from=${from}&to=${to}`,
        );
        setAsOf(res.asOf);
        setDeptRows(res.items);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [tab, month, from, to]);

  async function download(format: 'csv' | 'xlsx') {
    setError(null);
    const path =
      tab === 'monthly'
        ? `/reports/attendance/monthly-summary?month=${month}&format=${format}`
        : `/reports/attendance/department-wise?from=${from}&to=${to}&format=${format}`;
    try {
      const blob = await apiFetchBlob(path);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        tab === 'monthly'
          ? `attendance-monthly-${month}.${format}`
          : `attendance-department-${from}-to-${to}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Export failed');
    }
  }

  return (
    <AppShell allowedRoles={['MANAGER', 'HR', 'ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">
              Attendance Reports
            </h1>
            <p className="text-sm text-[#5E6B7A]">
              Read-only finalised attendance summaries
              {asOf ? ` (as of ${formatIndianDate(asOf)})` : ''}.
            </p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant="secondary" onClick={() => download('csv')}>
              Export CSV
            </PrimaryButton>
            <PrimaryButton onClick={() => download('xlsx')}>
              Export XLSX
            </PrimaryButton>
          </div>
        </div>

        <div className="flex gap-2 border-b border-[#E1E6EE]">
          <button
            type="button"
            onClick={() => setTab('monthly')}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${
              tab === 'monthly'
                ? 'border-[#1F4EA3] text-[#1F4EA3]'
                : 'border-transparent text-[#5E6B7A]'
            }`}
          >
            Monthly Summary
          </button>
          {isHrAdmin ? (
            <button
              type="button"
              onClick={() => setTab('dept')}
              className={`border-b-2 px-4 py-2 text-sm font-medium ${
                tab === 'dept'
                  ? 'border-[#1F4EA3] text-[#1F4EA3]'
                  : 'border-transparent text-[#5E6B7A]'
              }`}
            >
              Department-Wise
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          {tab === 'monthly' ? (
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            />
          ) : (
            <>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
            </>
          )}
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : tab === 'monthly' ? (
          monthlyRows.length === 0 ? (
            <EmptyState
              title="No data"
              description="No employees in scope for this month."
            />
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-xs">
                <thead className="bg-[#F6F8FB] uppercase text-[#5E6B7A]">
                  <tr>
                    <th className="px-3 py-2.5">Employee</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5">P</th>
                    <th className="px-3 py-2.5">HD</th>
                    <th className="px-3 py-2.5">A</th>
                    <th className="px-3 py-2.5">L</th>
                    <th className="px-3 py-2.5">WO</th>
                    <th className="px-3 py-2.5">H</th>
                    <th className="px-3 py-2.5">Hours</th>
                    <th className="px-3 py-2.5">Att %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E6EE]">
                  {monthlyRows.map((r) => (
                    <tr key={r.employeeCode}>
                      <td className="px-3 py-2.5">
                        <div className="font-medium">{r.employeeName}</div>
                        <div className="text-[#5E6B7A]">{r.employeeCode}</div>
                      </td>
                      <td className="px-3 py-2.5">{r.departmentName}</td>
                      <td className="px-3 py-2.5">{r.present}</td>
                      <td className="px-3 py-2.5">{r.halfDay}</td>
                      <td className="px-3 py-2.5">{r.absent}</td>
                      <td className="px-3 py-2.5">{r.leave}</td>
                      <td className="px-3 py-2.5">{r.weekoff}</td>
                      <td className="px-3 py-2.5">{r.holiday}</td>
                      <td className="px-3 py-2.5">{r.totalWorkedHours}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#1F4EA3]">
                        {r.attendancePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : deptRows.length === 0 ? (
          <EmptyState
            title="No department data"
            description="Adjust the date range to view department summaries."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-xs">
              <thead className="bg-[#F6F8FB] uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-3 py-2.5">Department</th>
                  <th className="px-3 py-2.5">Headcount</th>
                  <th className="px-3 py-2.5">P</th>
                  <th className="px-3 py-2.5">HD</th>
                  <th className="px-3 py-2.5">A</th>
                  <th className="px-3 py-2.5">L</th>
                  <th className="px-3 py-2.5">WO</th>
                  <th className="px-3 py-2.5">H</th>
                  <th className="px-3 py-2.5">Hours</th>
                  <th className="px-3 py-2.5">Att %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {deptRows.map((r) => (
                  <tr key={r.departmentName}>
                    <td className="px-3 py-2.5 font-medium">{r.departmentName}</td>
                    <td className="px-3 py-2.5">{r.headcount}</td>
                    <td className="px-3 py-2.5">{r.present}</td>
                    <td className="px-3 py-2.5">{r.halfDay}</td>
                    <td className="px-3 py-2.5">{r.absent}</td>
                    <td className="px-3 py-2.5">{r.leave}</td>
                    <td className="px-3 py-2.5">{r.weekoff}</td>
                    <td className="px-3 py-2.5">{r.holiday}</td>
                    <td className="px-3 py-2.5">{r.totalWorkedHours}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#1F4EA3]">
                      {r.attendancePct}%
                    </td>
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
