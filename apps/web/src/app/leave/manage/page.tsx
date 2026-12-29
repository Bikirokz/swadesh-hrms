'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ErrorRetry, LoadingSkeleton, PrimaryButton, StatusChip } from '../../../components/ui';
import { useAuth } from '../../../lib/auth-client';

interface LeaveTypeItem {
  id: string;
  code: string;
  name: string;
  annualQuota: number;
  accrualFrequency: 'ANNUAL' | 'MONTHLY';
  isPaid: boolean;
  isQuotaLimited: boolean;
  carryForwardMax: number;
}

export default function LeaveManagePage() {
  const { apiFetch } = useAuth();
  const [types, setTypes] = useState<LeaveTypeItem[]>([]);
  const [users, setUsers] = useState<{ id: string; employeeCode: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [quota, setQuota] = useState('12');
  const [freq, setFreq] = useState<'ANNUAL' | 'MONTHLY'>('ANNUAL');
  const [isPaid, setIsPaid] = useState(true);
  const [carryMax, setCarryMax] = useState('0');

  const [adjUser, setAdjUser] = useState('');
  const [adjType, setAdjType] = useState('');
  const [adjYear, setAdjYear] = useState(String(new Date().getFullYear()));
  const [adjDelta, setAdjDelta] = useState('1');
  const [adjReason, setAdjReason] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, uRes] = await Promise.all([
        apiFetch<{ items: LeaveTypeItem[] }>('/leave/types'),
        apiFetch<{ items: { id: string; employeeCode: string; name: string }[] }>('/users?page_size=100'),
      ]);
      setTypes(tRes.items);
      setUsers(uRes.items);
      if (!adjType && tRes.items.length > 0) setAdjType(tRes.items[0].id);
      if (!adjUser && uRes.items.length > 0) setAdjUser(uRes.items[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leave setup');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, adjType, adjUser]);

  useEffect(() => {
    void load();
  }, [load]);

  const createType = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    try {
      await apiFetch('/leave-types', {
        method: 'POST',
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          annual_quota: Number(quota),
          accrual_frequency: freq,
          is_paid: isPaid,
          is_quota_limited: Number(quota) > 0,
          carry_forward_max: Number(carryMax),
        }),
      });
      setCode('');
      setName('');
      setMsg('Leave type created.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create leave type');
    }
  };

  const adjustBalance = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    try {
      await apiFetch('/leave-balances/adjust', {
        method: 'POST',
        body: JSON.stringify({
          user_id: adjUser,
          leave_type_id: adjType,
          year: Number(adjYear),
          delta: Number(adjDelta),
          reason: adjReason.trim(),
        }),
      });
      setAdjReason('');
      setMsg('Balance adjusted and audit-logged.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Adjustment failed');
    }
  };

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Leave Setup</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {msg ? <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{msg}</div> : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={createType} className="space-y-3 rounded-[12px] border border-[#E1E6EE] bg-white p-5">
              <h2 className="text-base font-semibold text-[#1B2430]">Create Leave Type</h2>
              <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Code (e.g. CL)" className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Name (e.g. Casual Leave)" className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.5" value={quota} onChange={(e) => setQuota(e.target.value)} placeholder="Annual quota" className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
                <input type="number" step="0.5" value={carryMax} onChange={(e) => setCarryMax(e.target.value)} placeholder="Carry-forward max" className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              </div>
              <div className="flex items-center gap-4">
                <select value={freq} onChange={(e) => setFreq(e.target.value as 'ANNUAL' | 'MONTHLY')} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm">
                  <option value="ANNUAL">Annual</option>
                  <option value="MONTHLY">Monthly</option>
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} />
                  Paid
                </label>
              </div>
              <PrimaryButton type="submit">Add Leave Type</PrimaryButton>
            </form>

            <form onSubmit={adjustBalance} className="space-y-3 rounded-[12px] border border-[#E1E6EE] bg-white p-5">
              <h2 className="text-base font-semibold text-[#1B2430]">Adjust Balance</h2>
              <select value={adjUser} onChange={(e) => setAdjUser(e.target.value)} className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm">
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.employeeCode})</option>
                ))}
              </select>
              <select value={adjType} onChange={(e) => setAdjType(e.target.value)} className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm">
                {types.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={adjYear} onChange={(e) => setAdjYear(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
                <input type="number" step="0.5" value={adjDelta} onChange={(e) => setAdjDelta(e.target.value)} placeholder="Delta (+/-)" className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              </div>
              <input value={adjReason} onChange={(e) => setAdjReason(e.target.value)} required placeholder="Mandatory reason" className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
              <PrimaryButton type="submit">Apply Adjustment</PrimaryButton>
            </form>
          </div>
        )}

        <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Quota</th>
                <th className="px-4 py-3">Accrual</th>
                <th className="px-4 py-3">CF Max</th>
                <th className="px-4 py-3">Paid</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id} className="border-b border-[#E1E6EE] last:border-0">
                  <td className="px-4 py-3 font-medium">{t.code}</td>
                  <td className="px-4 py-3">{t.name}</td>
                  <td className="px-4 py-3">{t.annualQuota}</td>
                  <td className="px-4 py-3">{t.accrualFrequency}</td>
                  <td className="px-4 py-3">{t.carryForwardMax}</td>
                  <td className="px-4 py-3"><StatusChip label={t.isPaid ? 'Paid' : 'Unpaid'} tone={t.isPaid ? 'success' : 'neutral'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
