'use client';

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

interface EmployeeOption {
  id: string;
  employeeCode: string;
  name: string;
  departmentName?: string | null;
}

interface SalaryStructureRow {
  id: string;
  userId: string;
  employeeCode: string | null;
  employeeName: string | null;
  departmentName: string | null;
  effectiveFrom: string;
  basicPaise: number;
  hraPaise: number;
  otherAllowances: Array<{ name: string; amountPaise: number }>;
  totalMonthlyPaise: number;
  pfApplicable: boolean;
  esiApplicable: boolean;
  ptApplicable: boolean;
  pfMonthlyPaise: number;
  esiMonthlyPaise: number;
  ptMonthlyPaise: number;
  tdsMonthlyPaise: number;
}

function rupeesToPaise(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error('Enter a valid non-negative rupee amount (max 2 decimals)');
  }
  const [whole, frac = ''] = trimmed.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
}

export default function SalaryStructuresPage() {
  const { apiFetch } = useAuth();
  const [rows, setRows] = useState<SalaryStructureRow[]>([]);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [filterUserId, setFilterUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [userId, setUserId] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [basic, setBasic] = useState('');
  const [hra, setHra] = useState('');
  const [specialName, setSpecialName] = useState('Special Allowance');
  const [specialAmt, setSpecialAmt] = useState('');
  const [pfApplicable, setPfApplicable] = useState(true);
  const [esiApplicable, setEsiApplicable] = useState(false);
  const [ptApplicable, setPtApplicable] = useState(true);
  const [pfMonthly, setPfMonthly] = useState('1800');
  const [esiMonthly, setEsiMonthly] = useState('0');
  const [ptMonthly, setPtMonthly] = useState('200');
  const [tdsMonthly, setTdsMonthly] = useState('0');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = filterUserId ? `?user_id=${filterUserId}` : '';
      const [ssRes, empRes] = await Promise.all([
        apiFetch<{ items: SalaryStructureRow[] }>(`/salary-structures${qs}`),
        apiFetch<{ items: EmployeeOption[] }>('/users?limit=100'),
      ]);
      setRows(ssRes.items);
      setEmployees(empRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load salary structures');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, filterUserId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!userId) {
      setFormError('Select an employee.');
      return;
    }
    setSaving(true);
    try {
      const otherAllowances =
        specialAmt.trim() && rupeesToPaise(specialAmt) > 0
          ? [{ name: specialName.trim() || 'Special Allowance', amount_paise: rupeesToPaise(specialAmt) }]
          : [];
      await apiFetch('/salary-structures', {
        method: 'POST',
        body: JSON.stringify({
          user_id: userId,
          effective_from: effectiveFrom,
          basic: rupeesToPaise(basic),
          hra: rupeesToPaise(hra),
          other_allowances: otherAllowances,
          pf_applicable: pfApplicable,
          esi_applicable: esiApplicable,
          pt_applicable: ptApplicable,
          pf_monthly: rupeesToPaise(pfMonthly),
          esi_monthly: rupeesToPaise(esiMonthly),
          pt_monthly: rupeesToPaise(ptMonthly),
          tds_monthly: rupeesToPaise(tdsMonthly),
        }),
      });
      setShowModal(false);
      setBasic('');
      setHra('');
      setSpecialAmt('');
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save salary structure');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell allowedRoles={['HR']}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Salary Structures</h1>
            <p className="text-sm text-[#5E6B7A]">
              Versioned by effective date. Rows are immutable; add a new effective version for revisions. Statutory deductions are HR-entered.
            </p>
          </div>
          <PrimaryButton onClick={() => setShowModal(true)}>
            Add Salary Version
          </PrimaryButton>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
          <label className="text-sm font-medium text-[#5E6B7A]">Employee:</label>
          <select
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            className="min-w-[240px] rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm text-[#1B2430]"
          >
            <option value="">All employees</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.employeeCode} — {emp.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No salary structures found"
            description="Create an effective-dated salary structure before running payroll."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-sm">
              <thead className="bg-[#F6F8FB] text-left text-xs font-semibold uppercase tracking-wide text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Effective From</th>
                  <th className="px-4 py-3 text-right">Basic</th>
                  <th className="px-4 py-3 text-right">HRA</th>
                  <th className="px-4 py-3 text-right">Total Monthly</th>
                  <th className="px-4 py-3 text-right">Statutory (PF/ESI/PT/TDS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F6F8FB]/60">
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1B2430]">{r.employeeName ?? '—'}</div>
                      <div className="text-xs text-[#5E6B7A]">
                        {r.employeeCode} {r.departmentName ? `· ${r.departmentName}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip label={formatIndianDate(r.effectiveFrom)} tone="info" />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(r.basicPaise)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatInrPaise(r.hraPaise)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {formatInrPaise(r.totalMonthlyPaise)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-[#5E6B7A] tabular-nums">
                      PF {formatInrPaise(r.pfMonthlyPaise)} · ESI {formatInrPaise(r.esiMonthlyPaise)} · PT{' '}
                      {formatInrPaise(r.ptMonthlyPaise)} · TDS {formatInrPaise(r.tdsMonthlyPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <form
              onSubmit={handleCreate}
              className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-[12px] border border-[#E1E6EE] bg-white p-6 shadow-xl"
            >
              <h2 className="text-lg font-semibold text-[#1B2430]">Add Salary Structure Version</h2>
              {formError ? (
                <p className="rounded-[8px] bg-[#FFEBEE] px-3 py-2 text-sm text-[#C62828]">{formError}</p>
              ) : null}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Employee *</label>
                  <select
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  >
                    <option value="">Select employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.employeeCode} — {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Effective From *</label>
                  <input
                    required
                    type="date"
                    value={effectiveFrom}
                    onChange={(e) => setEffectiveFrom(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Basic (₹ / month) *</label>
                  <input
                    required
                    type="text"
                    placeholder="30000.00"
                    value={basic}
                    onChange={(e) => setBasic(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">HRA (₹ / month) *</label>
                  <input
                    required
                    type="text"
                    placeholder="15000.00"
                    value={hra}
                    onChange={(e) => setHra(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Other Allowance Label</label>
                  <input
                    type="text"
                    value={specialName}
                    onChange={(e) => setSpecialName(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">Other Allowance (₹ / month)</label>
                  <input
                    type="text"
                    placeholder="5000.00"
                    value={specialAmt}
                    onChange={(e) => setSpecialAmt(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">PF Monthly (₹)</label>
                  <input
                    type="text"
                    value={pfMonthly}
                    onChange={(e) => setPfMonthly(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">ESI Monthly (₹)</label>
                  <input
                    type="text"
                    value={esiMonthly}
                    onChange={(e) => setEsiMonthly(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">PT Monthly (₹)</label>
                  <input
                    type="text"
                    value={ptMonthly}
                    onChange={(e) => setPtMonthly(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E6B7A]">TDS Monthly (₹)</label>
                  <input
                    type="text"
                    value={tdsMonthly}
                    onChange={(e) => setTdsMonthly(e.target.value)}
                    className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-4 sm:col-span-2">
                  <label className="flex items-center gap-2 text-xs text-[#1B2430]">
                    <input type="checkbox" checked={pfApplicable} onChange={(e) => setPfApplicable(e.target.checked)} />
                    PF applicable
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[#1B2430]">
                    <input type="checkbox" checked={esiApplicable} onChange={(e) => setEsiApplicable(e.target.checked)} />
                    ESI applicable
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[#1B2430]">
                    <input type="checkbox" checked={ptApplicable} onChange={(e) => setPtApplicable(e.target.checked)} />
                    PT applicable
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <PrimaryButton type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </PrimaryButton>
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Version'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
