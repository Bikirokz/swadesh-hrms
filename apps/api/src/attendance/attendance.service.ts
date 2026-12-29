import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  AttendanceSource,
  AttendanceStatus,
  LeaveStatus,
  PayrollAdjustmentKind,
  PayrollRunStatus,
  Prisma,
  Role,
  WeekDay,
  WeekoffStatus,
} from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  classifyWorkedMinutes,
  computeAttendancePercentage,
  computeWorkedMinutes,
  diffDaysInclusive,
  findMatchingLocation,
  getMonthDateRange,
  isWithinEmploymentPeriod,
  resolveCalendarDayClassification,
  toDateOnlyUtc,
  type GeoLocationCandidate,
} from './geofence.util.js';
import {
  PLAY_INTEGRITY_VERIFIER,
  type PlayIntegrityVerifier,
} from './play-integrity.interface.js';
import type {
  AttendanceRecordDto,
  AttendanceSummaryDto,
  CorrectAttendanceDto,
  PunchDto,
  TeamAttendanceQueryDto,
} from './dto/attendance.dto.js';

export interface AttendanceAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

const MAX_CAPTURED_DRIFT_MS = 2 * 60 * 1000;

const ATTENDANCE_INCLUDE = {
  user: {
    select: {
      id: true,
      employeeCode: true,
      name: true,
      department: { select: { id: true, name: true } },
    },
  },
  checkInLocation: { select: { id: true, name: true } },
  checkOutLocation: { select: { id: true, name: true } },
} satisfies Prisma.AttendanceInclude;

type AttendanceWithRelations = Prisma.AttendanceGetPayload<{
  include: typeof ATTENDANCE_INCLUDE;
}>;

