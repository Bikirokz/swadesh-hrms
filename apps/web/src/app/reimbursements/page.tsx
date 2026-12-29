'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  AgeingChip,
  ApprovalTimeline,
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
  type TimelineStep,
} from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDate, formatInrPaise } from '../../lib/format';

const CATEGORIES = ['Travel', 'Food', 'Accommodation', 'Fuel', 'Other'] as const;

interface ClaimSummary {
  id: string;
  claimNo: string;
  fromDate: string;
  toDate: string;
  itemCount: number;
  totalOriginal: number;
  totalApproved: number;
  paidAmount: number;
  status: string;
  paymentRoute: string;
  hasDuplicateBill: boolean;
  approvalId: string | null;
  pendingLabel: string | null;
  ageing?: { ageingBand: 'NORMAL' | 'AGEING' | 'OVERDUE'; pendingAgeHours: number } | null;
}

interface ClaimItem {
  id: string;
  expenseDate: string;
  category: string;
  description: string;
  originalAmount: number;
  approvedAmount: number | null;
  approvalRemark: string | null;
  billFilename: string | null;
  duplicateBillFlag: boolean;
}

interface ClaimDetail {
  id: string;
  claimNo: string;
  fromDate: string;
  toDate: string;
  totalOriginal: number;
  totalApproved: number;
  paidAmount: number;
  status: string;
  paymentRoute: string;
  paymentRef: string | null;
  approvalId: string | null;
  hasDuplicateBill: boolean;
  items: ClaimItem[];
}

