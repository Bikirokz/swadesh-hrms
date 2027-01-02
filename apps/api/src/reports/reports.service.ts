import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AttendanceStatus, Prisma, Role } from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  computeAttendancePercentage,
  diffDaysInclusive,
  getMonthDateRange,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';

export interface ReportAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

export interface MonthlySummaryRow extends Record<string, unknown> {
  userId: string;
  employeeCode: string;
  employeeName: string;
  departmentId: string | null;
  departmentName: string;
  present: number;
  halfDay: number;
  absent: number;
  leave: number;
  weekoff: number;
  holiday: number;
  missedCheckOut: number;
  workedOnNonWorkingDay: number;
  totalWorkedMinutes: number;
  totalWorkedHours: number;
  attendancePct: number;
}

export interface DepartmentWiseRow extends Record<string, unknown> {
  departmentId: string | null;
  departmentName: string;
  headcount: number;
  present: number;
  halfDay: number;
  absent: number;
  leave: number;
  weekoff: number;
  holiday: number;
  missedCheckOut: number;
  workedOnNonWorkingDay: number;
  totalWorkedMinutes: number;
  totalWorkedHours: number;
  attendancePct: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async getExportMaxRows(): Promise<number> {
    return this.settings.getNumber(SETTING_KEYS.REPORT_EXPORT_MAX_ROWS, 50_000);
  }

