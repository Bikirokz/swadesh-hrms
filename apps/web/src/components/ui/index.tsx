'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ChipTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple';

const CHIP_STYLES: Record<ChipTone, string> = {
  success: 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]',
  warning: 'bg-[#FFF3E0] text-[#B26A00] border-[#FFE0B2]',
  danger: 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]',
  info: 'bg-[#E8EEF8] text-[#1F4EA3] border-[#C7D7F2]',
  purple: 'bg-[#F2ECFA] text-[#6A4FB3] border-[#DDD0F2]',
  neutral: 'bg-[#F1F4F8] text-[#5E6B7A] border-[#E1E6EE]',
};

export function StatusChip({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: ChipTone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${CHIP_STYLES[tone]}`}
    >
      {label}
    </span>
  );
}

export function PrimaryButton({
  children,
  className = '',
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const styles =
    variant === 'danger'
      ? 'bg-[#C62828] text-white hover:bg-[#A61E1E] disabled:opacity-50'
      : variant === 'secondary'
        ? 'bg-white text-[#1B2430] border border-[#E1E6EE] hover:bg-[#F6F8FB] disabled:opacity-50'
        : 'bg-[#1F4EA3] text-white hover:bg-[#163A7A] disabled:opacity-50';
  return (
    <button
      {...props}
      className={`inline-flex min-h-[42px] items-center justify-center rounded-[8px] px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F4EA3]/40 disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E1E6EE] bg-white px-6 py-12 text-center">
      <p className="text-base font-semibold text-[#1B2430]">{title}</p>
      <p className="mt-1 max-w-md text-sm text-[#5E6B7A]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorRetry({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-[12px] border border-[#FFCDD2] bg-[#FFEBEE] p-4 sm:flex-row sm:items-center"
    >
      <p className="text-sm font-medium text-[#C62828]">{message}</p>
      {onRetry ? (
        <PrimaryButton variant="secondary" onClick={onRetry}>
          Retry
        </PrimaryButton>
      ) : null}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-[8px] bg-[#EEF2F7]" />
      ))}
    </div>
  );
}

export function AgeingChip({
  band,
  hours,
}: {
  band: 'NORMAL' | 'AGEING' | 'OVERDUE';
  hours?: number;
}) {
  const tone: ChipTone =
    band === 'OVERDUE' ? 'danger' : band === 'AGEING' ? 'warning' : 'neutral';
  const duration =
    typeof hours === 'number'
      ? hours >= 24
        ? `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h`
        : `${Math.floor(hours)}h`
      : null;
  const label = duration ? `${band} · ${duration}` : band;
  return <StatusChip label={label} tone={tone} />;
}

export interface TimelineStep {
  stepNo: number;
  roleRequired: string;
  assignee?: { name: string; employeeCode?: string } | null;
  approver?: { name: string; employeeCode?: string } | null;
  decision: string;
  comment?: string | null;
  activatedAt?: string | null;
  decidedAt?: string | null;
}

export function ApprovalTimeline({
  steps,
}: {
  steps: TimelineStep[];
}) {
  if (!steps.length) {
    return <p className="text-xs text-[#5E6B7A]">No approval steps recorded.</p>;
  }
  return (
    <ol className="space-y-2.5">
      {steps.map((s) => {
        const tone: ChipTone =
          s.decision === 'APPROVED'
            ? 'success'
            : s.decision === 'REJECTED'
              ? 'danger'
              : s.decision === 'SKIPPED'
                ? 'neutral'
                : 'warning';
        const who = s.approver?.name ?? s.assignee?.name ?? `${s.roleRequired} Pool`;
        return (
          <li
            key={s.stepNo}
            className="flex items-start justify-between gap-3 rounded-[8px] border border-[#E1E6EE] bg-[#F6F8FB] p-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#1B2430]">
                Step {s.stepNo}: {s.roleRequired}{' '}
                <span className="font-normal text-[#5E6B7A]">({who})</span>
              </p>
              {s.comment ? (
                <p className="mt-1 text-xs text-[#5E6B7A]">“{s.comment}”</p>
              ) : null}
              {s.decidedAt || s.activatedAt ? (
                <p className="mt-1 text-[11px] text-[#5E6B7A]">
                  {s.decidedAt
                    ? `Decided: ${new Date(s.decidedAt).toLocaleString('en-IN')}`
                    : `Pending since: ${new Date(s.activatedAt!).toLocaleString('en-IN')}`}
                </p>
              ) : null}
            </div>
            <StatusChip label={s.decision} tone={tone} />
          </li>
        );
      })}
    </ol>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-[12px] border border-[#E1E6EE] bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-[#1B2430]">{title}</h3>
        <p className="mt-2 text-sm text-[#5E6B7A]">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <PrimaryButton variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </PrimaryButton>
          <PrimaryButton
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Working...' : confirmLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
