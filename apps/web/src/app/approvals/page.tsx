'use client';

import { useCallback, useEffect, useState } from 'react';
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

interface ApprovalItem {
  id: string;
  entityType: string;
  entityId: string;
  requester: { id: string; employeeCode: string; name: string; department?: { name: string } | null };
  status: string;
  pendingAgeHours: number;
  totalAgeHours: number;
  ageingBand: 'NORMAL' | 'AGEING' | 'OVERDUE';
  currentApprover: { kind: string; label: string; reason?: string };
  summary: Record<string, unknown>;
}

interface ApprovalDetail extends ApprovalItem {
  steps: TimelineStep[];
  events: { id: string; action: string; actor?: { name: string } | null; after: Record<string, unknown> | null; createdAt: string }[];
}

export default function ApprovalsPage() {
  const { user, apiFetch } = useAuth();
  const isHrAdmin = user?.role === 'HR' || user?.role === 'ADMIN';
  const isAdmin = user?.role === 'ADMIN';

  const [tab, setTab] = useState<'queue' | 'overview' | 'unassigned'>('queue');
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bandFilter, setBandFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [detail, setDetail] = useState<ApprovalDetail | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<{ item: ApprovalItem; action: 'approve' | 'reject' } | null>(null);
  const [comment, setComment] = useState('');
  const [reassignTarget, setReassignTarget] = useState<ApprovalItem | null>(null);
  const [reassignUserId, setReassignUserId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [usersList, setUsersList] = useState<{ id: string; name: string; employeeCode: string; role: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let path = '/approvals/pending';
      if (tab === 'overview') {
        const qs = new URLSearchParams();
        if (bandFilter) qs.set('ageing_band', bandFilter);
        if (typeFilter) qs.set('entity_type', typeFilter);
        path = `/approvals/overview${qs.toString() ? `?${qs}` : ''}`;
      } else if (tab === 'unassigned') {
        path = '/approvals/unassigned';
      }
      const res = await apiFetch<{ items: ApprovalItem[] }>(path);
      setItems(res.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load approvals');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, tab, bandFilter, typeFilter]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  useEffect(() => {
    if (isAdmin && tab === 'unassigned' && usersList.length === 0) {
      void apiFetch<{ items: { id: string; name: string; employeeCode: string; role: string }[] }>('/users?page_size=100')
        .then((r) => setUsersList(r.items))
        .catch(() => undefined);
    }
  }, [isAdmin, tab, apiFetch, usersList.length]);

  const openDetail = async (id: string) => {
    try {
      const d = await apiFetch<ApprovalDetail>(`/approvals/${id}`);
      setDetail(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load approval history');
    }
  };

  const submitDecision = async () => {
    if (!decisionTarget) return;
    if (decisionTarget.action === 'reject' && !comment.trim()) {
      setError('Comment is mandatory when rejecting a request.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/approvals/${decisionTarget.item.id}/${decisionTarget.action}`, {
        method: 'POST',
        body: JSON.stringify({ comment: comment.trim() || undefined }),
      });
      setDecisionTarget(null);
      setComment('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Decision failed');
    } finally {
      setSubmitting(false);
    }
  };

  const submitReassign = async () => {
    if (!reassignTarget || !reassignUserId || reassignReason.trim().length < 3) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/approvals/${reassignTarget.id}/reassign`, {
        method: 'POST',
        body: JSON.stringify({ assignee_id: reassignUserId, reason: reassignReason.trim() }),
      });
      setReassignTarget(null);
      setReassignUserId('');
      setReassignReason('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Reassignment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const renderSummary = (item: ApprovalItem) => {
    if (item.entityType === 'LEAVE') {
      return `${String(item.summary.leaveTypeCode ?? 'LEAVE')} · ${formatIndianDate(String(item.summary.fromDate ?? ''))} – ${formatIndianDate(String(item.summary.toDate ?? ''))} (${String(item.summary.days ?? 0)}d)`;
    }
    if (item.entityType === 'ATTENDANCE_CORRECTION') {
      return `Correction for ${formatIndianDate(String(item.summary.date ?? ''))}`;
    }
    if (item.entityType === 'WEEKOFF') {
      return `Swap ${formatIndianDate(String(item.summary.replacesDate ?? ''))} → ${formatIndianDate(String(item.summary.weekoffDate ?? ''))}`;
    }
    if (item.entityType === 'REIMBURSEMENT') {
      const dup = item.summary.hasDuplicateBill ? ' · Duplicate bill flag' : '';
      return `${String(item.summary.claimNo ?? 'Claim')} · ${formatInrPaise(Number(item.summary.totalApproved ?? item.summary.totalOriginal ?? 0))}${dup}`;
    }
    return item.entityType.replace(/_/g, ' ');
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Approvals</h1>
            <p className="text-sm text-[#5E6B7A]">Review actionable requests, monitor ageing, and inspect audit history.</p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton variant={tab === 'queue' ? 'primary' : 'secondary'} onClick={() => setTab('queue')}>
              My Queue
            </PrimaryButton>
            {isHrAdmin ? (
              <PrimaryButton variant={tab === 'overview' ? 'primary' : 'secondary'} onClick={() => setTab('overview')}>
                Overview
              </PrimaryButton>
            ) : null}
            {isAdmin ? (
              <PrimaryButton variant={tab === 'unassigned' ? 'primary' : 'secondary'} onClick={() => setTab('unassigned')}>
                Unassigned
              </PrimaryButton>
            ) : null}
          </div>
        </div>

        {tab === 'overview' ? (
          <div className="flex flex-wrap gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            >
              <option value="">All Types</option>
              <option value="LEAVE">Leave</option>
              <option value="ATTENDANCE_CORRECTION">Attendance Correction</option>
              <option value="WEEKOFF">Week-off</option>
              <option value="REIMBURSEMENT">Reimbursement</option>
            </select>
            <select
              value={bandFilter}
              onChange={(e) => setBandFilter(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            >
              <option value="">All Ageing Bands</option>
              <option value="NORMAL">NORMAL</option>
              <option value="AGEING">AGEING (≥48h)</option>
              <option value="OVERDUE">OVERDUE (≥120h)</option>
            </select>
          </div>
        ) : null}

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No approvals found"
            description="There are no pending items in this view right now."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#E1E6EE] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#1B2430]">
                      {item.requester.name} ({item.requester.employeeCode})
                    </span>
                    <StatusChip label={item.entityType.replace(/_/g, ' ')} tone="info" />
                    <AgeingChip band={item.ageingBand} hours={item.pendingAgeHours} />
                  </div>
                  <p className="text-sm text-[#1B2430]">{renderSummary(item)}</p>
                  <p className="text-xs text-[#5E6B7A]">
                    {item.currentApprover.label}
                    {item.currentApprover.reason ? ` · Reason: ${item.currentApprover.reason}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <PrimaryButton variant="secondary" onClick={() => void openDetail(item.id)}>
                    History
                  </PrimaryButton>
                  {tab === 'queue' ? (
                    <>
                      <PrimaryButton onClick={() => { setDecisionTarget({ item, action: 'approve' }); setComment(''); }}>
                        Approve
                      </PrimaryButton>
                      <PrimaryButton variant="danger" onClick={() => { setDecisionTarget({ item, action: 'reject' }); setComment(''); }}>
                        Reject
                      </PrimaryButton>
                    </>
                  ) : null}
                  {tab === 'unassigned' && isAdmin ? (
                    <PrimaryButton onClick={() => setReassignTarget(item)}>
                      Reassign
                    </PrimaryButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Decision Modal */}
        {decisionTarget ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#1B2430]">
                {decisionTarget.action === 'approve' ? 'Approve Request' : 'Reject Request'}
              </h2>
              <p className="mt-1 text-sm text-[#5E6B7A]">{renderSummary(decisionTarget.item)}</p>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={decisionTarget.action === 'reject' ? 'Comment required...' : 'Optional comment...'}
                className="mt-4 w-full rounded-[8px] border border-[#E1E6EE] p-2.5 text-sm"
              />
              <div className="mt-4 flex justify-end gap-2">
                <PrimaryButton variant="secondary" onClick={() => setDecisionTarget(null)}>
                  Cancel
                </PrimaryButton>
                <PrimaryButton
                  variant={decisionTarget.action === 'reject' ? 'danger' : 'primary'}
                  disabled={submitting}
                  onClick={() => void submitDecision()}
                >
                  {submitting ? 'Saving...' : 'Confirm'}
                </PrimaryButton>
              </div>
            </div>
          </div>
        ) : null}

        {/* Reassign Modal */}
        {reassignTarget ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#1B2430]">Reassign Approval</h2>
              <select
                value={reassignUserId}
                onChange={(e) => setReassignUserId(e.target.value)}
                className="mt-4 w-full rounded-[8px] border border-[#E1E6EE] p-2.5 text-sm"
              >
                <option value="">Select new approver...</option>
                {usersList
                  .filter((u) => u.id !== reassignTarget.requester.id)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.employeeCode}) — {u.role}
                    </option>
                  ))}
              </select>
              <textarea
                rows={3}
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="Reason for reassignment (mandatory)..."
                className="mt-3 w-full rounded-[8px] border border-[#E1E6EE] p-2.5 text-sm"
              />
              <div className="mt-4 flex justify-end gap-2">
                <PrimaryButton variant="secondary" onClick={() => setReassignTarget(null)}>
                  Cancel
                </PrimaryButton>
                <PrimaryButton disabled={submitting} onClick={() => void submitReassign()}>
                  {submitting ? 'Saving...' : 'Reassign'}
                </PrimaryButton>
              </div>
            </div>
          </div>
        ) : null}

        {/* History Slide-over */}
        {detail ? (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#1B2430]">Approval History</h2>
                <PrimaryButton variant="secondary" onClick={() => setDetail(null)}>
                  Close
                </PrimaryButton>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <StatusChip label={detail.status} tone="info" />
                <AgeingChip band={detail.ageingBand} hours={detail.pendingAgeHours} />
              </div>
              <div className="mt-5">
                <h3 className="mb-2 text-sm font-semibold text-[#1B2430]">Steps</h3>
                <ApprovalTimeline steps={detail.steps} />
              </div>
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-semibold text-[#1B2430]">Audit Events</h3>
                <ul className="space-y-2">
                  {detail.events.map((ev) => (
                    <li key={ev.id} className="rounded-[8px] border border-[#E1E6EE] p-2.5 text-xs">
                      <p className="font-medium text-[#1B2430]">{ev.action}</p>
                      <p className="text-[#5E6B7A]">
                        {ev.actor?.name ?? 'System'} · {new Date(ev.createdAt).toLocaleString('en-IN')}
                      </p>
                      {ev.after?.reason ? (
                        <p className="mt-1 text-[#5E6B7A]">Reason: {String(ev.after.reason)}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