  async logExport(
    report: string,
    format: string,
    filters: Record<string, unknown>,
    rowCount: number,
    meta: ReportAuditMeta,
  ): Promise<void> {
    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.REPORT_EXPORTED,
      entityType: 'report',
      correlationId: meta.correlationId,
      after: { report, format, filters, rowCount },
      ip: meta.ip,
      device: meta.device,
    });
  }

  async getMonthlyAttendanceSummary(
    actor: AuthUser,
    query: {
      month: string;
      department_id?: string;
      user_id?: string;
      attendance_status?: AttendanceStatus;
    },
  ): Promise<{ month: string; asOf: string; items: MonthlySummaryRow[] }> {
    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);
    const yesterdayStr = addDaysToDateStr(todayStr, -1);
    const { from, to } = getMonthDateRange(query.month);

    const effectiveTo = to < yesterdayStr ? to : yesterdayStr;
    const asOf = effectiveTo >= from ? effectiveTo : addDaysToDateStr(from, -1);

    const userWhere: Prisma.UserWhereInput = {
      dateOfJoining: { lte: toDateOnlyUtc(to) },
      OR: [{ dateOfExit: null }, { dateOfExit: { gte: toDateOnlyUtc(from) } }],
    };

    if (query.department_id) {
      userWhere.departmentId = query.department_id;
    }

    // Strict Manager scoping: ALWAYS limited to direct reports even if another user_id is passed.
    if (actor.role === Role.MANAGER) {
      userWhere.managerId = actor.id;
      if (query.user_id) {
        userWhere.id = query.user_id;
      }
    } else if (query.user_id) {
      userWhere.id = query.user_id;
    }

    const users = await this.prisma.user.findMany({
      where: userWhere,
      select: {
        id: true,
        employeeCode: true,
        name: true,
        department: { select: { id: true, name: true } },
      },
      orderBy: { employeeCode: 'asc' },
    });

    if (users.length === 0) {
      return { month: query.month, asOf, items: [] };
    }

    const rows =
      effectiveTo >= from
        ? await this.prisma.attendance.findMany({
            where: {
              deletedAt: null,
              userId: { in: users.map((u) => u.id) },
              date: {
                gte: toDateOnlyUtc(from),
                lte: toDateOnlyUtc(effectiveTo),
              },
              ...(query.attendance_status
                ? { status: query.attendance_status }
                : {}),
            },
          })
        : [];

    const buckets = new Map<string, MonthlySummaryRow>();
    for (const u of users) {
      buckets.set(u.id, {
        userId: u.id,
        employeeCode: u.employeeCode,
        employeeName: u.name,
        departmentId: u.department?.id ?? null,
        departmentName: u.department?.name ?? 'Unassigned',
        present: 0,
        halfDay: 0,
        absent: 0,
        leave: 0,
        weekoff: 0,
        holiday: 0,
        missedCheckOut: 0,
        workedOnNonWorkingDay: 0,
        totalWorkedMinutes: 0,
        totalWorkedHours: 0,
        attendancePct: 0,
      });
    }

    for (const r of rows) {
      const b = buckets.get(r.userId);
      if (!b) continue;
      b.totalWorkedMinutes += r.workedMinutes;
      if (r.missedCheckOut) b.missedCheckOut++;
      if (r.workedOnNonWorkingDay) b.workedOnNonWorkingDay++;
      switch (r.status) {
        case AttendanceStatus.PRESENT:
          b.present++;
          break;
        case AttendanceStatus.HALF_DAY:
          b.halfDay++;
          break;
        case AttendanceStatus.ABSENT:
          b.absent++;
          break;
        case AttendanceStatus.LEAVE:
          b.leave++;
          break;
        case AttendanceStatus.WEEKOFF:
          b.weekoff++;
          break;
        case AttendanceStatus.HOLIDAY:
          b.holiday++;
          break;
      }
    }

    const items = Array.from(buckets.values()).map((b) => ({
      ...b,
      totalWorkedHours: Math.round((b.totalWorkedMinutes / 60) * 100) / 100,
      attendancePct: computeAttendancePercentage({
        present: b.present,
        halfDay: b.halfDay,
        absent: b.absent,
      }),
    }));

    return { month: query.month, asOf, items };
  }

  async getDepartmentWiseAttendance(
    actor: AuthUser,
    query: {
      from: string;
      to: string;
      department_id?: string;
    },
  ): Promise<{
    from: string;
    to: string;
    asOf: string;
    items: DepartmentWiseRow[];
  }> {
    if (query.to < query.from) {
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
    const span = diffDaysInclusive(query.from, query.to);
    if (span > maxRange) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Date range cannot exceed ${maxRange} days`,
        details: { maxRangeDays: maxRange, requestedDays: span },
      });
    }

    const companyTz = await this.settings.getCompanyTimeZone();
    const yesterdayStr = addDaysToDateStr(getCompanyLocalDate(companyTz), -1);
    const effectiveTo = query.to < yesterdayStr ? query.to : yesterdayStr;
    const asOf =
      effectiveTo >= query.from
        ? effectiveTo
        : addDaysToDateStr(query.from, -1);

    const users = await this.prisma.user.findMany({
      where: {
        dateOfJoining: { lte: toDateOnlyUtc(query.to) },
        OR: [
          { dateOfExit: null },
          { dateOfExit: { gte: toDateOnlyUtc(query.from) } },
        ],
        ...(query.department_id ? { departmentId: query.department_id } : {}),
        ...(actor.role === Role.MANAGER ? { managerId: actor.id } : {}),
      },
      select: {
        id: true,
        department: { select: { id: true, name: true } },
      },
    });

    const deptByUserId = new Map<
      string,
      { id: string | null; name: string }
    >();
    const deptBuckets = new Map<string, DepartmentWiseRow>();

    for (const u of users) {
      const deptId = u.department?.id ?? null;
      const deptName = u.department?.name ?? 'Unassigned';
      const key = deptId ?? '__UNASSIGNED__';
      deptByUserId.set(u.id, { id: deptId, name: deptName });

      const existing = deptBuckets.get(key);
      if (existing) {
        existing.headcount++;
      } else {
        deptBuckets.set(key, {
          departmentId: deptId,
          departmentName: deptName,
          headcount: 1,
          present: 0,
          halfDay: 0,
          absent: 0,
          leave: 0,
          weekoff: 0,
          holiday: 0,
          missedCheckOut: 0,
          workedOnNonWorkingDay: 0,
          totalWorkedMinutes: 0,
          totalWorkedHours: 0,
          attendancePct: 0,
        });
      }
    }

    const rows =
      users.length > 0 && effectiveTo >= query.from
        ? await this.prisma.attendance.findMany({
            where: {
              deletedAt: null,
              userId: { in: users.map((u) => u.id) },
              date: {
                gte: toDateOnlyUtc(query.from),
                lte: toDateOnlyUtc(effectiveTo),
              },
            },
          })
        : [];

    for (const r of rows) {
      const deptInfo = deptByUserId.get(r.userId);
      if (!deptInfo) continue;
      const key = deptInfo.id ?? '__UNASSIGNED__';
      const b = deptBuckets.get(key);
      if (!b) continue;
      b.totalWorkedMinutes += r.workedMinutes;
      if (r.missedCheckOut) b.missedCheckOut++;
      if (r.workedOnNonWorkingDay) b.workedOnNonWorkingDay++;
      switch (r.status) {
        case AttendanceStatus.PRESENT:
          b.present++;
          break;
        case AttendanceStatus.HALF_DAY:
          b.halfDay++;
          break;
        case AttendanceStatus.ABSENT:
          b.absent++;
          break;
        case AttendanceStatus.LEAVE:
          b.leave++;
          break;
        case AttendanceStatus.WEEKOFF:
          b.weekoff++;
          break;
        case AttendanceStatus.HOLIDAY:
          b.holiday++;
          break;
      }
    }

    const items = Array.from(deptBuckets.values())
      .map((b) => ({
        ...b,
        totalWorkedHours: Math.round((b.totalWorkedMinutes / 60) * 100) / 100,
        attendancePct: computeAttendancePercentage({
          present: b.present,
          halfDay: b.halfDay,
          absent: b.absent,
        }),
      }))
      .sort((a, b) => a.departmentName.localeCompare(b.departmentName));

    return { from: query.from, to: query.to, asOf, items };
  }
}
