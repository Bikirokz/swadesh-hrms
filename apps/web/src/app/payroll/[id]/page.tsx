'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import {
  ConfirmDialog,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';
import { formatIndianDate, formatInrPaise } from '../../../lib/format';

interface PayrollItemRow {
  id: string;
  userId: string;
  employeeCode: string;
  employeeName: string;
  employmentStatus: string;
  departmentName: string;
  paidDays: string;
  lopDays: string;
  reimbursementsAddedPaise: number;
  adjustmentsTotalPaise: number;
  grossPaise: number;
  totalDeductionsPaise: number;
  netPayPaise: number;
  paymentStatus: 'UNPAID' | 'PAID';
  utr: string | null;
  bankAccountMasked: string | null;
  bankIfsc: string | null;
  bankDetailsUpdatedAt: string | null;
  bankChangedSinceRunCreated: boolean;
  payslipId: string | null;
}

interface RunDetail {
  id: string;
  month: number;
  year: number;
  label: string;
  status: 'DRAFT' | 'LOCKED' | 'PUBLISHED';
  calendarDays: number;
  headcount: number;
  totalGrossPaise: number;
  totalDeductionsPaise: number;
  totalReimbursementsAddedPaise: number;
  totalNetPayPaise: number;
  paidNetPaise: number;
  unpaidNetPaise: number;
  lockedAt: string | null;
  lockOverrideReason: string | null;
  items: PayrollItemRow[];
}

interface CheckIssue {
  code: string;
  message: string;
  employeeCode?: string;
  employeeName?: string;
  entityId?: string;
}

interface ChecksResponse {
  canLock: boolean;
  requiresOverride: boolean;
  hardBlockers: CheckIssue[];
  overrideableBlockers: CheckIssue[];
  warnings: CheckIssue[];
  reimbursementsToAttach: {
    enabled: boolean;
    claimCount: number;
    totalApprovedPaise: number;
  };
}

interface PayoutExportRow {
  id: string;
  format: string;
  rowCount: number;
  totalAmountPaise: number;
  createdAt: string;
}

