import { AttendanceStatus, WeekDay } from '@prisma/client';

const EARTH_RADIUS_M = 6_371_000;

export interface GeoLocationCandidate {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusM: number;
}

export interface LocationMatchResult {
  matched: (GeoLocationCandidate & { distanceM: number }) | null;
  nearest: (GeoLocationCandidate & { distanceM: number }) | null;
}

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

export function findMatchingLocation(
  lat: number,
  lng: number,
  candidates: GeoLocationCandidate[],
): LocationMatchResult {
  let matched: (GeoLocationCandidate & { distanceM: number }) | null = null;
  let nearest: (GeoLocationCandidate & { distanceM: number }) | null = null;

  for (const loc of candidates) {
    const distanceM = haversineDistanceMeters(
      lat,
      lng,
      loc.latitude,
      loc.longitude,
    );
    if (!nearest || distanceM < nearest.distanceM) {
      nearest = { ...loc, distanceM };
    }
    if (distanceM <= loc.radiusM) {
      if (!matched || distanceM < matched.distanceM) {
        matched = { ...loc, distanceM };
      }
    }
  }

  return { matched, nearest };
}

/**
 * Computes unrounded whole worked minutes (floored, never rounded up before threshold comparison).
 */
export function computeWorkedMinutes(checkInAt: Date, checkOutAt: Date): number {
  const diffMs = checkOutAt.getTime() - checkInAt.getTime();
  if (diffMs <= 0) return 0;
  return Math.floor(diffMs / 60_000);
}

/**
 * Threshold rules (Roadmap Section 7.1):
 * - >= fullDayMinutes -> PRESENT
 * - >= halfDayMinutes -> HALF_DAY
 * - otherwise -> ABSENT
 */
export function classifyWorkedMinutes(
  workedMinutes: number,
  fullDayMinutes = 480,
  halfDayMinutes = 240,
): AttendanceStatus {
  if (workedMinutes >= fullDayMinutes) return AttendanceStatus.PRESENT;
  if (workedMinutes >= halfDayMinutes) return AttendanceStatus.HALF_DAY;
  return AttendanceStatus.ABSENT;
}

const WEEKDAY_BY_UTC_DAY: WeekDay[] = [
  WeekDay.SUNDAY,
  WeekDay.MONDAY,
  WeekDay.TUESDAY,
  WeekDay.WEDNESDAY,
  WeekDay.THURSDAY,
  WeekDay.FRIDAY,
  WeekDay.SATURDAY,
];

export function getWeekDayFromDateStr(dateStr: string): WeekDay {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return WEEKDAY_BY_UTC_DAY[d.getUTCDay()];
}

/**
 * Strict precedence per Section 7.1 rule 8:
 * HOLIDAY -> WEEKOFF (approved swap OR baseline unless swapped out) -> LEAVE (approved full-day) -> null (working day)
 */
export function resolveCalendarDayClassification(opts: {
  dateStr: string;
  isHoliday: boolean;
  isSwappedWeekoffDate: boolean;
  isSwappedOutBaselineDate: boolean;
  userDefaultWeeklyOffDay: WeekDay | null;
  companyDefaultWeeklyOffDay: WeekDay;
  isApprovedFullDayLeave: boolean;
}): AttendanceStatus | null {
  if (opts.isHoliday) return AttendanceStatus.HOLIDAY;

  const baselineDay =
    opts.userDefaultWeeklyOffDay ?? opts.companyDefaultWeeklyOffDay;
  const isBaselineWeekoff =
    getWeekDayFromDateStr(opts.dateStr) === baselineDay &&
    !opts.isSwappedOutBaselineDate;

  if (opts.isSwappedWeekoffDate || isBaselineWeekoff) {
    return AttendanceStatus.WEEKOFF;
  }

  if (opts.isApprovedFullDayLeave) return AttendanceStatus.LEAVE;
  return null;
}

export function isWithinEmploymentPeriod(
  localDateStr: string,
  dateOfJoining: Date,
  dateOfExit: Date | null,
): boolean {
  const joinStr = dateOfJoining.toISOString().slice(0, 10);
  if (localDateStr < joinStr) return false;
  if (dateOfExit) {
    const exitStr = dateOfExit.toISOString().slice(0, 10);
    if (localDateStr > exitStr) return false;
  }
  return true;
}

/**
 * Attendance percentage (Section 7.6 & OQ-14):
 * (PRESENT + 0.5 * HALF_DAY) / (PRESENT + HALF_DAY + ABSENT) * 100
 * LEAVE, WEEKOFF, and HOLIDAY are excluded from the denominator.
 * Returns 0 when denominator is 0. Rounded to 2 decimals.
 */
export function computeAttendancePercentage(counts: {
  present: number;
  halfDay: number;
  absent: number;
}): number {
  const denom = counts.present + counts.halfDay + counts.absent;
  if (denom <= 0) return 0;
  const raw = ((counts.present + 0.5 * counts.halfDay) / denom) * 100;
  return Math.round(raw * 100) / 100;
}

export function getMonthDateRange(month: string): {
  from: string;
  to: string;
  daysInMonth: number;
} {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  if (!match) {
    throw new Error('Month must be in YYYY-MM format');
  }
  const year = Number(match[1]);
  const mon = Number(match[2]);
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const from = `${year}-${String(mon).padStart(2, '0')}-01`;
  const to = `${year}-${String(mon).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
  return { from, to, daysInMonth };
}

export function addDaysToDateStr(dateStr: string, deltaDays: number): string {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function diffDaysInclusive(fromStr: string, toStr: string): number {
  const a = new Date(`${fromStr}T00:00:00.000Z`).getTime();
  const b = new Date(`${toStr}T00:00:00.000Z`).getTime();
  return Math.floor((b - a) / 86_400_000) + 1;
}

export function toDateOnlyUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}