@Injectable()
export class AttendanceService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(PLAY_INTEGRITY_VERIFIER)
    private readonly playIntegrity: PlayIntegrityVerifier,
  ) {}

  private serialize(row: AttendanceWithRelations): AttendanceRecordDto {
    return {
      id: row.id,
      userId: row.userId,
      employeeCode: row.user.employeeCode,
      employeeName: row.user.name,
      departmentName: row.user.department?.name ?? null,
      date: row.date.toISOString().slice(0, 10),
      checkInAt: row.checkInAt ? row.checkInAt.toISOString() : null,
      checkInLocationName: row.checkInLocation?.name ?? null,
      checkInDistanceM:
        row.checkInDistanceM !== null
          ? Math.round(row.checkInDistanceM * 100) / 100
          : null,
      checkOutAt: row.checkOutAt ? row.checkOutAt.toISOString() : null,
      checkOutLocationName: row.checkOutLocation?.name ?? null,
      checkOutDistanceM:
        row.checkOutDistanceM !== null
          ? Math.round(row.checkOutDistanceM * 100) / 100
          : null,
      status: row.status,
      workedMinutes: row.workedMinutes,
      missedCheckOut: row.missedCheckOut,
      workedOnNonWorkingDay: row.workedOnNonWorkingDay,
      isMockLocationFlag: row.isMockLocationFlag,
      source: row.source,
    };
  }

  private async getAllowedLocations(userId: string): Promise<GeoLocationCandidate[]> {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        primaryLocation: {
          select: {
            id: true,
            name: true,
            latitude: true,
            longitude: true,
            radiusM: true,
            isActive: true,
            deletedAt: true,
          },
        },
        extraLocations: {
          where: { deletedAt: null },
          select: {
            location: {
              select: {
                id: true,
                name: true,
                latitude: true,
                longitude: true,
                radiusM: true,
                isActive: true,
                deletedAt: true,
              },
            },
          },
        },
      },
    });
    if (!user) return [];

    const byId = new Map<string, GeoLocationCandidate>();
    const pushIfActive = (
      loc: {
        id: string;
        name: string;
        latitude: number;
        longitude: number;
        radiusM: number;
        isActive: boolean;
        deletedAt: Date | null;
      } | null,
    ) => {
      if (loc && loc.isActive && loc.deletedAt === null) {
        byId.set(loc.id, {
          id: loc.id,
          name: loc.name,
          latitude: loc.latitude,
          longitude: loc.longitude,
          radiusM: loc.radiusM,
        });
      }
    };

    pushIfActive(user.primaryLocation);
    for (const extra of user.extraLocations) {
      pushIfActive(extra.location);
    }
    return Array.from(byId.values());
  }

  private async rejectPunch(
    userId: string,
    punchType: 'CHECK_IN' | 'CHECK_OUT',
    reason: string,
    code: string,
    message: string,
    meta: AttendanceAuditMeta,
    details: Record<string, unknown> = {},
    httpStatus: 'forbidden' | 'unprocessable' = 'unprocessable',
  ): Promise<never> {
    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.ATTENDANCE_PUNCH_REJECTED,
      entityType: 'attendance',
      entityId: userId,
      correlationId: meta.correlationId,
      after: { punchType, reason, ...details },
      ip: meta.ip,
      device: meta.device,
    });
    if (httpStatus === 'forbidden') {
      throw new ForbiddenException({ code, message, details });
    }
    throw new UnprocessableEntityException({ code, message, details });
  }

  private async verifyPunch(
    userId: string,
    punchType: 'CHECK_IN' | 'CHECK_OUT',
    dto: PunchDto,
    meta: AttendanceAuditMeta,
  ): Promise<{
    serverNow: Date;
    localDateStr: string;
    localDate: Date;
    source: AttendanceSource;
    matchedLocation: GeoLocationCandidate & { distanceM: number };
    fullDayMinutes: number;
    halfDayMinutes: number;
    companyDefaultWeeklyOffDay: WeekDay;
    userDefaultWeeklyOffDay: WeekDay | null;
    primaryLocationId: string;
  }> {
    const serverNow = new Date();
    const [
      companyTz,
      maxAccuracyM,
      allowWeb,
      requirePlayIntegrity,
      fullDayMinutes,
      halfDayMinutes,
      defaultOffRaw,
    ] = await Promise.all([
      this.settings.getCompanyTimeZone(),
      this.settings.getNumber(SETTING_KEYS.MAX_ACCURACY_M, 50),
      this.settings.getValue<boolean>(SETTING_KEYS.ALLOW_WEB_ATTENDANCE, true),
      this.settings.getValue<boolean>(SETTING_KEYS.REQUIRE_PLAY_INTEGRITY, false),
      this.settings.getNumber(SETTING_KEYS.FULL_DAY_MINUTES, 480),
      this.settings.getNumber(SETTING_KEYS.HALF_DAY_MINUTES, 240),
      this.settings.getString(SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY, 'SUNDAY'),
    ]);

    const companyDefaultWeeklyOffDay = (
      Object.values(WeekDay).includes(defaultOffRaw.toUpperCase() as WeekDay)
        ? defaultOffRaw.toUpperCase()
        : WeekDay.SUNDAY
    ) as WeekDay;

    const localDateStr = getCompanyLocalDate(companyTz, serverNow);
    const localDate = toDateOnlyUtc(localDateStr);
    const source =
      dto.source === 'WEB' ? AttendanceSource.WEB : AttendanceSource.APP;

    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        locationConsentAt: true,
        dateOfJoining: true,
        dateOfExit: true,
        defaultWeeklyOffDay: true,
        primaryLocationId: true,
      },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    if (!user.locationConsentAt) {
      await this.rejectPunch(
        userId,
        punchType,
        'LOCATION_CONSENT_REQUIRED',
        ERROR_CODES.FORBIDDEN,
        'Location consent must be accepted before marking attendance',
        meta,
        {},
        'forbidden',
      );
    }

    if (source === AttendanceSource.WEB && !allowWeb) {
      await this.rejectPunch(
        userId,
        punchType,
        'WEB_ATTENDANCE_DISABLED',
        ERROR_CODES.FORBIDDEN,
        'Web attendance is disabled by administrator settings',
        meta,
        {},
        'forbidden',
      );
    }

    if (
      !isWithinEmploymentPeriod(
        localDateStr,
        user.dateOfJoining,
        user.dateOfExit,
      )
    ) {
      await this.rejectPunch(
        userId,
        punchType,
        'NOT_EMPLOYED_ON_DATE',
        ERROR_CODES.NOT_EMPLOYED_ON_DATE,
        'Cannot mark attendance outside your employment period',
        meta,
        {
          date: localDateStr,
          dateOfJoining: user.dateOfJoining.toISOString().slice(0, 10),
          dateOfExit: user.dateOfExit
            ? user.dateOfExit.toISOString().slice(0, 10)
            : null,
        },
      );
    }

    if (requirePlayIntegrity && source === AttendanceSource.APP) {
      const pi = await this.playIntegrity.verify(
        dto.play_integrity_token,
        dto.device_id,
      );
      if (!pi.valid) {
        await this.rejectPunch(
          userId,
          punchType,
          'PLAY_INTEGRITY_FAILED',
          ERROR_CODES.LOCATION_VERIFICATION_FAILED,
          pi.reason ?? 'Device integrity verification failed',
          meta,
          {},
          'forbidden',
        );
      }
    }

    if (dto.is_mock) {
      await this.rejectPunch(
        userId,
        punchType,
        'MOCK_LOCATION',
        ERROR_CODES.LOCATION_VERIFICATION_FAILED,
        'Mock location detected. Disable mock GPS apps and try again.',
        meta,
        { isMock: true },
      );
    }

    if (dto.accuracy_m < 0 || dto.accuracy_m > maxAccuracyM) {
      await this.rejectPunch(
        userId,
        punchType,
        'LOW_ACCURACY',
        ERROR_CODES.LOCATION_VERIFICATION_FAILED,
        `Location not accurate, try again (accuracy ${Math.round(dto.accuracy_m)} m > ${maxAccuracyM} m)`,
        meta,
        { accuracyM: dto.accuracy_m, maxAccuracyM },
      );
    }

    const capturedMs = Date.parse(dto.captured_at);
    if (
      Number.isNaN(capturedMs) ||
      Math.abs(serverNow.getTime() - capturedMs) > MAX_CAPTURED_DRIFT_MS
    ) {
      await this.rejectPunch(
        userId,
        punchType,
        'STALE_LOCATION',
        ERROR_CODES.LOCATION_VERIFICATION_FAILED,
        'Location reading expired. Please capture a fresh GPS fix.',
        meta,
        { maxDriftSeconds: 120 },
      );
    }

    const allowedLocations = await this.getAllowedLocations(userId);
    const match = findMatchingLocation(dto.lat, dto.lng, allowedLocations);
    if (!match.matched) {
      const distanceM = match.nearest
        ? Math.round(match.nearest.distanceM)
        : null;
      await this.rejectPunch(
        userId,
        punchType,
        'OUTSIDE_GEOFENCE',
        ERROR_CODES.LOCATION_VERIFICATION_FAILED,
        match.nearest
          ? `Outside allowed range of ${match.nearest.name} (${distanceM} m away, allowed ${match.nearest.radiusM} m)`
          : 'No active office location is assigned to your profile',
        meta,
        {
          distanceM,
          nearestLocationName: match.nearest?.name ?? null,
          radiusM: match.nearest?.radiusM ?? null,
        },
      );
    }

    return {
      serverNow,
      localDateStr,
      localDate,
      source,
      matchedLocation: match.matched!,
      fullDayMinutes,
      halfDayMinutes,
      companyDefaultWeeklyOffDay,
      userDefaultWeeklyOffDay: user.defaultWeeklyOffDay,
      primaryLocationId: user.primaryLocationId,
    };
  }

  private async getCalendarClassificationForUser(
    userId: string,
    primaryLocationId: string,
    localDate: Date,
    localDateStr: string,
    userDefaultWeeklyOffDay: WeekDay | null,
    companyDefaultWeeklyOffDay: WeekDay,
  ): Promise<AttendanceStatus | null> {
    const [holiday, swappedOff, swappedOut, fullLeave] = await Promise.all([
      this.prisma.holiday.findFirst({
        where: {
          date: localDate,
          deletedAt: null,
          OR: [{ locationId: null }, { locationId: primaryLocationId }],
        },
        select: { id: true },
      }),
      this.prisma.weekoffAssignment.findFirst({
        where: { userId, date: localDate, deletedAt: null },
        select: { id: true },
      }),
      this.prisma.weekoffRequest.findFirst({
        where: {
          userId,
          replacesDate: localDate,
          status: WeekoffStatus.APPROVED,
          deletedAt: null,
        },
        select: { id: true },
      }),
      this.prisma.leaveRequest.findFirst({
        where: {
          userId,
          status: LeaveStatus.APPROVED,
          isHalfDay: false,
          deletedAt: null,
          fromDate: { lte: localDate },
          toDate: { gte: localDate },
        },
        select: { id: true },
      }),
    ]);

    return resolveCalendarDayClassification({
      dateStr: localDateStr,
      isHoliday: Boolean(holiday),
      isSwappedWeekoffDate: Boolean(swappedOff),
      isSwappedOutBaselineDate: Boolean(swappedOut),
      userDefaultWeeklyOffDay,
      companyDefaultWeeklyOffDay,
      isApprovedFullDayLeave: Boolean(fullLeave),
    });
  }

  async checkIn(userId: string, dto: PunchDto, meta: AttendanceAuditMeta) {
    const v = await this.verifyPunch(userId, 'CHECK_IN', dto, meta);
    const nonWorkingStatus = await this.getCalendarClassificationForUser(
      userId,
      v.primaryLocationId,
      v.localDate,
      v.localDateStr,
      v.userDefaultWeeklyOffDay,
      v.companyDefaultWeeklyOffDay,
    );

    try {
      const saved = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.attendance.findUnique({
          where: { userId_date: { userId, date: v.localDate } },
        });
        if (existing?.checkInAt) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT,
            message: 'You have already checked in today',
            details: {},
          });
        }

        const data = {
          checkInAt: v.serverNow,
          checkInLat: dto.lat,
          checkInLng: dto.lng,
          checkInAccuracyM: dto.accuracy_m,
          checkInLocationId: v.matchedLocation.id,
          checkInDistanceM: v.matchedLocation.distanceM,
          status: nonWorkingStatus ?? AttendanceStatus.PRESENT,
          workedOnNonWorkingDay: Boolean(nonWorkingStatus),
          isMockLocationFlag: false,
          deviceId: dto.device_id ?? null,
          source: v.source,
        };

        const row = existing
          ? await tx.attendance.update({
              where: { id: existing.id },
              data,
              include: ATTENDANCE_INCLUDE,
            })
          : await tx.attendance.create({
              data: {
                userId,
                date: v.localDate,
                ...data,
              },
              include: ATTENDANCE_INCLUDE,
            });

        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.ATTENDANCE_CHECK_IN,
            entityType: 'attendance',
            entityId: row.id,
            correlationId: meta.correlationId,
            after: {
              date: v.localDateStr,
              checkInAt: v.serverNow.toISOString(),
              locationName: v.matchedLocation.name,
              distanceM: Math.round(v.matchedLocation.distanceM * 100) / 100,
              status: row.status,
              workedOnNonWorkingDay: row.workedOnNonWorkingDay,
              source: v.source,
            },
            ip: meta.ip,
            device: dto.device_id ?? meta.device,
          },
          tx,
        );

        return row;
      });

      return this.serialize(saved);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'You have already checked in today',
          details: {},
        });
      }
      throw err;
    }
  }

  async checkOut(userId: string, dto: PunchDto, meta: AttendanceAuditMeta) {
    const v = await this.verifyPunch(userId, 'CHECK_OUT', dto, meta);

    const saved = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.attendance.findUnique({
        where: { userId_date: { userId, date: v.localDate } },
      });
      if (!existing || !existing.checkInAt) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Check-in required before check-out on the same day',
          details: {},
        });
      }
      if (existing.checkOutAt) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'You have already checked out today',
          details: {},
        });
      }

      const workedMinutes = computeWorkedMinutes(
        existing.checkInAt,
        v.serverNow,
      );
      const nextStatus = existing.workedOnNonWorkingDay
        ? existing.status
        : classifyWorkedMinutes(
            workedMinutes,
            v.fullDayMinutes,
            v.halfDayMinutes,
          );

      const row = await tx.attendance.update({
        where: { id: existing.id },
        data: {
          checkOutAt: v.serverNow,
          checkOutLat: dto.lat,
          checkOutLng: dto.lng,
          checkOutAccuracyM: dto.accuracy_m,
          checkOutLocationId: v.matchedLocation.id,
          checkOutDistanceM: v.matchedLocation.distanceM,
          workedMinutes,
          missedCheckOut: false,
          status: nextStatus,
        },
        include: ATTENDANCE_INCLUDE,
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.ATTENDANCE_CHECK_OUT,
          entityType: 'attendance',
          entityId: row.id,
          correlationId: meta.correlationId,
          after: {
            date: v.localDateStr,
            checkOutAt: v.serverNow.toISOString(),
            locationName: v.matchedLocation.name,
            distanceM: Math.round(v.matchedLocation.distanceM * 100) / 100,
            workedMinutes,
            status: nextStatus,
            source: v.source,
          },
          ip: meta.ip,
          device: dto.device_id ?? meta.device,
        },
        tx,
      );

      return row;
    });

    return this.serialize(saved);
  }

  async getToday(userId: string) {
    const [companyTz, maxAccuracyM, allowWeb, user, allowedLocations] =
      await Promise.all([
        this.settings.getCompanyTimeZone(),
        this.settings.getNumber(SETTING_KEYS.MAX_ACCURACY_M, 50),
        this.settings.getValue<boolean>(SETTING_KEYS.ALLOW_WEB_ATTENDANCE, true),
        this.prisma.user.findFirst({
          where: { id: userId, deletedAt: null },
          select: { locationConsentAt: true },
        }),
        this.getAllowedLocations(userId),
      ]);
    const serverNow = new Date();
    const todayStr = getCompanyLocalDate(companyTz, serverNow);
    const todayDate = toDateOnlyUtc(todayStr);

    const record = await this.prisma.attendance.findUnique({
      where: { userId_date: { userId, date: todayDate } },
      include: ATTENDANCE_INCLUDE,
    });

    return {
      date: todayStr,
      serverTime: serverNow.toISOString(),
      consentRequired: !user?.locationConsentAt,
      webAttendanceAllowed: allowWeb,
      maxAccuracyM,
      allowedLocations,
      record: record ? this.serialize(record) : null,
    };
  }

  async listOwn(userId: string, from: string, to: string) {
    await this.assertValidRange(from, to);
    const rows = await this.prisma.attendance.findMany({
      where: {
        userId,
        deletedAt: null,
        date: { gte: toDateOnlyUtc(from), lte: toDateOnlyUtc(to) },
      },
      include: ATTENDANCE_INCLUDE,
      orderBy: { date: 'asc' },
    });
    return { items: rows.map((r) => this.serialize(r)) };
  }

  async getOwnSummary(userId: string, month: string): Promise<AttendanceSummaryDto> {
    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);
    const { from, to } = getMonthDateRange(month);
    const rows = await this.prisma.attendance.findMany({
      where: {
        userId,
        deletedAt: null,
        date: { gte: toDateOnlyUtc(from), lte: toDateOnlyUtc(to) },
      },
    });

    let present = 0;
    let halfDay = 0;
    let absent = 0;
    let leave = 0;
    let weekoff = 0;
    let holiday = 0;
    let missedCheckOut = 0;
    let workedOnNonWorkingDay = 0;
    let totalWorkedMinutes = 0;

    for (const r of rows) {
      totalWorkedMinutes += r.workedMinutes;
      if (r.missedCheckOut) missedCheckOut++;
      if (r.workedOnNonWorkingDay) workedOnNonWorkingDay++;
      switch (r.status) {
        case AttendanceStatus.PRESENT:
          present++;
          break;
        case AttendanceStatus.HALF_DAY:
          halfDay++;
          break;
        case AttendanceStatus.ABSENT:
          absent++;
          break;
        case AttendanceStatus.LEAVE:
          leave++;
          break;
        case AttendanceStatus.WEEKOFF:
          weekoff++;
          break;
        case AttendanceStatus.HOLIDAY:
          holiday++;
          break;
      }
    }

    return {
      month,
      asOf: todayStr,
      present,
      halfDay,
      absent,
      leave,
      weekoff,
      holiday,
      missedCheckOut,
      workedOnNonWorkingDay,
      totalWorkedMinutes,
      totalWorkedHours: Math.round((totalWorkedMinutes / 60) * 100) / 100,
      attendancePct: computeAttendancePercentage({ present, halfDay, absent }),
    };
  }

  async listTeam(actor: AuthUser, query: TeamAttendanceQueryDto) {
    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);
    const from = query.date ?? query.from ?? todayStr;
    const to = query.date ?? query.to ?? from;
    await this.assertValidRange(from, to);

    const userFilter: Prisma.UserWhereInput = { deletedAt: null };
    if (query.department_id) userFilter.departmentId = query.department_id;

    if (actor.role === Role.MANAGER) {
      if (query.user_id) {
        const direct = await this.prisma.user.findFirst({
          where: { id: query.user_id, managerId: actor.id, deletedAt: null },
          select: { id: true },
        });
        if (!direct) {
          throw new ForbiddenException({
            code: ERROR_CODES.FORBIDDEN,
            message: 'You can only view attendance for your direct reports',
            details: {},
          });
        }
        userFilter.id = query.user_id;
      } else {
        userFilter.managerId = actor.id;
      }
    } else if (query.user_id) {
      userFilter.id = query.user_id;
    }

    const where: Prisma.AttendanceWhereInput = {
      deletedAt: null,
      date: { gte: toDateOnlyUtc(from), lte: toDateOnlyUtc(to) },
      user: userFilter,
      ...(query.status ? { status: query.status } : {}),
    };

    const rows = await this.prisma.attendance.findMany({
      where,
      include: ATTENDANCE_INCLUDE,
      orderBy: [{ date: 'desc' }, { user: { employeeCode: 'asc' } }],
      take: 1000,
    });

    return { items: rows.map((r) => this.serialize(r)) };
  }

  async correctAttendance(
    id: string,
    dto: CorrectAttendanceDto,
    meta: AttendanceAuditMeta,
  ) {
    const [companyTz, fullDayMinutes, halfDayMinutes] = await Promise.all([
      this.settings.getCompanyTimeZone(),
      this.settings.getNumber(SETTING_KEYS.FULL_DAY_MINUTES, 480),
      this.settings.getNumber(SETTING_KEYS.HALF_DAY_MINUTES, 240),
    ]);

    const existing = await this.prisma.attendance.findFirst({
      where: { id, deletedAt: null },
      include: ATTENDANCE_INCLUDE,
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Attendance record not found',
        details: {},
      });
    }

    const rowDateStr = existing.date.toISOString().slice(0, 10);
    const nextCheckIn =
      dto.check_in_at !== undefined
        ? dto.check_in_at
          ? new Date(dto.check_in_at)
          : null
        : existing.checkInAt;
    const nextCheckOut =
      dto.check_out_at !== undefined
        ? dto.check_out_at
          ? new Date(dto.check_out_at)
          : null
        : existing.checkOutAt;

    if (
      nextCheckIn &&
      getCompanyLocalDate(companyTz, nextCheckIn) !== rowDateStr
    ) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `check_in_at must fall on ${rowDateStr} (${companyTz})`,
        details: { field: 'check_in_at' },
      });
    }
    if (
      nextCheckOut &&
      getCompanyLocalDate(companyTz, nextCheckOut) !== rowDateStr
    ) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `check_out_at must fall on ${rowDateStr} (${companyTz})`,
        details: { field: 'check_out_at' },
      });
    }
    if (nextCheckIn && nextCheckOut && nextCheckOut < nextCheckIn) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'check_out_at cannot be earlier than check_in_at',
        details: { field: 'check_out_at' },
      });
    }

    const workedMinutes =
      nextCheckIn && nextCheckOut
        ? computeWorkedMinutes(nextCheckIn, nextCheckOut)
        : 0;
    const missedCheckOut = Boolean(nextCheckIn && !nextCheckOut);

    let nextStatus = dto.status ?? existing.status;
    if (!dto.status) {
      if (existing.workedOnNonWorkingDay) {
        nextStatus = existing.status;
      } else if (nextCheckIn && nextCheckOut) {
        nextStatus = classifyWorkedMinutes(
          workedMinutes,
          fullDayMinutes,
          halfDayMinutes,
        );
      } else if (missedCheckOut) {
        nextStatus = AttendanceStatus.HALF_DAY;
      }
    }

    const [year, month] = rowDateStr.split('-').map(Number);

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.attendance.update({
        where: { id },
        data: {
          checkInAt: nextCheckIn,
          checkOutAt: nextCheckOut,
          workedMinutes,
          missedCheckOut,
          status: nextStatus,
          source: AttendanceSource.ADMIN_CORRECTION,
        },
        include: ATTENDANCE_INCLUDE,
      });

      // Locked payroll safeguard: never mutate a locked run; record a pending adjustment marker.
      const lockedRun = await tx.payrollRun.findFirst({
        where: {
          year,
          month,
          status: { in: [PayrollRunStatus.LOCKED, PayrollRunStatus.PUBLISHED] },
          deletedAt: null,
        },
        select: { id: true },
      });

      let lockedPayrollAdjustmentCreated = false;
      if (lockedRun) {
        await tx.payrollAdjustment.create({
          data: {
            userId: existing.userId,
            sourceRunId: lockedRun.id,
            kind: PayrollAdjustmentKind.PAID_DAYS,
            amount: BigInt(0),
            paidDaysDelta: 0,
            reason: `Pending post-lock attendance correction (${rowDateStr}): ${dto.reason.trim()}`,
            createdBy: meta.actorId,
          },
        });
        lockedPayrollAdjustmentCreated = true;
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.ATTENDANCE_CORRECTED,
          entityType: 'attendance',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            date: rowDateStr,
            checkInAt: existing.checkInAt?.toISOString() ?? null,
            checkOutAt: existing.checkOutAt?.toISOString() ?? null,
            workedMinutes: existing.workedMinutes,
            missedCheckOut: existing.missedCheckOut,
            status: existing.status,
            source: existing.source,
          },
          after: {
            date: rowDateStr,
            checkInAt: saved.checkInAt?.toISOString() ?? null,
            checkOutAt: saved.checkOutAt?.toISOString() ?? null,
            workedMinutes: saved.workedMinutes,
            missedCheckOut: saved.missedCheckOut,
            status: saved.status,
            source: saved.source,
            reason: dto.reason.trim(),
            lockedPayrollAdjustmentCreated,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return { saved, lockedPayrollAdjustmentCreated };
    });

    return {
      ...this.serialize(updated.saved),
      lockedPayrollAdjustmentCreated: updated.lockedPayrollAdjustmentCreated,
    };
  }

  private async assertValidRange(from: string, to: string): Promise<void> {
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
  }
}
