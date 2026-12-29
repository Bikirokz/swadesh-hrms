'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { EmptyState, ErrorRetry, LoadingSkeleton, PrimaryButton, StatusChip } from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';
import { formatIndianDate, formatInrPaise } from '../../../lib/format';

interface PayoutClaim {
  id: string;
  claimNo: string;
  employeeName: string;
  employeeCode: string;
  fromDate: string;
  toDate: string;
  totalApproved: number;
  status: string;
  payrollItemId: string | null;
}

export default function PayoutsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<PayoutClaim[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [paymentRef, setPaymentRef] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: PayoutClaim[] }>(
        '/reimbursements?scope=all&status=APPROVED&payment_route=unpaid',
      );
      setItems(res.items);
      setSelectedIds(new Set());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load approved claims');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const markPaidBulk = async () => {
    if (selectedIds.size === 0 || paymentRef.trim().length < 2) return;
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      const res = await apiFetch<{ count: number; totalPaid: number }>('/reimbursements/mark-paid-bulk', {
        method: 'POST',
        body: JSON.stringify({ claim_ids: Array.from(selectedIds), payment_ref: paymentRef.trim() }),
      });
      setPaymentRef('');
      setMsg(`Marked ${res.count} claim(s) paid (${formatInrPaise(res.totalPaid)}).`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk mark-paid failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Reimbursement Payouts</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {msg ? <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{msg}</div> : null}

        <div className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          <input
            type="text"
            placeholder="Payment reference / UTR (mandatory)"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
            className="min-w-[240px] flex-1 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <PrimaryButton
            disabled={busy || selectedIds.size === 0 || paymentRef.trim().length < 2}
            onClick={() => void markPaidBulk()}
          >
            Mark {selectedIds.size} Claim(s) Paid
          </PrimaryButton>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No unpaid approved claims" description="Approved claims not attached to payroll will appear here." />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Sel</th>
                  <th className="px-4 py-3">Claim No</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Range</th>
                  <th className="px-4 py-3">Approved</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} className="border-b border-[#E1E6EE] last:border-0">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggle(c.id)} />
                    </td>
                    <td className="px-4 py-3 font-medium">{c.claimNo}</td>
                    <td className="px-4 py-3">{c.employeeName} ({c.employeeCode})</td>
                    <td className="px-4 py-3">{formatIndianDate(c.fromDate)} – {formatIndianDate(c.toDate)}</td>
                    <td className="px-4 py-3 font-semibold text-[#16A394]">{formatInrPaise(c.totalApproved)}</td>
                    <td className="px-4 py-3"><StatusChip label={c.status} tone="success" /></td>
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
