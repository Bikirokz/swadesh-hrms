'use client';

import { useCallback, useEffect, useState } from 'react';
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

interface PayslipRow {
  id: string;
  payslipNo: string;
  periodLabel: string;
  paidDays: string;
  lopDays: string;
  grossPaise: number;
  totalDeductionsPaise: number;
  reimbursementsAddedPaise: number;
  netPayPaise: number;
  paymentStatus: 'UNPAID' | 'PAID';
  publishedAt: string;
}

export default function PayslipsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<PayslipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: PayslipRow[] }>('/payslips');
      setItems(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load payslips');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  async function download(id: string, disposition: 'inline' | 'attachment') {
    try {
      const { url } = await apiFetch<{ url: string }>(
        `/payslips/${id}/download?disposition=${disposition}`,
      );
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to download payslip');
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B2430]">My Payslips</h1>
          <p className="text-sm text-[#5E6B7A]">
            Download your published monthly payslips securely using short-lived links.
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : error ? (
          <ErrorRetry message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No payslips published yet"
            description="Your published payslips will appear here once HR completes payroll."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#E1E6EE] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-semibold text-[#1B2430]">{p.periodLabel}</p>
                    <p className="text-xs text-[#5E6B7A]">{p.payslipNo}</p>
                  </div>
                  <StatusChip
                    label={p.paymentStatus}
                    tone={p.paymentStatus === 'PAID' ? 'success' : 'info'}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#5E6B7A]">
                  <div>Paid / LOP: <strong className="text-[#1B2430]">{p.paidDays} / {p.lopDays}</strong></div>
                  <div>Published: <strong className="text-[#1B2430]">{formatIndianDate(p.publishedAt)}</strong></div>
                  <div>Gross: <strong className="text-[#1B2430] tabular-nums">{formatInrPaise(p.grossPaise)}</strong></div>
                  <div>Net Pay: <strong className="text-[#1F4EA3] tabular-nums">{formatInrPaise(p.netPayPaise)}</strong></div>
                </div>
                <div className="flex gap-2">
                  <PrimaryButton variant="secondary" onClick={() => void download(p.id, 'inline')}>
                    View PDF
                  </PrimaryButton>
                  <PrimaryButton onClick={() => void download(p.id, 'attachment')}>
                    Download PDF
                  </PrimaryButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
