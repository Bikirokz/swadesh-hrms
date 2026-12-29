import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ApprovalDecision,
  ApprovalEntityType,
  AttendanceSource,
  AttendanceStatus,
  LeaveStatus,
  PayrollAdjustmentKind,
  PayrollRunStatus,
  Prisma,
  Role,
  UserStatus,
  WeekDay,
  WeekoffStatus,
} from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  ApprovalsService,
  type ApprovalAuditMeta,
} from '../approvals/approvals.service.js';
import { computeAgeing, formatPendingLabel } from '../approvals/ageing.util.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  classifyWorkedMinutes,
  isWithinEmploymentPeriod,
  resolveCalendarDayClassification,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';
import {
  getBaselineOffDateInWeek,
  getMondayWeekStart,
  isNoticeSatisfied,
} from './weekoff.util.js';
import type {
  CreateWeekoffRequestDto,
  ListWeekoffQueryDto,
} from './dto/weekoff.dto.js';

@Injectable()
export class WeekoffService implements OnModuleInit {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ApprovalsService) private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit(): void {
    this.approvals.registerHandler(ApprovalEntityType.WEEKOFF, {
      onApprove: async (tx, entityId, approverId, meta) => {
        await this.handleApproved(tx, entityId, approverId, meta);
      },
      onReject: async (tx, entityId, _approverId, comment, meta) => {
        await tx.weekoffRequest.update({
          where: { id: entityId },
          data: { status: WeekoffStatus.REJECTED },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.WEEKOFF_REQUEST_REJECTED,
            entityType: 'weekoff_request',
            entityId,
            correlationId: meta.correlationId,
            after: { status: WeekoffStatus.REJECTED, comment },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      },
      getSummaries: async (entityIds) => {
        const rows = await this.prisma.weekoffRequest.findMany({
          where: { id: { in: entityIds }, deletedAt: null },
          // SAFE fields only: NEVER expose reason!
          select: {
            id: true,
            weekStartDate: true,
            weekoffDate: true,
            replacesDate: true,
            status: true,
          },
        });
        const map = new Map<string, Record<string, unknown>>();
        for (const r of rows) {
          map.set(r.id, {
            weekStartDate: r.weekStartDate.toISOString().slice(0, 10),
            weekoffDate: r.weekoffDate.toISOString().slice(0, 10),
            replacesDate: r.replacesDate.toISOString().slice(0, 10),
            status: r.status,
          });
        }
        return map;
      },
    });
  }

  private async getPolicySettings() {
    const [
      companyTz,
      defaultOffRaw,
      weeklyOffsPerWeek,
      minNoticeDays,
      fullDayMinutes,
      halfDayMinutes,
    ] = await Promise.all([
      this.settings.getCompanyTimeZone(),
      this.settings.getString(SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY, 'SUNDAY'),
      this.settings.getNumber(SETTING_KEYS.WEEKLY_OFFS_PER_WEEK, 1),
      this.settings.getNumber(SETTING_KEYS.MIN_NOTICE_DAYS, 1),
      this.settings.getNumber(SETTING_KEYS.FULL_DAY_MINUTES, 480),
      this.settings.getNumber(SETTING_KEYS.HALF_DAY_MINUTES, 240),
    ]);
    const companyDefaultWeeklyOffDay = (
      Object.values(WeekDay).includes(defaultOffRaw.toUpperCase() as WeekDay)
        ? defaultOffRaw.toUpperCase()
        : WeekDay.SUNDAY
    ) as WeekDay;

    return {
      companyTz,
      companyDefaultWeeklyOffDay,
      weeklyOffsPerWeek,
      minNoticeDays,
      fullDayMinutes,
      halfDayMinutes,
    };
  }

  private async resolveCalendarStatusTx(
    tx: Prisma.TransactionClient,
    opts: {
      userId: string;
      primaryLocationId: string;
      userDefaultWeeklyOffDay: WeekDay | null;
      companyDefaultWeeklyOffDay: WeekDay;
      dateStr: string;
    },
  ): Promise<AttendanceStatus | null> {
    const d = toDateOnlyUtc(opts.dateStr);
    const [holiday, swapAssign, swapOut, fullLeave] = await Promise.all([
      tx.holiday.findFirst({
        where: {
          date: d,
          deletedAt: null,
          OR: [{ locationId: null }, { locationId: opts.primaryLocationId }],
        },
        select: { id: true },
      }),
      tx.weekoffAssignment.findFirst({
        where: { userId: opts.userId, date: d, deletedAt: null },
        select: { id: true },
      }),
      tx.weekoffRequest.findFirst({
        where: {
          userId: opts.userId,
          replacesDate: d,
          status: WeekoffStatus.APPROVED,
          deletedAt: null,
        },
        select: { id: true },
      }),
      tx.leaveRequest.findFirst({
        where: {
          userId: opts.userId,
          status: LeaveStatus.APPROVED,
          isHalfDay: false,
          deletedAt: null,
          fromDate: { lte: d },
          toDate: { gte: d },
        },
        select: { id: true },
      }),
    ]);

    return resolveCalendarDayClassification({
      dateStr: opts.dateStr,
      isHoliday: Boolean(holiday),
      isSwappedWeekoffDate: Boolean(swapAssign),
      isSwappedOutBaselineDate: Boolean(swapOut),
      userDefaultWeeklyOffDay: opts.userDefaultWeeklyOffDay,
      companyDefaultWeeklyOffDay: opts.companyDefaultWeeklyOffDay,
      isApprovedFullDayLeave: Boolean(fullLeave),
    });
  }

  private async ensureLockedPayrollMarker(
    tx: Prisma.TransactionClient,
    userId: string,
    dateStrs: string[],
    reason: string,
    actorId: string,
  ): Promise<boolean> {
    const months = new Set(dateStrs.map((d) => d.slice(0, 7)));
    let created = false;
    for (const ym of months) {
      const [year, month] = ym.split('-').map(Number);
      const lockedRun = await tx.payrollRun.findFirst({
        where: {
          year,
          month,
          status: { in: [PayrollRunStatus.LOCKED, PayrollRunStatus.PUBLISHED] },
          deletedAt: null,
        },
        select: { id: true },
      });
      if (lockedRun) {
        await tx.payrollAdjustment.create({
          data: {
            userId,
            sourceRunId: lockedRun.id,
            kind: PayrollAdjustmentKind.PAID_DAYS,
            amount: BigInt(0),
            paidDaysDelta: 0,
            reason,
            createdBy: actorId,
          },
        });
        created = true;
      }
    }
    return created;
  }

  private async handleApproved(
    tx: Prisma.TransactionClient,
    requestId: string,
    approverId: string,
    meta: ApprovalAuditMeta,
  ): Promise<void> {
    const req = await tx.weekoffRequest.findUniqueOrThrow({
      where: { id: requestId },
      include: {
        user: {
          select: {
            id: true,
            primaryLocationId: true,
            defaultWeeklyOffDay: true,
          },
        },
      },
    });
    const policy = await this.getPolicySettings();
    const todayStr = getCompanyLocalDate(policy.companyTz);
    const weekoffStr = req.weekoffDate.toISOString().slice(0, 10);
    const replacesStr = req.replacesDate.toISOString().slice(0, 10);

    await tx.weekoffRequest.update({
      where: { id: requestId },
      data: { status: WeekoffStatus.APPROVED },
    });

    // Upsert handles re-applying the same date after a prior revoke (UNIQUE(user_id, date)).
    await tx.weekoffAssignment.upsert({
      where: {
        userId_date: { userId: req.userId, date: req.weekoffDate },
      },
      create: {
        userId: req.userId,
        date: req.weekoffDate,
        sourceRequestId: requestId,
        deletedAt: null,
      },
      update: {
        sourceRequestId: requestId,
        deletedAt: null,
      },
    });

    const skippedAdminCorrectionDates: string[] = [];

    // 1. Reclassify weekoff_date (source = AttendanceSource.APP for synthetic rows; NEVER ADMIN_CORRECTION)
    const weekoffCalendar = await this.resolveCalendarStatusTx(tx, {
      userId: req.userId,
      primaryLocationId: req.user.primaryLocationId,
      userDefaultWeeklyOffDay: req.user.defaultWeeklyOffDay,
      companyDefaultWeeklyOffDay: policy.companyDefaultWeeklyOffDay,
      dateStr: weekoffStr,
    });
    const existingOff = await tx.attendance.findUnique({
      where: { userId_date: { userId: req.userId, date: req.weekoffDate } },
    });
    const targetOffStatus = weekoffCalendar ?? AttendanceStatus.WEEKOFF;
    if (!existingOff) {
      await tx.attendance.create({
        data: {
          userId: req.userId,
          date: req.weekoffDate,
          status: targetOffStatus,
          workedMinutes: 0,
          missedCheckOut: false,
          workedOnNonWorkingDay: false,
          source: AttendanceSource.APP,
        },
      });
    } else if (existingOff.source === AttendanceSource.ADMIN_CORRECTION) {
      skippedAdminCorrectionDates.push(weekoffStr);
    } else if (existingOff.checkInAt) {
      await tx.attendance.update({
        where: { id: existingOff.id },
        data: {
          status: targetOffStatus,
          workedOnNonWorkingDay: true,
        },
      });
    } else {
      await tx.attendance.update({
        where: { id: existingOff.id },
        data: {
          status: targetOffStatus,
          missedCheckOut: false,
          workedOnNonWorkingDay: false,
        },
      });
    }

    // 2. Reclassify replaces_date (baseline off becomes working day)
    const replacesCalendar = await this.resolveCalendarStatusTx(tx, {
      userId: req.userId,
      primaryLocationId: req.user.primaryLocationId,
      userDefaultWeeklyOffDay: req.user.defaultWeeklyOffDay,
      companyDefaultWeeklyOffDay: policy.companyDefaultWeeklyOffDay,
      dateStr: replacesStr,
    });
    const existingRep = await tx.attendance.findUnique({
      where: { userId_date: { userId: req.userId, date: req.replacesDate } },
    });
    if (existingRep) {
      if (existingRep.source === AttendanceSource.ADMIN_CORRECTION) {
        skippedAdminCorrectionDates.push(replacesStr);
      } else if (existingRep.checkInAt) {
        if (replacesCalendar !== null) {
          await tx.attendance.update({
            where: { id: existingRep.id },
            data: {
              status: replacesCalendar,
              workedOnNonWorkingDay: true,
            },
          });
        } else {
          const nextStatus = existingRep.checkOutAt
            ? classifyWorkedMinutes(
                existingRep.workedMinutes,
                policy.fullDayMinutes,
                policy.halfDayMinutes,
              )
            : AttendanceStatus.HALF_DAY;
          await tx.attendance.update({
            where: { id: existingRep.id },
            data: {
              status: nextStatus,
              workedOnNonWorkingDay: false,
            },
          });
        }
      } else if (existingRep.status === AttendanceStatus.WEEKOFF) {
        if (replacesCalendar !== null) {
          await tx.attendance.update({
            where: { id: existingRep.id },
            data: { status: replacesCalendar, missedCheckOut: false },
          });
        } else if (replacesStr >= todayStr) {
          await tx.attendance.delete({ where: { id: existingRep.id } });
        } else {
          await tx.attendance.update({
            where: { id: existingRep.id },
            data: { status: AttendanceStatus.ABSENT, missedCheckOut: false },
          });
        }
      }
    }

    const lockedPayrollAdjustmentCreated = await this.ensureLockedPayrollMarker(
      tx,
      req.userId,
      [weekoffStr, replacesStr],
      `Pending post-lock approved week-off swap (${replacesStr} -> ${weekoffStr})`,
      approverId,
    );

    await this.audit.log(
      {
        actorId: meta.actorId,
        action: AUDIT_ACTIONS.WEEKOFF_REQUEST_APPROVED,
        entityType: 'weekoff_request',
        entityId: requestId,
        correlationId: meta.correlationId,
        after: {
          status: WeekoffStatus.APPROVED,
          weekoffDate: weekoffStr,
          replacesDate: replacesStr,
          skippedAdminCorrectionDates,
          lockedPayrollAdjustmentCreated,
        },
        ip: meta.ip,
        device: meta.device,
      },
      tx,
    );
  }

  async getContext(actor: AuthUser, weekStartParam?: string) {
    const policy = await this.getPolicySettings();
    const todayStr = getCompanyLocalDate(policy.companyTz);
    const earliestEligibleDate = addDaysToDateStr(
      todayStr,
      Math.max(0, policy.minNoticeDays),
    );
    const user = await this.prisma.user.findFirst({
      where: { id: actor.id, deletedAt: null },
      select: {
        id: true,
        primaryLocationId: true,
        defaultWeeklyOffDay: true,
        dateOfJoining: true,
        dateOfExit: true,
      },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const baselineDay =
      user.defaultWeeklyOffDay ?? policy.companyDefaultWeeklyOffDay;
    const baseDate =
      weekStartParam && /^\d{4}-\d{2}-\d{2}$/.test(weekStartParam)
        ? weekStartParam
        : todayStr;
    const weekStartDate = getMondayWeekStart(baseDate);
    const weekEndDate = addDaysToDateStr(weekStartDate, 6);
    const replacesDate = getBaselineOffDateInWeek(weekStartDate, baselineDay);

    const [holidays, leaves, activeReq] = await Promise.all([
      this.prisma.holiday.findMany({
        where: {
          deletedAt: null,
          date: { gte: toDateOnlyUtc(weekStartDate), lte: toDateOnlyUtc(weekEndDate) },
          OR: [{ locationId: null }, { locationId: user.primaryLocationId }],
        },
        select: { date: true, name: true },
      }),
      this.prisma.leaveRequest.findMany({
        where: {
          userId: actor.id,
          deletedAt: null,
          status: {
            in: [
              LeaveStatus.APPROVED,
              LeaveStatus.PENDING_MANAGER,
              LeaveStatus.PENDING_HR,
            ],
          },
          fromDate: { lte: toDateOnlyUtc(weekEndDate) },
          toDate: { gte: toDateOnlyUtc(weekStartDate) },
        },
        select: { fromDate: true, toDate: true, status: true },
      }),
      this.prisma.weekoffRequest.findFirst({
        where: {
          userId: actor.id,
          weekStartDate: toDateOnlyUtc(weekStartDate),
          status: { in: [WeekoffStatus.PENDING_HR, WeekoffStatus.APPROVED] },
          deletedAt: null,
        },
        select: {
          id: true,
          weekoffDate: true,
          replacesDate: true,
          status: true,
        },
      }),
    ]);

    const holidayMap = new Map(
      holidays.map((h) => [h.date.toISOString().slice(0, 10), h.name]),
    );
    const days = [];
    for (let i = 0; i < 7; i++) {
      const dateStr = addDaysToDateStr(weekStartDate, i);
      const isHoliday = holidayMap.has(dateStr);
      const isLeave = leaves.some((l) => {
        const f = l.fromDate.toISOString().slice(0, 10);
        const t = l.toDate.toISOString().slice(0, 10);
        return dateStr >= f && dateStr <= t;
      });
      const isBaselineOff = dateStr === replacesDate;
      const inEmployment = isWithinEmploymentPeriod(
        dateStr,
        user.dateOfJoining,
        user.dateOfExit,
      );
      const noticeOk = isNoticeSatisfied(
        dateStr,
        todayStr,
        policy.minNoticeDays,
      );
      const eligible =
        !activeReq &&
        !isBaselineOff &&
        !isHoliday &&
        !isLeave &&
        inEmployment &&
        noticeOk;
      days.push({
        date: dateStr,
        isBaselineOff,
        isHoliday,
        holidayName: holidayMap.get(dateStr) ?? null,
        isLeave,
        noticeOk,
        inEmployment,
        eligible,
      });
    }

    return {
      baselineDay,
      minNoticeDays: policy.minNoticeDays,
      weeklyOffsPerWeek: policy.weeklyOffsPerWeek,
      today: todayStr,
      earliestEligibleDate,
      weekStartDate,
      weekEndDate,
      replacesDate,
      existingActiveRequest: activeReq
        ? {
            id: activeReq.id,
            weekoffDate: activeReq.weekoffDate.toISOString().slice(0, 10),
            replacesDate: activeReq.replacesDate.toISOString().slice(0, 10),
            status: activeReq.status,
          }
        : null,
      days,
    };
  }

  async create(
    actor: AuthUser,
    dto: CreateWeekoffRequestDto,
    meta: ApprovalAuditMeta,
  ) {
    const policy = await this.getPolicySettings();
    const todayStr = getCompanyLocalDate(policy.companyTz);
    const user = await this.prisma.user.findFirst({
      where: { id: actor.id, status: UserStatus.ACTIVE, deletedAt: null },
      select: {
        id: true,
        primaryLocationId: true,
        defaultWeeklyOffDay: true,
        dateOfJoining: true,
        dateOfExit: true,
      },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const baselineDay =
      user.defaultWeeklyOffDay ?? policy.companyDefaultWeeklyOffDay;
    const weekStartStr = getMondayWeekStart(dto.weekoff_date);
    const replacesStr = getBaselineOffDateInWeek(weekStartStr, baselineDay);

    if (dto.weekoff_date === replacesStr) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Selected date is already your baseline weekly off day',
        details: { field: 'weekoff_date', baselineDay },
      });
    }

    if (!isNoticeSatisfied(dto.weekoff_date, todayStr, policy.minNoticeDays)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Week-off swap requires at least ${policy.minNoticeDays} day(s) notice`,
        details: {
          field: 'weekoff_date',
          minNoticeDays: policy.minNoticeDays,
          earliestEligibleDate: addDaysToDateStr(todayStr, policy.minNoticeDays),
        },
      });
    }

    if (
      !isWithinEmploymentPeriod(dto.weekoff_date, user.dateOfJoining, user.dateOfExit) ||
      !isWithinEmploymentPeriod(replacesStr, user.dateOfJoining, user.dateOfExit)
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.NOT_EMPLOYED_ON_DATE,
        message: 'Week-off swap dates must fall within your employment period',
        details: { weekoff_date: dto.weekoff_date, replaces_date: replacesStr },
      });
    }

    const weekoffDate = toDateOnlyUtc(dto.weekoff_date);
    const weekStartDate = toDateOnlyUtc(weekStartStr);
    const replacesDate = toDateOnlyUtc(replacesStr);

    const [holiday, leaveOverlap] = await Promise.all([
      this.prisma.holiday.findFirst({
        where: {
          date: weekoffDate,
          deletedAt: null,
          OR: [{ locationId: null }, { locationId: user.primaryLocationId }],
        },
        select: { id: true, name: true },
      }),
      this.prisma.leaveRequest.findFirst({
        where: {
          userId: actor.id,
          deletedAt: null,
          status: {
            in: [
              LeaveStatus.APPROVED,
              LeaveStatus.PENDING_MANAGER,
              LeaveStatus.PENDING_HR,
            ],
          },
          fromDate: { lte: weekoffDate },
          toDate: { gte: weekoffDate },
        },
        select: { id: true, status: true },
      }),
    ]);

    if (holiday) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Cannot swap week-off onto a holiday (${holiday.name})`,
        details: { field: 'weekoff_date', holidayName: holiday.name },
      });
    }
    if (leaveOverlap) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Cannot swap week-off onto a date with approved or pending leave',
        details: { leaveRequestId: leaveOverlap.id, leaveStatus: leaveOverlap.status },
      });
    }

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const existingActive = await tx.weekoffRequest.findFirst({
          where: {
            userId: actor.id,
            weekStartDate,
            status: { in: [WeekoffStatus.PENDING_HR, WeekoffStatus.APPROVED] },
            deletedAt: null,
          },
          select: { id: true, status: true },
        });
        if (existingActive) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT,
            message: 'You already have an active week-off request for this week',
            details: { existingRequestId: existingActive.id, weekStartDate: weekStartStr },
          });
        }

        const reqRow = await tx.weekoffRequest.create({
          data: {
            userId: actor.id,
            weekStartDate,
            weekoffDate,
            replacesDate,
            reason: dto.reason.trim(),
            status: WeekoffStatus.PENDING_HR,
          },
        });

        const { approvalId } = await this.approvals.createApproval(tx, {
          entityType: ApprovalEntityType.WEEKOFF,
          entityId: reqRow.id,
          requesterId: actor.id,
          meta,
        });

        const saved = await tx.weekoffRequest.update({
          where: { id: reqRow.id },
          data: { approvalId },
        });

        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.WEEKOFF_REQUEST_CREATED,
            entityType: 'weekoff_request',
            entityId: saved.id,
            correlationId: meta.correlationId,
            after: {
              weekStartDate: weekStartStr,
              weekoffDate: dto.weekoff_date,
              replacesDate: replacesStr,
              approvalId,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );

        return saved;
      });

      return {
        id: created.id,
        weekStartDate: created.weekStartDate.toISOString().slice(0, 10),
        weekoffDate: created.weekoffDate.toISOString().slice(0, 10),
        replacesDate: created.replacesDate.toISOString().slice(0, 10),
        reason: created.reason,
        status: created.status,
        approvalId: created.approvalId,
        createdAt: created.createdAt.toISOString(),
      };
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'You already have an active week-off request for this week',
          details: { weekStartDate: weekStartStr },
        });
      }
      throw err;
    }
  }

  async list(actor: AuthUser, query: ListWeekoffQueryDto) {
    const scope = query.scope ?? 'mine';
    if (scope === 'all' && actor.role !== Role.HR && actor.role !== Role.ADMIN) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Only HR/Admin can view all week-off swap requests',
        details: {},
      });
    }

    const where: Prisma.WeekoffRequestWhereInput = { deletedAt: null };
    if (scope === 'mine') {
      where.userId = actor.id;
    } else if (query.user_id) {
      where.userId = query.user_id;
    }
    if (query.status) where.status = query.status;
    if (query.from || query.to) {
      where.weekoffDate = {
        ...(query.from ? { gte: toDateOnlyUtc(query.from) } : {}),
        ...(query.to ? { lte: toDateOnlyUtc(query.to) } : {}),
      };
    }

    const [warnDays, overdueDays, policy, rows] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, 2),
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, 5),
      this.getPolicySettings(),
      this.prisma.weekoffRequest.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              employeeCode: true,
              name: true,
              defaultWeeklyOffDay: true,
              department: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
    ]);

    const approvalIds = rows
      .map((r) => r.approvalId)
      .filter((x): x is string => Boolean(x));
    const approvals =
      approvalIds.length > 0
        ? await this.prisma.approval.findMany({
            where: { id: { in: approvalIds }, deletedAt: null },
            include: {
              steps: {
                where: { deletedAt: null },
                include: {
                  assignee: {
                    select: { id: true, name: true, employeeCode: true },
                  },
                },
                orderBy: { stepNo: 'asc' },
              },
            },
          })
        : [];
    const approvalMap = new Map(approvals.map((a) => [a.id, a]));

    return {
      minNoticeDays: policy.minNoticeDays,
      weeklyOffsPerWeek: policy.weeklyOffsPerWeek,
      companyDefaultWeeklyOffDay: policy.companyDefaultWeeklyOffDay,
      items: rows.map((r) => {
        const appr = r.approvalId ? approvalMap.get(r.approvalId) : undefined;
        const activeStep = appr?.steps.find(
          (s) => s.stepNo === appr.currentStep,
        );
        const ageing = appr
          ? computeAgeing({
              submittedAt: appr.createdAt,
              lastActionAt: appr.lastActionAt,
              activatedAt: activeStep?.activatedAt ?? null,
              warnDays,
              overdueDays,
            })
          : null;
        const pendingLabel =
          activeStep && activeStep.decision === ApprovalDecision.PENDING
            ? formatPendingLabel(
                activeStep.roleRequired,
                activeStep.assignee?.name ?? null,
              )
            : null;
        return {
          id: r.id,
          userId: r.userId,
          employeeCode: r.user.employeeCode,
          employeeName: r.user.name,
          departmentName: r.user.department?.name ?? null,
          baselineDay:
            r.user.defaultWeeklyOffDay ?? policy.companyDefaultWeeklyOffDay,
          weekStartDate: r.weekStartDate.toISOString().slice(0, 10),
          weekoffDate: r.weekoffDate.toISOString().slice(0, 10),
          replacesDate: r.replacesDate.toISOString().slice(0, 10),
          reason: r.reason,
          status: r.status,
          approvalId: r.approvalId,
          pendingLabel,
          currentApproverName: activeStep?.assignee?.name ?? null,
          ageing,
          createdAt: r.createdAt.toISOString(),
        };
      }),
    };
  }

  async listApprovalsForActor(actor: AuthUser) {
    const { items } = await this.approvals.listPending(actor);
    return {
      items: items.filter((i) => i.entityType === ApprovalEntityType.WEEKOFF),
    };
  }

  async cancel(actor: AuthUser, requestId: string, meta: ApprovalAuditMeta) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        {
          id: string;
          user_id: string;
          status: WeekoffStatus;
          approval_id: string | null;
        }[]
      >`SELECT id, user_id, status, approval_id FROM weekoff_requests WHERE id = ${requestId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Week-off request not found',
          details: {},
        });
      }
      const req = locked[0];
      if (req.user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only cancel your own week-off request',
          details: {},
        });
      }
      if (req.status !== WeekoffStatus.PENDING_HR) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only pending week-off requests can be cancelled',
          details: { status: req.status },
        });
      }

      await tx.weekoffRequest.update({
        where: { id: requestId },
        data: { status: WeekoffStatus.CANCELLED },
      });
      if (req.approval_id) {
        await this.approvals.cancelApproval(tx, req.approval_id, meta);
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.WEEKOFF_REQUEST_CANCELLED,
          entityType: 'weekoff_request',
          entityId: requestId,
          correlationId: meta.correlationId,
          after: { status: WeekoffStatus.CANCELLED },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  async revoke(requestId: string, reason: string, meta: ApprovalAuditMeta) {
    const policy = await this.getPolicySettings();
    const todayStr = getCompanyLocalDate(policy.companyTz);

    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; status: WeekoffStatus }[]
      >`SELECT id, status FROM weekoff_requests WHERE id = ${requestId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Week-off request not found',
          details: {},
        });
      }
      if (locked[0].status !== WeekoffStatus.APPROVED) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only approved week-off swaps can be revoked',
          details: { status: locked[0].status },
        });
      }

      const req = await tx.weekoffRequest.findUniqueOrThrow({
        where: { id: requestId },
        include: {
          user: {
            select: {
              id: true,
              primaryLocationId: true,
              defaultWeeklyOffDay: true,
            },
          },
        },
      });
      const weekoffStr = req.weekoffDate.toISOString().slice(0, 10);
      const replacesStr = req.replacesDate.toISOString().slice(0, 10);

      await tx.weekoffRequest.update({
        where: { id: requestId },
        data: { status: WeekoffStatus.REVOKED },
      });

      await tx.weekoffAssignment.updateMany({
        where: {
          userId: req.userId,
          date: req.weekoffDate,
          sourceRequestId: requestId,
          deletedAt: null,
        },
        data: { deletedAt: new Date() },
      });

      const skippedAdminCorrectionDates: string[] = [];

      // Restore weekoff_date (now back to working day unless HOLIDAY / LEAVE takes precedence)
      const weekoffCalendar = await this.resolveCalendarStatusTx(tx, {
        userId: req.userId,
        primaryLocationId: req.user.primaryLocationId,
        userDefaultWeeklyOffDay: req.user.defaultWeeklyOffDay,
        companyDefaultWeeklyOffDay: policy.companyDefaultWeeklyOffDay,
        dateStr: weekoffStr,
      });
      const existingOff = await tx.attendance.findUnique({
        where: { userId_date: { userId: req.userId, date: req.weekoffDate } },
      });
      if (existingOff) {
        if (existingOff.source === AttendanceSource.ADMIN_CORRECTION) {
          skippedAdminCorrectionDates.push(weekoffStr);
        } else if (existingOff.checkInAt) {
          if (weekoffCalendar !== null) {
            await tx.attendance.update({
              where: { id: existingOff.id },
              data: { status: weekoffCalendar, workedOnNonWorkingDay: true },
            });
          } else {
            const nextStatus = existingOff.checkOutAt
              ? classifyWorkedMinutes(
                  existingOff.workedMinutes,
                  policy.fullDayMinutes,
                  policy.halfDayMinutes,
                )
              : AttendanceStatus.HALF_DAY;
            await tx.attendance.update({
              where: { id: existingOff.id },
              data: { status: nextStatus, workedOnNonWorkingDay: false },
            });
          }
        } else if (weekoffCalendar !== null) {
          await tx.attendance.update({
            where: { id: existingOff.id },
            data: { status: weekoffCalendar, missedCheckOut: false },
          });
        } else if (weekoffStr >= todayStr) {
          await tx.attendance.delete({ where: { id: existingOff.id } });
        } else {
          await tx.attendance.update({
            where: { id: existingOff.id },
            data: { status: AttendanceStatus.ABSENT, missedCheckOut: false },
          });
        }
      }

      // Restore replaces_date (back to baseline WEEKOFF unless HOLIDAY takes precedence)
      const replacesCalendar = await this.resolveCalendarStatusTx(tx, {
        userId: req.userId,
        primaryLocationId: req.user.primaryLocationId,
        userDefaultWeeklyOffDay: req.user.defaultWeeklyOffDay,
        companyDefaultWeeklyOffDay: policy.companyDefaultWeeklyOffDay,
        dateStr: replacesStr,
      });
      const targetRepStatus = replacesCalendar ?? AttendanceStatus.WEEKOFF;
      const existingRep = await tx.attendance.findUnique({
        where: { userId_date: { userId: req.userId, date: req.replacesDate } },
      });
      if (!existingRep) {
        await tx.attendance.create({
          data: {
            userId: req.userId,
            date: req.replacesDate,
            status: targetRepStatus,
            workedMinutes: 0,
            missedCheckOut: false,
            workedOnNonWorkingDay: false,
            source: AttendanceSource.APP,
          },
        });
      } else if (existingRep.source === AttendanceSource.ADMIN_CORRECTION) {
        skippedAdminCorrectionDates.push(replacesStr);
      } else if (existingRep.checkInAt) {
        await tx.attendance.update({
          where: { id: existingRep.id },
          data: { status: targetRepStatus, workedOnNonWorkingDay: true },
        });
      } else {
        await tx.attendance.update({
          where: { id: existingRep.id },
          data: {
            status: targetRepStatus,
            missedCheckOut: false,
            workedOnNonWorkingDay: false,
          },
        });
      }

      const lockedPayrollAdjustmentCreated =
        await this.ensureLockedPayrollMarker(
          tx,
          req.userId,
          [weekoffStr, replacesStr],
          `Pending post-lock revoked week-off swap (${replacesStr} -> ${weekoffStr}): ${reason.trim()}`,
          meta.actorId,
        );

      await this.notifications.create(
        {
          userId: req.userId,
          title: 'Approved week-off swap revoked',
          body: `Your week-off swap (${replacesStr} -> ${weekoffStr}) was revoked. Reason: ${reason.trim()}`,
          entityType: 'weekoff_request',
          entityId: requestId,
        },
        tx,
      );

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.WEEKOFF_REQUEST_REVOKED,
          entityType: 'weekoff_request',
          entityId: requestId,
          correlationId: meta.correlationId,
          before: { status: WeekoffStatus.APPROVED },
          after: {
            status: WeekoffStatus.REVOKED,
            reason: reason.trim(),
            weekoffDate: weekoffStr,
            replacesDate: replacesStr,
            skippedAdminCorrectionDates,
            lockedPayrollAdjustmentCreated,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }
}
