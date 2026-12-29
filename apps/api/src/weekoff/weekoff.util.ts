import { WeekDay } from '@prisma/client';
import { addDaysToDateStr } from '../attendance/geofence.util.js';

const WEEKDAY_OFFSET_FROM_MONDAY: Record<WeekDay, number> = {
  [WeekDay.MONDAY]: 0,
  [WeekDay.TUESDAY]: 1,
  [WeekDay.WEDNESDAY]: 2,
  [WeekDay.THURSDAY]: 3,
  [WeekDay.FRIDAY]: 4,
  [WeekDay.SATURDAY]: 5,
  [WeekDay.SUNDAY]: 6,
};

/**
 * Returns the Monday (YYYY-MM-DD) of the ISO Mon–Sun week containing dateStr.
 */
export function getMondayWeekStart(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  const utcDay = d.getUTCDay(); // 0=Sun..6=Sat
  const offset = utcDay === 0 ? -6 : 1 - utcDay;
  return addDaysToDateStr(dateStr, offset);
}

/**
 * Returns the date (YYYY-MM-DD) of baselineDay inside the Mon–Sun week starting at weekStartStr.
 */
export function getBaselineOffDateInWeek(
  weekStartStr: string,
  baselineDay: WeekDay,
): string {
  return addDaysToDateStr(weekStartStr, WEEKDAY_OFFSET_FROM_MONDAY[baselineDay]);
}

export function isDateInWeek(dateStr: string, weekStartStr: string): boolean {
  const weekEndStr = addDaysToDateStr(weekStartStr, 6);
  return dateStr >= weekStartStr && dateStr <= weekEndStr;
}

export function isNoticeSatisfied(
  weekoffDateStr: string,
  todayStr: string,
  minNoticeDays: number,
): boolean {
  const earliest = addDaysToDateStr(todayStr, Math.max(0, minNoticeDays));
  return weekoffDateStr >= earliest;
}