export default function ReimbursementsPage() {
  const { apiFetch } = useAuth();
  const [claims, setClaims] = useState<ClaimSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selected, setSelected] = useState<ClaimDetail | null>(null);
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);

  // Add item form
  const [expenseDate, setExpenseDate] = useState('');
  const [category, setCategory] = useState<string>('Travel');
  const [description, setDescription] = useState('');
  const [amountRupees, setAmountRupees] = useState('');
  const [billFile, setBillFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: ClaimSummary[] }>('/reimbursements');
      setClaims(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load claims');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const openClaim = async (id: string) => {
    setError(null);
    try {
      const d = await apiFetch<ClaimDetail>(`/reimbursements/${id}`);
      setSelected(d);
      setExpenseDate(d.fromDate);
      if (d.approvalId) {
        const appr = await apiFetch<{ steps: TimelineStep[] }>(`/approvals/${d.approvalId}`).catch(() => null);
        setTimeline(appr?.steps ?? []);
      } else {
        setTimeline([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load claim detail');
    }
  };

  const onCreateDraft = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const d = await apiFetch<{ id: string; claimNo: string }>('/reimbursements', {
        method: 'POST',
        body: JSON.stringify({ from_date: fromDate, to_date: toDate }),
      });
      setSuccess(`Created draft ${d.claimNo}. Add items with bills below.`);
      await loadList();
      await openClaim(d.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create draft');
    } finally {
      setBusy(false);
    }
  };

  const onAddItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !billFile) {
      setError('Attach a JPG, PNG, or PDF bill file.');
      return;
    }
    const parsedRupees = Number(amountRupees);
    const paise = Math.round(parsedRupees * 100);
    if (!Number.isSafeInteger(paise) || paise <= 0) {
      setError('Enter a valid positive amount.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', billFile);
      fd.append('purpose', 'REIMBURSEMENT_BILL');
      const uploaded = await apiFetch<{ id: string }>('/files', { method: 'POST', body: fd });
      await apiFetch(`/reimbursements/${selected.id}/items`, {
        method: 'POST',
        body: JSON.stringify({
          expense_date: expenseDate,
          category,
          description: description.trim(),
          original_amount: paise,
          bill_file_id: uploaded.id,
        }),
      });
      setDescription('');
      setAmountRupees('');
      setBillFile(null);
      await openClaim(selected.id);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item');
    } finally {
      setBusy(false);
    }
  };

  const onSubmitClaim = async () => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/reimbursements/${selected.id}/submit`, { method: 'POST' });
      setSuccess(`Claim ${selected.claimNo} submitted for approval.`);
      await openClaim(selected.id);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit claim');
    } finally {
      setBusy(false);
    }
  };

  const onCancelClaim = async (id: string) => {
    setBusy(true);
    try {
      await apiFetch(`/reimbursements/${id}/cancel`, { method: 'POST' });
      await loadList();
      if (selected?.id === id) await openClaim(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel claim');
    } finally {
      setBusy(false);
    }
  };

  const viewBill = async (itemId: string) => {
    if (!selected) return;
    try {
      const res = await apiFetch<{ url: string }>(`/reimbursements/${selected.id}/items/${itemId}/bill-url?disposition=inline`);
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open bill');
    }
  };

  const statusTone = (st: string) =>
    st === 'PAID'
      ? 'info'
      : st === 'APPROVED'
        ? 'success'
        : st === 'REJECTED'
          ? 'danger'
          : st === 'CANCELLED' || st === 'DRAFT'
            ? 'neutral'
            : 'warning';

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B2430]">Reimbursements</h1>
          <p className="text-sm text-[#5E6B7A]">Create draft expense claims with bills, submit for Manager → Admin approval, and track payouts.</p>
        </div>

        {error ? <ErrorRetry message={error} onRetry={loadList} /> : null}
        {success ? <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{success}</div> : null}

        <form onSubmit={onCreateDraft} className="grid gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-5 sm:grid-cols-3">
          <input type="date" required value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          <input type="date" required value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          <PrimaryButton type="submit" disabled={busy}>Create Draft Claim</PrimaryButton>
        </form>

        {selected ? (
          <div className="space-y-4 rounded-[12px] border border-[#1F4EA3]/30 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[#1B2430]">{selected.claimNo}</h2>
                <StatusChip label={selected.status} tone={statusTone(selected.status)} />
                {selected.hasDuplicateBill ? <StatusChip label="Duplicate Bill" tone="warning" /> : null}
              </div>
              <div className="flex gap-2">
                {selected.status === 'DRAFT' ? (
                  <PrimaryButton disabled={busy || selected.items.length === 0} onClick={() => void onSubmitClaim()}>
                    Submit Claim
                  </PrimaryButton>
                ) : null}
                <PrimaryButton variant="secondary" onClick={() => setSelected(null)}>Close</PrimaryButton>
              </div>
            </div>
            <p className="text-sm text-[#5E6B7A]">
              {formatIndianDate(selected.fromDate)} – {formatIndianDate(selected.toDate)} · Original: {formatInrPaise(selected.totalOriginal)} · Approved: {formatInrPaise(selected.totalApproved)}
              {selected.paymentRef ? ` · Ref: ${selected.paymentRef}` : ''}
            </p>

            {selected.status === 'DRAFT' ? (
              <form onSubmit={onAddItem} className="grid gap-3 rounded-[8px] border border-[#E1E6EE] bg-[#F6F8FB] p-4 sm:grid-cols-2 lg:grid-cols-5">
                <input type="date" required value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm" />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" required placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm" />
                <input type="number" step="0.01" min="0.01" required placeholder="Amount (₹)" value={amountRupees} onChange={(e) => setAmountRupees(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm" />
                <input type="file" required accept="image/jpeg,image/png,application/pdf" onChange={(e) => setBillFile(e.target.files?.[0] ?? null)} className="text-xs" />
                <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                  <PrimaryButton type="submit" disabled={busy}>Add Item</PrimaryButton>
                </div>
              </form>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E1E6EE] text-xs uppercase text-[#5E6B7A]">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Description</th>
                    <th className="py-2 pr-3">Original</th>
                    <th className="py-2 pr-3">Approved</th>
                    <th className="py-2">Bill</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.items.map((it) => (
                    <tr key={it.id} className="border-b border-[#E1E6EE] last:border-0">
                      <td className="py-2 pr-3">{formatIndianDate(it.expenseDate)}</td>
                      <td className="py-2 pr-3">{it.category}</td>
                      <td className="py-2 pr-3">
                        {it.description}
                        {it.duplicateBillFlag ? <span className="ml-2 text-xs text-[#B26A00]">(Duplicate bill)</span> : null}
                        {it.approvalRemark ? <p className="text-xs text-[#5E6B7A]">Remark: {it.approvalRemark}</p> : null}
                      </td>
                      <td className="py-2 pr-3">{formatInrPaise(it.originalAmount)}</td>
                      <td className="py-2 pr-3">{it.approvedAmount !== null ? formatInrPaise(it.approvedAmount) : '—'}</td>
                      <td className="py-2">
                        <button type="button" onClick={() => void viewBill(it.id)} className="text-xs font-medium text-[#1F4EA3] underline">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {timeline.length > 0 ? (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#1B2430]">Approval Timeline</h3>
                <ApprovalTimeline steps={timeline} />
              </div>
            ) : null}
          </div>
        ) : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : claims.length === 0 ? (
          <EmptyState title="No reimbursement claims" description="Create a draft claim above to get started." />
        ) : (
          <div className="space-y-3">
            {claims.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#1B2430]">{c.claimNo}</span>
                    <StatusChip label={c.status} tone={statusTone(c.status)} />
                    {c.hasDuplicateBill ? <StatusChip label="Duplicate Bill" tone="warning" /> : null}
                    {c.ageing && (c.status === 'SUBMITTED' || c.status === 'MANAGER_APPROVED') ? (
                      <AgeingChip band={c.ageing.ageingBand} hours={c.ageing.pendingAgeHours} />
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[#5E6B7A]">
                    {formatIndianDate(c.fromDate)} – {formatIndianDate(c.toDate)} · {formatInrPaise(c.totalOriginal)} · {c.itemCount} item(s)
                    {c.pendingLabel ? ` · ${c.pendingLabel}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <PrimaryButton variant="secondary" onClick={() => void openClaim(c.id)}>Details</PrimaryButton>
                  {['DRAFT', 'SUBMITTED', 'MANAGER_APPROVED'].includes(c.status) ? (
                    <PrimaryButton variant="secondary" onClick={() => void onCancelClaim(c.id)}>Cancel</PrimaryButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
