'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  AgeingChip,
  ApprovalTimeline,
  ConfirmDialog,
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
  type TimelineStep,
} from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDate } from '../../lib/format';

interface ContextDay {
  date: string;
  isBaselineOff: boolean;
  isHoliday: boolean;
  holidayName: string | null;
  isLeave: boolean;
  noticeOk: boolean;
  inEmployment: boolean;
  eligible: boolean;
}

interface WeekoffContext {
  baselineDay: string;
  minNoticeDays: number;
  weeklyOffsPerWeek: number;
  today: string;
  earliestEligibleDate: string;
  weekStartDate: string;
  weekEndDate: string;
  replacesDate: string;
  existingActiveRequest: {
    id: string;
    weekoffDate: string;
    replacesDate: string;
    status: string;
  } | null;
  days: ContextDay[];
}

interface WeekoffItem {
  id: string;
  userId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string | null;
  baselineDay: string;
  weekStartDate: string;
  weekoffDate: string;
  replacesDate: string;
  reason: string;
  status: string;
  approvalId: string | null;
  pendingLabel: string | null;
  ageing?: { ageingBand: 'NORMAL' | 'AGEING' | 'OVERDUE'; pendingAgeHours: number } | null;
}

export default function WeekoffPage() {
  const { user, apiFetch } = useAuth();
  const isHrAdmin = user?.role === 'HR' || user?.role === 'ADMIN';

  const [tab, setTab] = useState<'mine' | 'all'>('mine');
  const [weekStart, setWeekStart] = useState('');
  const [ctx, setCtx] = useState<WeekoffContext | null>(null);
  const [items, setItems] = useState<WeekoffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [cancelId, setCancelId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<WeekoffItem | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [historySteps, setHistorySteps] = useState<TimelineStep[] | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const ctxQuery = weekStart ? `?week_start=${weekStart}` : '';
      const [ctxRes, listRes] = await Promise.all([
        apiFetch<WeekoffContext>(`/weekoff/context${ctxQuery}`),
        apiFetch<{ items: WeekoffItem[] }>(
          tab === 'all' && isHrAdmin ? '/weekoff/requests?scope=all' : '/weekoff/requests',
        ),
      ]);
      setCtx(ctxRes);
      if (!weekStart) setWeekStart(ctxRes.weekStartDate);
      setItems(listRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load week-off data');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, weekStart, tab, isHrAdmin]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      setError('Select an eligible replacement date in the week.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await apiFetch('/weekoff/requests', {
        method: 'POST',
        body: JSON.stringify({ weekoff_date: selectedDate, reason: reason.trim() }),
      });
      setSelectedDate('');
      setReason('');
      setSuccess('Week-off swap request submitted for HR approval.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const onCancelConfirm = async () => {
    if (!cancelId) return;
    setSubmitting(true);
    try {
      await apiFetch(`/weekoff/requests/${cancelId}/cancel`, { method: 'POST' });
      setCancelId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel request');
    } finally {
      setSubmitting(false);
    }
  };

  const onRevokeConfirm = async () => {
    if (!revokeTarget || revokeReason.trim().length < 3) return;
    setSubmitting(true);
    try {
      await apiFetch(`/weekoff/requests/${revokeTarget.id}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ reason: revokeReason.trim() }),
      });
      setRevokeTarget(null);
      setRevokeReason('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke swap');
    } finally {
      setSubmitting(false);
    }
  };

  const openHistory = async (approvalId: string) => {
    try {
      const d = await apiFetch<{ steps: TimelineStep[] }>(`/approvals/${approvalId}`);
      setHistorySteps(d.steps);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load approval timeline');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Week-off Swaps</h1>
            <p className="text-sm text-[#5E6B7A]">
              Swap your baseline weekly off day within the same Mon–Sun week (single-step HR approval).
            </p>
          </div>
          {isHrAdmin ? (
            <div className="flex gap-2">
              <PrimaryButton variant={tab === 'mine' ? 'primary' : 'secondary'} onClick={() => setTab('mine')}>
                My Swaps
              </PrimaryButton>
              <PrimaryButton variant={tab === 'all' ? 'primary' : 'secondary'} onClick={() => setTab('all')}>
                All Swaps
              </PrimaryButton>
            </div>
          ) : null}
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {success ? (
          <div className="rounded-[12px] border border-[#C8E6C9] bg-[#E8F5E9] p-3 text-sm text-[#2E7D32]">{success}</div>
        ) : null}

        {loading && !ctx ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            {tab === 'mine' && ctx ? (
              <form onSubmit={onSubmit} className="space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip label={`Baseline: ${ctx.baselineDay}`} tone="purple" />
                    <StatusChip label={`Notice: ${ctx.minNoticeDays} day(s)`} tone="neutral" />
                    <span className="text-sm text-[#5E6B7A]">
                      Week: {formatIndianDate(ctx.weekStartDate)} – {formatIndianDate(ctx.weekEndDate)}
                    </span>
                  </div>
                  <input
                    type="date"
                    value={weekStart}
                    onChange={(e) => {
                      setWeekStart(e.target.value);
                      setSelectedDate('');
                    }}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                </div>

                {ctx.existingActiveRequest ? (
                  <div className="rounded-[8px] border border-[#DDD0F2] bg-[#F2ECFA] p-3 text-sm text-[#6A4FB3]">
                    Active request exists for this week: {formatIndianDate(ctx.existingActiveRequest.replacesDate)} →{' '}
                    {formatIndianDate(ctx.existingActiveRequest.weekoffDate)} ({ctx.existingActiveRequest.status}).
                  </div>
                ) : null}

                <div className="grid gap-2 sm:grid-cols-7">
                  {ctx.days.map((d) => {
                    const selected = selectedDate === d.date;
                    const badge = d.isBaselineOff
                      ? 'Baseline Off'
                      : d.isHoliday
                        ? d.holidayName ?? 'Holiday'
                        : d.isLeave
                          ? 'Leave'
                          : !d.inEmployment
                            ? 'Outside Period'
                            : !d.noticeOk
                              ? 'Too Soon'
                              : 'Eligible';
                    return (
                      <button
                        key={d.date}
                        type="button"
                        disabled={!d.eligible}
                        onClick={() => setSelectedDate(d.date)}
                        className={`rounded-[8px] border p-2.5 text-left text-xs transition-colors ${
                          selected
                            ? 'border-[#6A4FB3] bg-[#F2ECFA] text-[#6A4FB3]'
                            : d.eligible
                              ? 'border-[#E1E6EE] bg-white hover:border-[#6A4FB3]'
                              : 'cursor-not-allowed border-[#E1E6EE] bg-[#F6F8FB] text-[#5E6B7A] opacity-70'
                        }`}
                      >
                        <p className="font-semibold">{formatIndianDate(d.date).slice(0, 6)}</p>
                        <p className="mt-1 truncate">{badge}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    required
                    minLength={3}
                    placeholder="Reason for swapping your weekly off"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="flex-1 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                  <PrimaryButton type="submit" disabled={submitting || !selectedDate}>
                    {submitting ? 'Submitting...' : 'Request Swap'}
                  </PrimaryButton>
                </div>
              </form>
            ) : null}

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-[#1B2430]">
                {tab === 'all' ? 'All Week-off Swaps' : 'My Swap Requests'}
              </h2>
              {items.length === 0 ? (
                <EmptyState
                  title="No week-off swaps"
                  description="Submitted week-off swap requests will appear here."
                />
              ) : (
                items.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {tab === 'all' ? (
                          <span className="font-semibold text-[#1B2430]">
                            {r.employeeName} ({r.employeeCode})
                          </span>
                        ) : null}
                        <StatusChip
                          label={`${formatIndianDate(r.replacesDate)} → ${formatIndianDate(r.weekoffDate)}`}
                          tone="purple"
                        />
                        <StatusChip
                          label={r.status}
                          tone={
                            r.status === 'APPROVED'
                              ? 'success'
                              : r.status === 'REJECTED' || r.status === 'REVOKED'
                                ? 'danger'
                                : r.status === 'CANCELLED'
                                  ? 'neutral'
                                  : 'warning'
                          }
                        />
                        {r.status === 'PENDING_HR' && r.ageing ? (
                          <AgeingChip band={r.ageing.ageingBand} hours={r.ageing.pendingAgeHours} />
                        ) : null}
                      </div>
                      <p className="text-xs text-[#5E6B7A]">
                        {r.reason}
                        {r.pendingLabel ? ` · ${r.pendingLabel}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {r.approvalId ? (
                        <PrimaryButton variant="secondary" onClick={() => void openHistory(r.approvalId!)}>
                          Timeline
                        </PrimaryButton>
                      ) : null}
                      {tab === 'mine' && r.status === 'PENDING_HR' ? (
                        <PrimaryButton variant="secondary" onClick={() => setCancelId(r.id)}>
                          Cancel
                        </PrimaryButton>
                      ) : null}
                      {tab === 'all' && isHrAdmin && r.status === 'APPROVED' ? (
                        <PrimaryButton variant="danger" onClick={() => { setRevokeTarget(r); setRevokeReason(''); }}>
                          Revoke
                        </PrimaryButton>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <ConfirmDialog
          open={Boolean(cancelId)}
          title="Cancel Week-off Swap"
          description="Cancel this pending week-off swap request? Your baseline weekly off day will remain unchanged."
          confirmLabel="Cancel Request"
          danger
          loading={submitting}
          onConfirm={() => void onCancelConfirm()}
          onCancel={() => setCancelId(null)}
        />

        {revokeTarget ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <h3 className="text-lg font-semibold text-[#1B2430]">Revoke Approved Swap</h3>
              <p className="mt-1 text-sm text-[#5E6B7A]">
                Restore {formatIndianDate(revokeTarget.replacesDate)} as {revokeTarget.employeeName}&apos;s weekly off.
              </p>
              <textarea
                rows={3}
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="Reason for revocation (mandatory)..."
                className="mt-4 w-full rounded-[8px] border border-[#E1E6EE] p-2.5 text-sm"
              />
              <div className="mt-4 flex justify-end gap-2">
                <PrimaryButton variant="secondary" onClick={() => setRevokeTarget(null)}>
                  Close
                </PrimaryButton>
                <PrimaryButton
                  variant="danger"
                  disabled={submitting || revokeReason.trim().length < 3}
                  onClick={() => void onRevokeConfirm()}
                >
                  {submitting ? 'Revoking...' : 'Confirm Revoke'}
                </PrimaryButton>
              </div>
            </div>
          </div>
        ) : null}

        {historySteps ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#1B2430]">Approval Timeline</h3>
                <PrimaryButton variant="secondary" onClick={() => setHistorySteps(null)}>
                  Close
                </PrimaryButton>
              </div>
              <ApprovalTimeline steps={historySteps} />
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
