import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  ApprovalEntityType,
  AttendanceStatus,
  LeaveStatus,
  PaymentStatus,
  PayrollRunStatus,
  Prisma,
  ReimbursementStatus,
  Role,
  UserStatus,
  WeekDay,
  WeekoffStatus,
} from '@prisma/client';
import { DEFAULT_CURRENCY, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { RedisService } from '../common/redis/redis.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { ApprovalsService } from '../approvals/approvals.service.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  computeAttendancePercentage,
  diffDaysInclusive,
  getMonthDateRange,
  isWithinEmploymentPeriod,
  resolveCalendarDayClassification,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';
import {
  classifyPaymentRoute,
  toSafePaise,
} from '../reimbursement/reimbursement.util.js';
import { formatMonthShortYear } from '../payroll/payroll-calc.util.js';

export type TodayBucket =
  | 'present'
  | 'absent'
  | 'onLeave'
  | 'notWorkingToday';

/**
 * Exact Section 7.6 mutually exclusive "Today" bucket precedence:
 * (1) holiday or week-off today -> notWorkingToday
 * (2) full-day approved leave -> onLeave
 * (3) checked in today -> present
 * (4) half-day approved leave and not yet checked in -> onLeave
 * (5) otherwise -> absent (not checked in)
 */
export function classifyTodayBucket(params: {
  isHolidayOrWeekoff: boolean;
  hasApprovedFullDayLeave: boolean;
  hasCheckedInToday: boolean;
  hasApprovedHalfDayLeave: boolean;
}): TodayBucket {
  if (params.isHolidayOrWeekoff) return 'notWorkingToday';
  if (params.hasApprovedFullDayLeave) return 'onLeave';
  if (params.hasCheckedInToday) return 'present';
  if (params.hasApprovedHalfDayLeave) return 'onLeave';
  return 'absent';
}

export function enumerateCalendarMonths(fromStr: string, toStr: string): string[] {
  const out: string[] = [];
  let y = Number(fromStr.slice(0, 4));
  let m = Number(fromStr.slice(5, 7));
  const endY = Number(toStr.slice(0, 4));
  const endM = Number(toStr.slice(5, 7));
  while (y < endY || (y === endY && m <= endM)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

export function shiftMonthStr(monthStr: string, deltaMonths: number): string {
  const y = Number(monthStr.slice(0, 4));
  const m = Number(monthStr.slice(5, 7));
  const d = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

@Injectable()
export class HrDashboardService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ApprovalsService) private readonly approvals: ApprovalsService,
    @Inject(RedisService) private readonly redis: RedisService,
  ) {}

  async getDashboard(
    actor: AuthUser,
    query: { from?: string; to?: string; department_id?: string },
  ) {
    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);
    const defaultFrom = `${todayStr.slice(0, 7)}-01`;
    const from = query.from ?? defaultFrom;
    const to = query.to ?? todayStr;
    const isDefaultRange = !query.from && !query.to;

    if (to < from) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'to date cannot be earlier than from date',
        details: {},
      });
    }
    const maxRange = await this.settings.getNumber(
      SETTING_KEYS.REPORT_MAX_RANGE_DAYS,
      366,
    );
    const span = diffDaysInclusive(from, to);
    if (span > maxRange) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Date range cannot exceed ${maxRange} days`,
        details: { maxRangeDays: maxRange, requestedDays: span },
      });
    }

    const roleScope = actor.role === Role.ADMIN ? 'ADMIN' : 'HR';
    const cacheKey = `hr-dashboard:${roleScope}:${companyTz}:${from}:${to}:${query.department_id ?? 'all'}`;
    try {
      const cached = await this.redis.client.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as Record<string, unknown>;
      }
    } catch {
      // Cache optional; never fail dashboard on Redis error.
    }

    const deptFilter = query.department_id ? { departmentId: query.department_id } : {};
    const companyDefaultWeekoff = (await this.settings.getString(
      SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY,
      WeekDay.SUNDAY,
    )) as WeekDay;

    // 1. Snapshot users (Tiles 1-3 & Tile 8)
    const snapshotUsers = await this.prisma.user.findMany({
      where: { deletedAt: null, ...deptFilter },
      select: {
        id: true,
        status: true,
        dateOfJoining: true,
        dateOfExit: true,
        defaultWeeklyOffDay: true,
        primaryLocationId: true,
        department: { select: { id: true, name: true } },
      },
    });

    const totalEmployees = snapshotUsers.length;
    let activeEmployees = 0;
    let inactiveEmployees = 0;
    const deptCounts = new Map<string, { departmentId: string | null; departmentName: string; activeCount: number }>();

    for (const u of snapshotUsers) {
      if (u.status === UserStatus.ACTIVE) {
        activeEmployees++;
        const dId = u.department?.id ?? null;
        const dName = u.department?.name ?? 'Unassigned';
        const key = dId ?? '__UNASSIGNED__';
        const bucket = deptCounts.get(key) ?? {
          departmentId: dId,
          departmentName: dName,
          activeCount: 0,
        };
        bucket.activeCount++;
        deptCounts.set(key, bucket);
      } else {
        inactiveEmployees++;
      }
    }

    const departmentDistribution = Array.from(deptCounts.values()).sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName),
    );

    // 2. Today's live provisional buckets (Tiles 4-6 + notWorkingToday)
    const todayDate = toDateOnlyUtc(todayStr);
    const employedActiveToday = snapshotUsers.filter(
      (u) =>
        u.status === UserStatus.ACTIVE &&
        isWithinEmploymentPeriod(todayStr, u.dateOfJoining, u.dateOfExit),
    );
    const empTodayIds = employedActiveToday.map((u) => u.id);

    const [todayHolidays, todaySwaps, todayAtt, todayLeaves] = await Promise.all([
      this.prisma.holiday.findMany({
        where: { date: todayDate, deletedAt: null },
        select: { locationId: true },
      }),
      empTodayIds.length > 0
        ? this.prisma.weekoffAssignment.findMany({
            where: { userId: { in: empTodayIds }, date: todayDate, deletedAt: null },
            select: { userId: true },
          })
        : [],
      empTodayIds.length > 0
        ? this.prisma.attendance.findMany({
            where: { userId: { in: empTodayIds }, date: todayDate, deletedAt: null },
            select: { userId: true, checkInAt: true, status: true },
          })
        : [],
      empTodayIds.length > 0
        ? this.prisma.leaveRequest.findMany({
            where: {
              userId: { in: empTodayIds },
              status: LeaveStatus.APPROVED,
              fromDate: { lte: todayDate },
              toDate: { gte: todayDate },
              deletedAt: null,
            },
            select: { userId: true, isHalfDay: true },
          })
        : [],
    ]);

    const todaySwapOutRows =
      empTodayIds.length > 0
        ? await this.prisma.weekoffRequest.findMany({
            where: {
              userId: { in: empTodayIds },
              status: WeekoffStatus.APPROVED,
              replacesDate: todayDate,
              deletedAt: null,
            },
            select: { userId: true },
          })
        : [];

    const hasGlobalHoliday = todayHolidays.some((h) => h.locationId === null);
    const holidayLocationIds = new Set(
      todayHolidays.filter((h) => h.locationId !== null).map((h) => h.locationId as string),
    );
    const swappedInSet = new Set(todaySwaps.map((s) => s.userId));
    const swappedOutSet = new Set(todaySwapOutRows.map((s) => s.userId));
    const checkedInSet = new Set(
      todayAtt.filter((a) => a.checkInAt !== null).map((a) => a.userId),
    );
    const fullLeaveSet = new Set(
      todayLeaves.filter((l) => !l.isHalfDay).map((l) => l.userId),
    );
    const halfLeaveSet = new Set(
      todayLeaves.filter((l) => l.isHalfDay).map((l) => l.userId),
    );

    let todayPresent = 0;
    let todayAbsent = 0;
    let employeesOnLeaveToday = 0;
    let notWorkingToday = 0;

    for (const u of employedActiveToday) {
      const calStatus = resolveCalendarDayClassification({
        dateStr: todayStr,
        isHoliday: hasGlobalHoliday || holidayLocationIds.has(u.primaryLocationId),
        isSwappedWeekoffDate: swappedInSet.has(u.id),
        isSwappedOutBaselineDate: swappedOutSet.has(u.id),
        userDefaultWeeklyOffDay: u.defaultWeeklyOffDay,
        companyDefaultWeeklyOffDay: companyDefaultWeekoff,
        isApprovedFullDayLeave: fullLeaveSet.has(u.id),
      });
      const isHolidayOrWeekoff =
        calStatus === AttendanceStatus.HOLIDAY || calStatus === AttendanceStatus.WEEKOFF;

      const bucket = classifyTodayBucket({
        isHolidayOrWeekoff,
        hasApprovedFullDayLeave: fullLeaveSet.has(u.id),
        hasCheckedInToday: checkedInSet.has(u.id),
        hasApprovedHalfDayLeave: halfLeaveSet.has(u.id),
      });

      if (bucket === 'present') todayPresent++;
      else if (bucket === 'absent') todayAbsent++;
      else if (bucket === 'onLeave') employeesOnLeaveToday++;
      else notWorkingToday++;
    }

    // 3. Tile 7 (Attendance %) — finalised days only in [from, to]
    const yesterdayStr = addDaysToDateStr(todayStr, -1);
    const effectiveTo = to < yesterdayStr ? to : yesterdayStr;

    const rangeAttRows =
      effectiveTo >= from
        ? await this.prisma.attendance.findMany({
            where: {
              date: { gte: toDateOnlyUtc(from), lte: toDateOnlyUtc(effectiveTo) },
              status: {
                in: [AttendanceStatus.PRESENT, AttendanceStatus.HALF_DAY, AttendanceStatus.ABSENT],
              },
              deletedAt: null,
              ...(query.department_id ? { user: { departmentId: query.department_id } } : {}),
            },
            select: { date: true, status: true },
          })
        : [];

    let rPresent = 0;
    let rHalf = 0;
    let rAbsent = 0;
    for (const r of rangeAttRows) {
      if (r.status === AttendanceStatus.PRESENT) rPresent++;
      else if (r.status === AttendanceStatus.HALF_DAY) rHalf++;
      else if (r.status === AttendanceStatus.ABSENT) rAbsent++;
    }
    const attendancePct = computeAttendancePercentage({
      present: rPresent,
      halfDay: rHalf,
      absent: rAbsent,
    });

    // 4. Tile 9 (Monthly attendance trend — default last 6 months, else overlapping months)
    const endMonth = to.slice(0, 7);
    const trendMonths = isDefaultRange
      ? enumerateCalendarMonths(shiftMonthStr(endMonth, -5), endMonth)
      : enumerateCalendarMonths(from, to);

    const trendStartStr = `${trendMonths[0]}-01`;
    const trendEndStr = getMonthDateRange(trendMonths[trendMonths.length - 1]).to;
    const trendEffEnd = trendEndStr < yesterdayStr ? trendEndStr : yesterdayStr;

    const trendRows =
      trendEffEnd >= trendStartStr
        ? await this.prisma.attendance.findMany({
            where: {
              date: { gte: toDateOnlyUtc(trendStartStr), lte: toDateOnlyUtc(trendEffEnd) },
              status: {
                in: [AttendanceStatus.PRESENT, AttendanceStatus.HALF_DAY, AttendanceStatus.ABSENT],
              },
              deletedAt: null,
              ...(query.department_id ? { user: { departmentId: query.department_id } } : {}),
            },
            select: { date: true, status: true },
          })
        : [];

    const trendCounts = new Map<string, { present: number; halfDay: number; absent: number }>();
    for (const m of trendMonths) {
      trendCounts.set(m, { present: 0, halfDay: 0, absent: 0 });
    }
    for (const r of trendRows) {
      const m = r.date.toISOString().slice(0, 7);
      const b = trendCounts.get(m);
      if (!b) continue;
      if (r.status === AttendanceStatus.PRESENT) b.present++;
      else if (r.status === AttendanceStatus.HALF_DAY) b.halfDay++;
      else if (r.status === AttendanceStatus.ABSENT) b.absent++;
    }
    const monthlyAttendanceTrend = trendMonths.map((month) => ({
      month,
      attendancePct: computeAttendancePercentage(trendCounts.get(month)!),
    }));

    // 5. Tile 10 (Pending approvals) — reuses ApprovalsService.listOverview() exactly!
    const overview = await this.approvals.listOverview({
      department_id: query.department_id,
    });
    const byEntityType: Record<string, number> = {
      [ApprovalEntityType.LEAVE]: 0,
      [ApprovalEntityType.WEEKOFF]: 0,
      [ApprovalEntityType.REIMBURSEMENT]: 0,
      [ApprovalEntityType.ATTENDANCE_CORRECTION]: 0,
    };
    const byAgeingBand: Record<string, number> = {
      NORMAL: 0,
      AGEING: 0,
      OVERDUE: 0,
    };
    for (const item of overview.items) {
      const et = String(item.entityType ?? '');
      if (et in byEntityType) byEntityType[et]++;
      const band = String(item.ageingBand ?? 'NORMAL');
      if (band in byAgeingBand) byAgeingBand[band]++;
    }

    // 6. Tile 11 (Monthly payroll summary for month containing `to`)
    const payYear = Number(to.slice(0, 4));
    const payMonth = Number(to.slice(5, 7));
    const payrollRun = await this.prisma.payrollRun.findFirst({
      where: { year: payYear, month: payMonth, deletedAt: null },
      include: {
        items: {
          where: {
            deletedAt: null,
            ...(query.department_id ? { user: { departmentId: query.department_id } } : {}),
          },
          select: {
            gross: true,
            totalDeductions: true,
            reimbursementsAdded: true,
            netPay: true,
            paymentStatus: true,
          },
        },
      },
    });

    let monthlyPayrollSummary: Record<string, unknown> | null = null;
    if (payrollRun) {
      let gross = 0n;
      let ded = 0n;
      let reimb = 0n;
      let net = 0n;
      let paid = 0n;
      let unpaid = 0n;
      for (const it of payrollRun.items) {
        gross += it.gross;
        ded += it.totalDeductions;
        reimb += it.reimbursementsAdded;
        net += it.netPay;
        if (it.paymentStatus === PaymentStatus.PAID) paid += it.netPay;
        else unpaid += it.netPay;
      }
      monthlyPayrollSummary = {
        runId: payrollRun.id,
        year: payrollRun.year,
        month: payrollRun.month,
        periodLabel: formatMonthShortYear(payrollRun.year, payrollRun.month),
        status: payrollRun.status,
        isProvisional: payrollRun.status === PayrollRunStatus.DRAFT,
        scope: actor.role === Role.ADMIN ? 'AGGREGATES_ONLY' : 'FULL',
        currency: DEFAULT_CURRENCY,
        headcount: payrollRun.items.length,
        totalGrossPaise: toSafePaise(gross),
        totalDeductionsPaise: toSafePaise(ded),
        totalReimbursementsAddedPaise: toSafePaise(reimb),
        totalNetPayablePaise: toSafePaise(net),
        paidNetPaise: toSafePaise(paid),
        unpaidNetPaise: toSafePaise(unpaid),
      };
    }

    // 7. Tile 12 (Monthly reimbursement summary for month containing `to`)
    const reimbRange = getMonthDateRange(to.slice(0, 7));
    const includedStatuses: ReimbursementStatus[] = [
      ReimbursementStatus.SUBMITTED,
      ReimbursementStatus.MANAGER_APPROVED,
      ReimbursementStatus.APPROVED,
      ReimbursementStatus.PAID,
    ];
    const claims = await this.prisma.reimbursementClaim.findMany({
      where: {
        status: { in: includedStatuses },
        deletedAt: null,
        approvalId: { not: null },
        ...(query.department_id ? { user: { departmentId: query.department_id } } : {}),
      },
      select: {
        approvalId: true,
        status: true,
        payrollItemId: true,
        totalOriginal: true,
        totalApproved: true,
        paidAmount: true,
      },
    });
    const appIds = claims.map((c) => c.approvalId!).filter(Boolean);
    const approvalsMap = new Map<string, Date>();
    if (appIds.length > 0) {
      const appRows = await this.prisma.approval.findMany({
        where: { id: { in: appIds } },
        select: { id: true, createdAt: true },
      });
      for (const a of appRows) approvalsMap.set(a.id, a.createdAt);
    }

    let rSubmitted = 0;
    let rOrig = 0n;
    let rApprovedCount = 0;
    let rApproved = 0n;
    let rPaid = 0n;
    let rAwaiting = 0n;
    let rManualPaid = 0n;
    let rPayrollPaid = 0n;
    let rPayrollUnpaid = 0n;

    for (const c of claims) {
      const subAt = c.approvalId ? approvalsMap.get(c.approvalId) : undefined;
      if (!subAt) continue;
      const subDate = getCompanyLocalDate(companyTz, subAt);
      if (subDate < reimbRange.from || subDate > reimbRange.to) continue;

      rSubmitted++;
      rOrig += c.totalOriginal;
      const route = classifyPaymentRoute(c.status, c.payrollItemId);
      const isAppr =
        c.status === ReimbursementStatus.APPROVED ||
        c.status === ReimbursementStatus.PAID;
      if (isAppr) {
        rApprovedCount++;
        rApproved += c.totalApproved;
      } else {
        rAwaiting += c.totalOriginal;
      }
      if (c.status === ReimbursementStatus.PAID) {
        rPaid += c.paidAmount;
        if (route === 'manual') rManualPaid += c.paidAmount;
        else if (route === 'payroll') rPayrollPaid += c.paidAmount;
      } else if (route === 'payroll') {
        rPayrollUnpaid += c.totalApproved;
      }
    }

    const result = {
      filters: {
        from,
        to,
        departmentId: query.department_id ?? null,
      },
      asOf: todayStr,
      computedAt: new Date().toISOString(),
      currency: DEFAULT_CURRENCY,
      tiles: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        todayPresent,
        todayAbsent,
        todayAbsentLabel: 'not checked in',
        employeesOnLeaveToday,
        notWorkingToday,
        employedActiveToday: employedActiveToday.length,
        isTodayProvisional: true,
        attendancePct,
        departmentDistribution,
        monthlyAttendanceTrend,
        pendingApprovals: {
          total: overview.items.length,
          byEntityType,
          byAgeingBand,
        },
        monthlyPayrollSummary,
        monthlyReimbursementSummary: {
          month: to.slice(0, 7),
          submittedCount: rSubmitted,
          totalOriginalPaise: toSafePaise(rOrig),
          approvedCount: rApprovedCount,
          totalApprovedPaise: toSafePaise(rApproved),
          paidAmountPaise: toSafePaise(rPaid),
          approvedUnpaidPaise: toSafePaise(rApproved - rPaid),
          awaitingApprovalPaise: toSafePaise(rAwaiting),
          manualPaidPaise: toSafePaise(rManualPaid),
          payrollPaidPaise: toSafePaise(rPayrollPaid),
          payrollAttachedUnpaidPaise: toSafePaise(rPayrollUnpaid),
        },
      },
    };

    try {
      await this.redis.client.set(cacheKey, JSON.stringify(result), 'EX', 60);
    } catch {
      // Optional cache only.
    }

    return result;
  }
}