export default function PayrollRunWizardPage() {
  const { id } = useParams<{ id: string }>();
  const { apiFetch } = useAuth();
  const [run, setRun] = useState<RunDetail | null>(null);
  const [checks, setChecks] = useState<ChecksResponse | null>(null);
  const [exportsList, setExportsList] = useState<PayoutExportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [overrideReason, setOverrideReason] = useState('');
  const [utr, setUtr] = useState('');
  const [showLockConfirm, setShowLockConfirm] = useState(false);
  const [exportErrors, setExportErrors] = useState<Array<{ employeeCode: string; issues: string[] }>>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [runRes, checksRes, expRes] = await Promise.all([
        apiFetch<RunDetail>(`/payroll/runs/${id}`),
        apiFetch<ChecksResponse>(`/payroll/runs/${id}/checks`),
        apiFetch<{ items: PayoutExportRow[] }>(`/payroll/runs/${id}/payout-exports`),
      ]);
      setRun(runRes);
      setChecks(checksRes);
      setExportsList(expRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load payroll run');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function runAction(fn: () => Promise<string>) {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const msg = await fn();
      setMessage(msg);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusy(false);
    }
  }

  async function downloadExport(exportId: string) {
    try {
      const { url } = await apiFetch<{ url: string }>(
        `/payroll/runs/${id}/payout-exports/${exportId}/download`,
      );
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Download failed');
    }
  }

  return (
    <AppShell allowedRoles={['HR']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/payroll" className="text-xs font-medium text-[#1F4EA3] hover:underline">
              ← Back to Payroll Runs
            </Link>
            <h1 className="mt-1 text-2xl font-semibold text-[#1B2430]">
              Payroll Run: {run?.label ?? 'Loading...'}
            </h1>
          </div>
          {run ? (
            <StatusChip
              label={run.status}
              tone={
                run.status === 'PUBLISHED'
                  ? 'success'
                  : run.status === 'LOCKED'
                    ? 'info'
                    : 'warning'
              }
            />
          ) : null}
        </div>

        {message ? (
          <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] px-4 py-3 text-sm text-[#2E7D32]">
            {message}
          </div>
        ) : null}
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}

        {loading || !run || !checks ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Headcount</p>
                <p className="mt-1 text-lg font-semibold text-[#1B2430]">{run.headcount}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Gross</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(run.totalGrossPaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Deductions</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(run.totalDeductionsPaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <p className="text-xs text-[#5E6B7A]">Reimbursements</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatInrPaise(run.totalReimbursementsAddedPaise)}</p>
              </div>
              <div className="rounded-[12px] border border-[#1F4EA3]/30 bg-[#E8EEF8] p-4">
                <p className="text-xs text-[#163A7A]">Net Payable</p>
                <p className="mt-1 text-lg font-semibold text-[#163A7A] tabular-nums">{formatInrPaise(run.totalNetPayPaise)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
              {run.status === 'DRAFT' ? (
                <>
                  <PrimaryButton
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        await apiFetch(`/payroll/runs/${id}/recalculate`, { method: 'POST' });
                        return 'Draft payroll recalculated.';
                      })
                    }
                  >
                    Recalculate Draft
                  </PrimaryButton>
                  <PrimaryButton
                    disabled={busy || !checks.canLock}
                    onClick={() => setShowLockConfirm(true)}
                  >
                    Lock Payroll Run
                  </PrimaryButton>
                </>
              ) : (
                <>
                  <PrimaryButton
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        const res = await apiFetch<{
                          rowCount: number;
                          totalAmountPaise: number;
                          excludedRows: Array<{ employeeCode: string; issues: string[] }>;
                        }>(`/payroll/runs/${id}/payout-sheet`, {
                          method: 'POST',
                          body: JSON.stringify({ format: 'csv', payment_mode: 'NEFT' }),
                        });
                        setExportErrors(res.excludedRows);
                        return `Exported ${res.rowCount} rows (${formatInrPaise(res.totalAmountPaise)}).`;
                      })
                    }
                  >
                    Export Bank Payout CSV
                  </PrimaryButton>
                  <input
                    type="text"
                    placeholder="UTR Reference (optional)"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                  <PrimaryButton
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        const res = await apiFetch<{
                          markedItemsCount: number;
                          cascadedReimbursementsCount: number;
                        }>(`/payroll/runs/${id}/mark-paid`, {
                          method: 'POST',
                          body: JSON.stringify({ utr: utr.trim() || undefined }),
                        });
                        return `Marked ${res.markedItemsCount} items PAID (${res.cascadedReimbursementsCount} reimbursements cascaded).`;
                      })
                    }
                  >
                    Mark Eligible Items Paid
                  </PrimaryButton>
                  <PrimaryButton
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        const res = await apiFetch<{ queued: boolean; itemCount?: number; generated?: number }>(
                          `/payroll/runs/${id}/publish-payslips`,
                          { method: 'POST' },
                        );
                        return res.queued
                          ? `Queued payslip PDF generation for ${res.itemCount} employees.`
                          : `Published ${res.generated ?? 0} payslip PDFs.`;
                      })
                    }
                  >
                    Publish Payslips
                  </PrimaryButton>
                </>
              )}
            </div>

            {run.status === 'DRAFT' ? (
              <div className="space-y-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <h2 className="text-base font-semibold text-[#1B2430]">Pre-Lock Checks</h2>
                <p className="text-xs text-[#5E6B7A]">
                  Reimbursements attached on lock:{' '}
                  {checks.reimbursementsToAttach.enabled
                    ? `${checks.reimbursementsToAttach.claimCount} claims (${formatInrPaise(checks.reimbursementsToAttach.totalApprovedPaise)})`
                    : 'Disabled (add_reimbursement_to_payroll = false)'}
                </p>
                {checks.hardBlockers.length > 0 ? (
                  <div className="rounded-[8px] border border-[#FFCDD2] bg-[#FFEBEE] p-3">
                    <p className="text-xs font-semibold text-[#C62828]">Hard Blockers (cannot override):</p>
                    <ul className="mt-1 list-disc pl-5 text-xs text-[#C62828]">
                      {checks.hardBlockers.map((b, i) => (
                        <li key={i}>
                          {b.employeeCode ? `${b.employeeCode}: ` : ''}
                          {b.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {checks.overrideableBlockers.length > 0 ? (
                  <div className="space-y-2 rounded-[8px] border border-[#FFE0B2] bg-[#FFF3E0] p-3">
                    <p className="text-xs font-semibold text-[#B26A00]">
                      Overrideable Blockers (mandatory lock override reason):
                    </p>
                    <ul className="list-disc pl-5 text-xs text-[#B26A00]">
                      {checks.overrideableBlockers.map((b, i) => (
                        <li key={i}>
                          {b.employeeCode ? `${b.employeeCode}: ` : ''}
                          {b.message}
                        </li>
                      ))}
                    </ul>
                    <input
                      type="text"
                      placeholder="Enter lock override reason..."
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      className="w-full rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                ) : null}
                {checks.warnings.length > 0 ? (
                  <ul className="list-disc pl-5 text-xs text-[#5E6B7A]">
                    {checks.warnings.map((w, i) => (
                      <li key={i}>
                        {w.employeeCode ? `${w.employeeCode}: ` : ''}
                        {w.message}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            {exportErrors.length > 0 ? (
              <div className="rounded-[12px] border border-[#FFE0B2] bg-[#FFF3E0] p-4 text-xs text-[#B26A00]">
                <p className="font-semibold">Excluded from payout CSV:</p>
                <ul className="mt-1 list-disc pl-5">
                  {exportErrors.map((e, i) => (
                    <li key={i}>
                      {e.employeeCode}: {e.issues.join(', ')}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="min-w-full divide-y divide-[#E1E6EE] text-sm">
                <thead className="bg-[#F6F8FB] text-left text-xs font-semibold uppercase tracking-wide text-[#5E6B7A]">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Paid / LOP</th>
                    <th className="px-4 py-3 text-right">Gross</th>
                    <th className="px-4 py-3 text-right">Deductions</th>
                    <th className="px-4 py-3 text-right">Reimb.</th>
                    <th className="px-4 py-3 text-right">Net Pay</th>
                    <th className="px-4 py-3">Bank</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Payslip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E6EE]">
                  {run.items.map((it) => (
                    <tr key={it.id} className="hover:bg-[#F6F8FB]/60">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#1B2430]">{it.employeeName}</div>
                        <div className="text-xs text-[#5E6B7A]">
                          {it.employeeCode} · {it.departmentName} · {it.employmentStatus}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {it.paidDays} / {it.lopDays}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(it.grossPaise)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(it.totalDeductionsPaise)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(it.reimbursementsAddedPaise)}</td>
                      <td
                        className={`px-4 py-3 text-right font-semibold tabular-nums ${
                          it.netPayPaise < 0 ? 'text-[#C62828]' : 'text-[#1B2430]'
                        }`}
                      >
                        {formatInrPaise(it.netPayPaise)}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5E6B7A]">
                        <div>{it.bankAccountMasked ?? 'Missing'} {it.bankIfsc ? `· ${it.bankIfsc}` : ''}</div>
                        {it.bankChangedSinceRunCreated ? (
                          <StatusChip label="Bank Changed" tone="warning" />
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip
                          label={it.paymentStatus}
                          tone={it.paymentStatus === 'PAID' ? 'success' : 'neutral'}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {it.payslipId ? (
                          <StatusChip label="Published" tone="success" />
                        ) : (
                          <span className="text-[#5E6B7A]">Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {exportsList.length > 0 ? (
              <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <h2 className="mb-3 text-base font-semibold text-[#1B2430]">Payout Export History</h2>
                <div className="space-y-2">
                  {exportsList.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#E1E6EE] bg-[#F6F8FB] px-3 py-2 text-sm"
                    >
                      <span>
                        {exp.format.toUpperCase()} · {exp.rowCount} rows ·{' '}
                        <strong>{formatInrPaise(exp.totalAmountPaise)}</strong> ·{' '}
                        {formatIndianDate(exp.createdAt)}
                      </span>
                      <PrimaryButton variant="secondary" onClick={() => void downloadExport(exp.id)}>
                        Download CSV
                      </PrimaryButton>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        <ConfirmDialog
          open={showLockConfirm}
          title="Lock Payroll Run?"
          description="Locking freezes salary & bank snapshots and applies eligible adjustments. Future corrections must flow through payroll adjustments. This cannot be undone."
          confirmLabel="Lock Now"
          loading={busy}
          onCancel={() => setShowLockConfirm(false)}
          onConfirm={() => {
            setShowLockConfirm(false);
            void runAction(async () => {
              await apiFetch(`/payroll/runs/${id}/lock`, {
                method: 'POST',
                body: JSON.stringify({
                  lock_override_reason: overrideReason.trim() || undefined,
                }),
              });
              return 'Payroll run locked successfully.';
            });
          }}
        />
      </div>
    </AppShell>
  );
}
