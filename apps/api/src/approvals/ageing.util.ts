export type AgeingBandValue = 'NORMAL' | 'AGEING' | 'OVERDUE';

export interface AgeingResult {
  submittedAt: string;
  lastActionAt: string;
  pendingAgeHours: number;
  totalAgeHours: number;
  ageingBand: AgeingBandValue;
}

export function classifyAgeingBand(
  pendingAgeHours: number,
  warnDays = 2,
  overdueDays = 5,
): AgeingBandValue {
  const warnHours = warnDays * 24;
  const overdueHours = overdueDays * 24;
  if (pendingAgeHours >= overdueHours) return 'OVERDUE';
  if (pendingAgeHours >= warnHours) return 'AGEING';
  return 'NORMAL';
}

export function computeAgeing(params: {
  submittedAt: Date;
  lastActionAt: Date;
  activatedAt: Date | null;
  warnDays?: number;
  overdueDays?: number;
  now?: Date;
}): AgeingResult {
  const now = params.now ?? new Date();
  const base = params.activatedAt ?? params.submittedAt;
  const pendingAgeHours = Math.max(
    0,
    Math.round(((now.getTime() - base.getTime()) / 3_600_000) * 100) / 100,
  );
  const totalAgeHours = Math.max(
    0,
    Math.round(
      ((now.getTime() - params.submittedAt.getTime()) / 3_600_000) * 100,
    ) / 100,
  );
  const ageingBand = classifyAgeingBand(
    pendingAgeHours,
    params.warnDays ?? 2,
    params.overdueDays ?? 5,
  );

  return {
    submittedAt: params.submittedAt.toISOString(),
    lastActionAt: params.lastActionAt.toISOString(),
    pendingAgeHours,
    totalAgeHours,
    ageingBand,
  };
}

export function formatPendingLabel(
  roleRequired: string,
  assigneeName?: string | null,
): string {
  if (assigneeName) return `Pending with ${assigneeName}`;
  if (roleRequired === 'MANAGER') return 'Pending with Manager';
  if (roleRequired === 'HR') return 'Pending with HR';
  if (roleRequired === 'ADMIN') return 'Pending with Admin';
  return `Pending with ${roleRequired}`;
}
