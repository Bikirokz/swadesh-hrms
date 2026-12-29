import { AccrualFrequency, WeekDay } from '@prisma/client';
import {
  addDaysToDateStr,
  getWeekDayFromDateStr,
} from '../attendance/geofence.util.js';

export function roundToHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function computeAvailableBalance(b: {
  opening: number;
  accrued: number;
  adjusted: number;
  used: number;
  pending: number;
}): number {
  return round2(b.opening + b.accrued + b.adjusted - b.used - b.pending);
}

export function computeUtilisationPct(b: {
  opening: number;
  accrued: number;
  adjusted: number;
  used: number;
}): number {
  const denom = round2(b.opening + b.accrued + b.adjusted);
  if (denom <= 0) return 0;
  return round2((b.used / denom) * 100);
}

export function computeCarryForward(
  unused: number,
  carryForwardMax: number,
): number {
  return round2(Math.min(Math.max(0, unused), Math.max(0, carryForwardMax)));
}

/**
 * 15th-of-month joining proration rule (Roadmap Section 7.2):
 * - Joins on or before 15th -> full month counts.
 * - Joins after 15th -> month does not count.
 * - Rounded to nearest 0.5.
 */
export function computeProratedAnnualAccrual(
  annualQuota: number,
  year: number,
  dateOfJoiningStr: string,
): number {
  const [joinYear, joinMonth, joinDay] = dateOfJoiningStr.split('-').map(Number);
  if (joinYear > year) return 0;
  if (joinYear < year) return roundToHalf(annualQuota);
  const remainingMonths = 12 - joinMonth + (joinDay <= 15 ? 1 : 0);
  if (remainingMonths <= 0) return 0;
  return roundToHalf((annualQuota * remainingMonths) / 12);
}

export function computeMonthlyAccrualCredit(
  annualQuota: number,
  year: number,
  month: number,
  dateOfJoiningStr: string,
): number {
  const [joinYear, joinMonth, joinDay] = dateOfJoiningStr.split('-').map(Number);
  if (joinYear > year) return 0;
  if (joinYear === year && joinMonth > month) return 0;
  if (joinYear === year && joinMonth === month && joinDay > 15) return 0;
  return roundToHalf(annualQuota / 12);
}

export interface WorkingDaysResult {
  workingDates: string[];
  totalDays: number;
  allocations: { year: number; days: number }[];
}

export function calculateLeaveDaysAndAllocations(opts: {
  fromDate: string;
  toDate: string;
  isHalfDay: boolean;
  holidayDates: Set<string>;
  swappedWeekoffDates: Set<string>;
  swappedOutBaselineDates: Set<string>;
  userDefaultWeeklyOffDay: WeekDay | null;
  companyDefaultWeeklyOffDay: WeekDay;
}): WorkingDaysResult {
  const baselineDay =
    opts.userDefaultWeeklyOffDay ?? opts.companyDefaultWeeklyOffDay;
  const workingDates: string[] = [];

  let cursor = opts.fromDate;
  let guard = 0;
  while (cursor <= opts.toDate && guard < 400) {
    guard++;
    const isHoliday = opts.holidayDates.has(cursor);
    const isBaselineOff =
      getWeekDayFromDateStr(cursor) === baselineDay &&
      !opts.swappedOutBaselineDates.has(cursor);
    const isSwappedOff = opts.swappedWeekoffDates.has(cursor);

    if (!isHoliday && !isBaselineOff && !isSwappedOff) {
      workingDates.push(cursor);
    }
    cursor = addDaysToDateStr(cursor, 1);
  }

  if (opts.isHalfDay) {
    if (opts.fromDate !== opts.toDate || workingDates.length === 0) {
      return { workingDates: [], totalDays: 0, allocations: [] };
    }
    const yr = Number(opts.fromDate.slice(0, 4));
    return {
      workingDates,
      totalDays: 0.5,
      allocations: [{ year: yr, days: 0.5 }],
    };
  }

  const byYear = new Map<number, number>();
  for (const d of workingDates) {
    const yr = Number(d.slice(0, 4));
    byYear.set(yr, (byYear.get(yr) ?? 0) + 1);
  }

  const allocations = Array.from(byYear.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, days]) => ({ year, days }));

  return {
    workingDates,
    totalDays: workingDates.length,
    allocations,
  };
}

export function shouldRunAccrualForMonth(
  frequency: AccrualFrequency,
  month: number,
): boolean {
  if (frequency === AccrualFrequency.MONTHLY) return true;
  return month === 1;
}
