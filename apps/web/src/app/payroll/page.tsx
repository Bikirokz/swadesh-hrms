'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDate, formatInrPaise } from '../../lib/format';

interface PayrollRunSummary {
  id: string;
  month: number;
  year: number;
  label: string;
  status: 'DRAFT' | 'LOCKED' | 'PUBLISHED';
  calendarDays: number;
  headcount: number;
  paidCount: number;
  totalGrossPaise: number;
  totalDeductionsPaise: number;
  totalReimbursementsAddedPaise: number;
  totalNetPayPaise: number;
  lockedAt: string | null;
}

export default function PayrollRunsPage() {
  const { apiFetch } = useAuth();
  const now = new Date();
  const [runs, setRuns] = useState<PayrollRunSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: PayrollRunSummary[] }>('/payroll/runs');
      setRuns(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load payroll runs');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateErr(null);
    try {
      await apiFetch('/payroll/runs', {
        method: 'POST',
        body: JSON.stringify({ month: Number(month), year: Number(year) }),
      });
      setShowCreate(false);
      await load();
    } catch (err) {
      setCreateErr(err instanceof Error ? err.message : 'Unable to create payroll run');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell allowedRoles={['HR']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Payroll Runs</h1>
            <p className="text-sm text-[#5E6B7A]">
              Monthly wizard: review → pre-lock checks → lock → export bank payout CSV → mark paid → publish payslips.
            </p>
          </div>
          <PrimaryButton onClick={() => setShowCreate(true)}>Create Payroll Run</PrimaryButton>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : runs.length === 0 ? (
          <EmptyState
            title="No payroll runs yet"
            description="Create a monthly draft payroll run to compute paid days, earnings, deductions, and net pay."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-sm">
              <thead className="bg-[#F6F8FB] text-left text-xs font-semibold uppercase tracking-wide text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Headcount</th>
                  <th className="px-4 py-3 text-right">Gross</th>
                  <th className="px-4 py-3 text-right">Deductions</th>
                  <th className="px-4 py-3 text-right">Reimb.</th>
                  <th className="px-4 py-3 text-right">Net Payable</th>
                  <th className="px-4 py-3">Locked</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {runs.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F6F8FB]/60">
                    <td className="px-4 py-3 font-medium text-[#1B2430]">{r.label}</td>
                    <td className="px-4 py-3">
                      <StatusChip
                        label={r.status}
                        tone={
                          r.status === 'PUBLISHED'
                            ? 'success'
                            : r.status === 'LOCKED'
                              ? 'info'
                              : 'warning'
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {r.headcount} ({r.paidCount} paid)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(r.totalGrossPaise)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(r.totalDeductionsPaise)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(r.totalReimbursementsAddedPaise)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatInrPaise(r.totalNetPayPaise)}</td>
                    <td className="px-4 py-3 text-xs text-[#5E6B7A]">
                      {r.lockedAt ? formatIndianDate(r.lockedAt) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/payroll/${r.id}`}
                        className="inline-flex rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-1.5 text-xs font-medium text-[#1F4EA3] hover:bg-[#F6F8FB]"
                      >
                        Open Wizard
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showCreate ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <form
              onSubmit={handleCreate}
              className="w-full max-w-sm space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-6 shadow-xl"
            >
              <h2 className="text-lg font-semibold text-[#1B2430]">Create DRAFT Payroll Run</h2>
              {createErr ? (
                <p className="rounded-[8px] bg-[#FFEBEE] px-3 py-2 text-sm text-[#C62828]">{createErr}</p>
              ) : null}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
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
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <PrimaryButton type="button" variant="secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </PrimaryButton>
                <PrimaryButton type="submit" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Run'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
