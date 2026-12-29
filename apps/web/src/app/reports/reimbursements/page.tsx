'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { EmptyState, ErrorRetry, LoadingSkeleton, PrimaryButton, StatusChip } from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';
import { formatInrPaise } from '../../../lib/format';

interface CategoryRow {
  category: string;
  itemCount: number;
  originalPaise: number;
  approvedPaise: number;
}

interface AvpSummary {
  submittedCount: number;
  totalOriginalPaise: number;
  approvedCount: number;
  totalApprovedPaise: number;
  paidAmountPaise: number;
  approvedUnpaidPaise: number;
  awaitingApprovalPaise: number;
  manualPaidPaise: number;
  payrollPaidPaise: number;
  payrollAttachedUnpaidPaise: number;
}

interface AvpRow {
  claimNo: string;
  employeeName: string;
  employeeCode: string;
  status: string;
  paymentRoute: string;
  originalPaise: number;
  approvedPaise: number;
  paidPaise: number;
}

export default function ReimbursementReportsPage() {
  const { apiFetch, apiFetchBlob } = useAuth();
  const year = new Date().getFullYear();
  const [tab, setTab] = useState<'category' | 'avp'>('category');
  const [from, setFrom] = useState(`${year}-01-01`);
  const [to, setTo] = useState(`${year}-12-31`);
  const [catRows, setCatRows] = useState<CategoryRow[]>([]);
  const [avpSummary, setAvpSummary] = useState<AvpSummary | null>(null);
  const [avpRows, setAvpRows] = useState<AvpRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'category') {
        const res = await apiFetch<{ items: CategoryRow[] }>(
          `/reports/reimbursements/by-category?from=${from}&to=${to}`,
        );
        setCatRows(res.items);
      } else {
        const res = await apiFetch<{ summary: AvpSummary; items: AvpRow[] }>(
          `/reports/reimbursements/approved-vs-paid?from=${from}&to=${to}`,
        );
        setAvpSummary(res.summary);
        setAvpRows(res.items);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load expense report');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, tab, from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  const download = async (format: 'csv' | 'xlsx') => {
    const base =
      tab === 'category'
        ? `/reports/reimbursements/by-category?from=${from}&to=${to}&format=${format}`
        : `/reports/reimbursements/approved-vs-paid?from=${from}&to=${to}&format=${format}`;
    const blob = await apiFetchBlob(base);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tab === 'category' ? `reimbursements-by-category.${format}` : `reimbursements-approved-vs-paid.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-[#1B2430]">Reimbursement Reports</h1>
          <div className="flex gap-2">
            <PrimaryButton variant={tab === 'category' ? 'primary' : 'secondary'} onClick={() => setTab('category')}>
              By Category
            </PrimaryButton>
            <PrimaryButton variant={tab === 'avp' ? 'primary' : 'secondary'} onClick={() => setTab('avp')}>
              Approved vs Paid
            </PrimaryButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          <div className="flex items-center gap-2">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
            <span className="text-sm text-[#5E6B7A]">to</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant="secondary" onClick={() => void download('csv')}>Export CSV</PrimaryButton>
            <PrimaryButton variant="secondary" onClick={() => void download('xlsx')}>Export XLSX</PrimaryButton>
          </div>
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : tab === 'category' ? (
          catRows.length === 0 ? (
            <EmptyState title="No expenses in range" description="Submitted, approved, or paid claims in this date range will appear here." />
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Original</th>
                    <th className="px-4 py-3">Approved</th>
                  </tr>
                </thead>
                <tbody>
                  {catRows.map((c) => (
                    <tr key={c.category} className="border-b border-[#E1E6EE] last:border-0">
                      <td className="px-4 py-3 font-medium">{c.category}</td>
                      <td className="px-4 py-3">{c.itemCount}</td>
                      <td className="px-4 py-3">{formatInrPaise(c.originalPaise)}</td>
                      <td className="px-4 py-3 font-semibold text-[#1F4EA3]">{formatInrPaise(c.approvedPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="space-y-4">
            {avpSummary ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                  <p className="text-xs text-[#5E6B7A]">Submitted</p>
                  <p className="mt-1 text-xl font-semibold">{formatInrPaise(avpSummary.totalOriginalPaise)}</p>
                </div>
                <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                  <p className="text-xs text-[#5E6B7A]">Approved</p>
                  <p className="mt-1 text-xl font-semibold text-[#2E7D32]">{formatInrPaise(avpSummary.totalApprovedPaise)}</p>
                </div>
                <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                  <p className="text-xs text-[#5E6B7A]">Paid (Manual / Payroll)</p>
                  <p className="mt-1 text-xl font-semibold text-[#16A394]">{formatInrPaise(avpSummary.paidAmountPaise)}</p>
                </div>
                <div className="rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                  <p className="text-xs text-[#5E6B7A]">Approved Unpaid</p>
                  <p className="mt-1 text-xl font-semibold text-[#B26A00]">{formatInrPaise(avpSummary.approvedUnpaidPaise)}</p>
                </div>
              </div>
            ) : null}
            <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                  <tr>
                    <th className="px-4 py-3">Claim</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3">Approved</th>
                    <th className="px-4 py-3">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {avpRows.map((r) => (
                    <tr key={r.claimNo} className="border-b border-[#E1E6EE] last:border-0">
                      <td className="px-4 py-3 font-medium">{r.claimNo}</td>
                      <td className="px-4 py-3">{r.employeeName} ({r.employeeCode})</td>
                      <td className="px-4 py-3"><StatusChip label={r.status} tone="info" /></td>
                      <td className="px-4 py-3">{r.paymentRoute}</td>
                      <td className="px-4 py-3">{formatInrPaise(r.approvedPaise)}</td>
                      <td className="px-4 py-3">{formatInrPaise(r.paidPaise)}</td>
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
