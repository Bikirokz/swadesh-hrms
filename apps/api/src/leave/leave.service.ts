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
  AccrualFrequency,
  ApprovalDecision,
  ApprovalEntityType,
  ApprovalStepRole,
  AttendanceSource,
  AttendanceStatus,
  FilePurpose,
  LeaveStatus,
  Prisma,
  Role,
  UserStatus,
  WeekDay,
  WeekoffStatus,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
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
  diffDaysInclusive,
  isWithinEmploymentPeriod,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';
import {
  calculateLeaveDaysAndAllocations,
  computeAvailableBalance,
  computeCarryForward,
  computeMonthlyAccrualCredit,
  computeProratedAnnualAccrual,
  round2,
} from './leave-calc.util.js';
import type {
  AdjustLeaveBalanceDto,
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  LeaveCalendarQueryDto,
  UpdateLeaveTypeDto,
} from './dto/leave.dto.js';

export interface LeaveCalendarRow extends Record<string, unknown> {
  requestId: string;
  userId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeCode: string;
  leaveTypeName: string;
  fromDate: string;
  toDate: string;
  days: number;
  isHalfDay: boolean;
  halfDaySession: string | null;
  status: string;
  isPending: boolean;
}

interface LockedBalanceRow {
  id: string;
  opening: Prisma.Decimal;
  accrued: Prisma.Decimal;
  adjusted: Prisma.Decimal;
  used: Prisma.Decimal;
  pending: Prisma.Decimal;
}

function toNum(v: Prisma.Decimal | number | string | null | undefined): number {
  if (v === null || v === undefined) return 0;
  return Number(v);
}

@Injectable()
export class LeaveService implements OnModuleInit {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ApprovalsService) private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit(): void {
    this.approvals.registerHandler(ApprovalEntityType.LEAVE, {
      onStepAdvance: async (tx, entityId) => {
        await tx.leaveRequest.update({
          where: { id: entityId },
          data: { status: LeaveStatus.PENDING_HR },
        });
      },
      onApprove: async (tx, entityId) => {
        await this.handleApprovalApproved(tx, entityId);
      },
      onReject: async (tx, entityId) => {
        await this.handleApprovalRejected(tx, entityId);
      },
      getSummaries: async (entityIds) => {
        const rows = await this.prisma.leaveRequest.findMany({
          where: { id: { in: entityIds }, deletedAt: null },
          // SAFE fields only: NEVER select reason or attachmentFileId!
          select: {
            id: true,
            fromDate: true,
            toDate: true,
            days: true,
            isHalfDay: true,
            halfDaySession: true,
            status: true,
            leaveType: { select: { code: true, name: true } },
          },
        });
        const map = new Map<string, Record<string, unknown>>();
        for (const r of rows) {
          map.set(r.id, {
            leaveTypeCode: r.leaveType.code,
            leaveTypeName: r.leaveType.name,
            fromDate: r.fromDate.toISOString().slice(0, 10),
            toDate: r.toDate.toISOString().slice(0, 10),
            days: toNum(r.days),
            isHalfDay: r.isHalfDay,
            halfDaySession: r.halfDaySession,
            status: r.status,
          });
        }
        return map;
      },
    });
  }

  private async getCompanyDefaultWeeklyOffDay(): Promise<WeekDay> {
    const raw = await this.settings.getString(
      SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY,
      'SUNDAY',
    );
    return (
      Object.values(WeekDay).includes(raw.toUpperCase() as WeekDay)
        ? raw.toUpperCase()
        : WeekDay.SUNDAY
    ) as WeekDay;
  }

  private async lockBalanceRow(
    tx: Prisma.TransactionClient,
    userId: string,
    leaveTypeId: string,
    year: number,
  ): Promise<LockedBalanceRow> {
    await tx.$executeRaw`
      INSERT INTO leave_balances (id, user_id, leave_type_id, year, opening, accrued, used, pending, adjusted, created_at, updated_at)
      VALUES (${randomUUID()}::uuid, ${userId}::uuid, ${leaveTypeId}::uuid, ${year}, 0, 0, 0, 0, 0, NOW(), NOW())
      ON CONFLICT (user_id, leave_type_id, year) DO NOTHING
    `;
    const rows = await tx.$queryRaw<LockedBalanceRow[]>`
      SELECT id, opening, accrued, adjusted, used, pending
      FROM leave_balances
      WHERE user_id = ${userId}::uuid AND leave_type_id = ${leaveTypeId}::uuid AND year = ${year}
      FOR UPDATE
    `;
    return rows[0];
  }

  private async getCalendarContextForUser(
    client: Prisma.TransactionClient | PrismaService,
    userId: string,
    primaryLocationId: string,
    fromDateStr: string,
    toDateStr: string,
  ) {
    const fromDate = toDateOnlyUtc(fromDateStr);
    const toDate = toDateOnlyUtc(toDateStr);
    const [holidays, swaps, swapRequests] = await Promise.all([
      client.holiday.findMany({
        where: {
          deletedAt: null,
          date: { gte: fromDate, lte: toDate },
          OR: [{ locationId: null }, { locationId: primaryLocationId }],
        },
        select: { date: true },
      }),
      client.weekoffAssignment.findMany({
        where: {
          userId,
          deletedAt: null,
          date: { gte: fromDate, lte: toDate },
        },
        select: { date: true },
      }),
      client.weekoffRequest.findMany({
        where: {
          userId,
          status: WeekoffStatus.APPROVED,
          deletedAt: null,
          replacesDate: { gte: fromDate, lte: toDate },
        },
        select: { replacesDate: true },
      }),
    ]);

    return {
      holidayDates: new Set(holidays.map((h) => h.date.toISOString().slice(0, 10))),
      swappedWeekoffDates: new Set(
        swaps.map((s) => s.date.toISOString().slice(0, 10)),
      ),
      swappedOutBaselineDates: new Set(
        swapRequests.map((r) => r.replacesDate.toISOString().slice(0, 10)),
      ),
    };
  }

  private async handleApprovalApproved(
    tx: Prisma.TransactionClient,
    requestId: string,
  ): Promise<void> {
    const req = await tx.leaveRequest.findUniqueOrThrow({
      where: { id: requestId },
      include: {
        allocations: { orderBy: { year: 'asc' } },
        user: {
          select: {
            id: true,
            primaryLocationId: true,
            defaultWeeklyOffDay: true,
          },
        },
      },
    });

    await tx.leaveRequest.update({
      where: { id: requestId },
      data: { status: LeaveStatus.APPROVED },
    });

    // Lock balances strictly in ascending year order to prevent deadlocks
    const sorted = [...req.allocations].sort((a, b) => a.year - b.year);
    for (const alloc of sorted) {
      const bal = await this.lockBalanceRow(
        tx,
        req.userId,
        req.leaveTypeId,
        alloc.year,
      );
      const d = toNum(alloc.days);
      const nextPending = Math.max(0, round2(toNum(bal.pending) - d));
      const nextUsed = round2(toNum(bal.used) + d);
      await tx.leaveBalance.update({
        where: { id: bal.id },
        data: { pending: nextPending, used: nextUsed },
      });
    }

    // Mark working dates in attendance as LEAVE for full-day approved leaves
    if (!req.isHalfDay) {
      const fromStr = req.fromDate.toISOString().slice(0, 10);
      const toStr = req.toDate.toISOString().slice(0, 10);
      const [ctx, companyDefaultWeeklyOffDay] = await Promise.all([
        this.getCalendarContextForUser(
          tx,
          req.userId,
          req.user.primaryLocationId,
          fromStr,
          toStr,
        ),
        this.getCompanyDefaultWeeklyOffDay(),
      ]);
      const calc = calculateLeaveDaysAndAllocations({
        fromDate: fromStr,
        toDate: toStr,
        isHalfDay: false,
        ...ctx,
        userDefaultWeeklyOffDay: req.user.defaultWeeklyOffDay,
        companyDefaultWeeklyOffDay,
      });

      for (const dateStr of calc.workingDates) {
        const d = toDateOnlyUtc(dateStr);
        await tx.attendance.upsert({
          where: { userId_date: { userId: req.userId, date: d } },
          create: {
            userId: req.userId,
            date: d,
            status: AttendanceStatus.LEAVE,
            workedMinutes: 0,
            missedCheckOut: false,
            source: AttendanceSource.ADMIN_CORRECTION,
          },
          update: {
            status: AttendanceStatus.LEAVE,
            missedCheckOut: false,
          },
        });
      }
    }
  }

  private async handleApprovalRejected(
    tx: Prisma.TransactionClient,
    requestId: string,
  ): Promise<void> {
    const req = await tx.leaveRequest.findUniqueOrThrow({
      where: { id: requestId },
      include: { allocations: { orderBy: { year: 'asc' } } },
    });

    await tx.leaveRequest.update({
      where: { id: requestId },
      data: { status: LeaveStatus.REJECTED },
    });

    const sorted = [...req.allocations].sort((a, b) => a.year - b.year);
    for (const alloc of sorted) {
      const bal = await this.lockBalanceRow(
        tx,
        req.userId,
        req.leaveTypeId,
        alloc.year,
      );
      const d = toNum(alloc.days);
      const nextPending = Math.max(0, round2(toNum(bal.pending) - d));
      await tx.leaveBalance.update({
        where: { id: bal.id },
        data: { pending: nextPending },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Leave Types CRUD
  // ---------------------------------------------------------------------------

  async listTypes() {
    const items = await this.prisma.leaveType.findMany({
      where: { deletedAt: null },
      orderBy: [{ isPaid: 'desc' }, { code: 'asc' }],
    });
    return {
      items: items.map((t) => ({
        id: t.id,
        code: t.code,
        name: t.name,
        annualQuota: toNum(t.annualQuota),
        accrualFrequency: t.accrualFrequency,
        isPaid: t.isPaid,
        isQuotaLimited: t.isQuotaLimited,
        carryForwardMax: toNum(t.carryForwardMax),
        allowHalfDay: t.allowHalfDay,
        requiresAttachmentAfterDays: t.requiresAttachmentAfterDays,
      })),
    };
  }

  async createType(dto: CreateLeaveTypeDto, meta: ApprovalAuditMeta) {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.prisma.leaveType.findUnique({ where: { code } });
    if (existing && !existing.deletedAt) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: `Leave type code ${code} already exists`,
        details: { field: 'code' },
      });
    }
    const created = await this.prisma.$transaction(async (tx) => {
      const row = existing
        ? await tx.leaveType.update({
            where: { id: existing.id },
            data: {
              name: dto.name.trim(),
              annualQuota: dto.annual_quota,
              accrualFrequency: dto.accrual_frequency,
              isPaid: dto.is_paid,
              isQuotaLimited: dto.is_quota_limited,
              carryForwardMax: dto.carry_forward_max ?? 0,
              allowHalfDay: dto.allow_half_day ?? true,
              requiresAttachmentAfterDays:
                dto.requires_attachment_after_days ?? null,
              deletedAt: null,
            },
          })
        : await tx.leaveType.create({
            data: {
              code,
              name: dto.name.trim(),
              annualQuota: dto.annual_quota,
              accrualFrequency: dto.accrual_frequency,
              isPaid: dto.is_paid,
              isQuotaLimited: dto.is_quota_limited,
              carryForwardMax: dto.carry_forward_max ?? 0,
              allowHalfDay: dto.allow_half_day ?? true,
              requiresAttachmentAfterDays:
                dto.requires_attachment_after_days ?? null,
            },
          });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_TYPE_CREATED,
          entityType: 'leave_type',
          entityId: row.id,
          correlationId: meta.correlationId,
          after: {
            code: row.code,
            name: row.name,
            annualQuota: toNum(row.annualQuota),
            accrualFrequency: row.accrualFrequency,
            isPaid: row.isPaid,
            isQuotaLimited: row.isQuotaLimited,
            carryForwardMax: toNum(row.carryForwardMax),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return row;
    });
    return {
      id: created.id,
      code: created.code,
      name: created.name,
      annualQuota: toNum(created.annualQuota),
      accrualFrequency: created.accrualFrequency,
      isPaid: created.isPaid,
      isQuotaLimited: created.isQuotaLimited,
      carryForwardMax: toNum(created.carryForwardMax),
      allowHalfDay: created.allowHalfDay,
      requiresAttachmentAfterDays: created.requiresAttachmentAfterDays,
    };
  }

  async updateType(
    id: string,
    dto: UpdateLeaveTypeDto,
    meta: ApprovalAuditMeta,
  ) {
    const existing = await this.prisma.leaveType.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Leave type not found',
        details: {},
      });
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.leaveType.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.annual_quota !== undefined
            ? { annualQuota: dto.annual_quota }
            : {}),
          ...(dto.accrual_frequency !== undefined
            ? { accrualFrequency: dto.accrual_frequency }
            : {}),
          ...(dto.is_paid !== undefined ? { isPaid: dto.is_paid } : {}),
          ...(dto.is_quota_limited !== undefined
            ? { isQuotaLimited: dto.is_quota_limited }
            : {}),
          ...(dto.carry_forward_max !== undefined
            ? { carryForwardMax: dto.carry_forward_max }
            : {}),
          ...(dto.allow_half_day !== undefined
            ? { allowHalfDay: dto.allow_half_day }
            : {}),
          ...(dto.requires_attachment_after_days !== undefined
            ? { requiresAttachmentAfterDays: dto.requires_attachment_after_days }
            : {}),
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_TYPE_UPDATED,
          entityType: 'leave_type',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            name: existing.name,
            annualQuota: toNum(existing.annualQuota),
            carryForwardMax: toNum(existing.carryForwardMax),
          },
          after: {
            name: row.name,
            annualQuota: toNum(row.annualQuota),
            carryForwardMax: toNum(row.carryForwardMax),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return row;
    });
    return {
      id: updated.id,
      code: updated.code,
      name: updated.name,
      annualQuota: toNum(updated.annualQuota),
      accrualFrequency: updated.accrualFrequency,
      isPaid: updated.isPaid,
      isQuotaLimited: updated.isQuotaLimited,
      carryForwardMax: toNum(updated.carryForwardMax),
      allowHalfDay: updated.allowHalfDay,
      requiresAttachmentAfterDays: updated.requiresAttachmentAfterDays,
    };
  }

  async deleteType(id: string, meta: ApprovalAuditMeta) {
    const existing = await this.prisma.leaveType.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Leave type not found',
        details: {},
      });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.leaveType.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_TYPE_DELETED,
          entityType: 'leave_type',
          entityId: id,
          correlationId: meta.correlationId,
          before: { code: existing.code, name: existing.name },
          after: { deletedAt: new Date().toISOString() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  // ---------------------------------------------------------------------------
  // Leave Balances & Adjustments
  // ---------------------------------------------------------------------------

  async getBalances(actor: AuthUser, yearParam?: string, userIdParam?: string) {
    const tz = await this.settings.getCompanyTimeZone();
    const currentYear = Number(getCompanyLocalDate(tz).slice(0, 4));
    const year =
      yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : currentYear;

    let targetUserId = actor.id;
    if (userIdParam && userIdParam !== actor.id) {
      if (actor.role !== Role.HR && actor.role !== Role.ADMIN) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Only HR/Admin may view another employee leave balance',
          details: {},
        });
      }
      targetUserId = userIdParam;
    }

    const [types, rows] = await Promise.all([
      this.prisma.leaveType.findMany({
        where: { deletedAt: null },
        orderBy: [{ isPaid: 'desc' }, { code: 'asc' }],
      }),
      this.prisma.leaveBalance.findMany({
        where: { userId: targetUserId, year, deletedAt: null },
      }),
    ]);

    const byType = new Map(rows.map((r) => [r.leaveTypeId, r]));
    return {
      year,
      userId: targetUserId,
      items: types.map((t) => {
        const b = byType.get(t.id);
        const opening = toNum(b?.opening);
        const accrued = toNum(b?.accrued);
        const adjusted = toNum(b?.adjusted);
        const used = toNum(b?.used);
        const pending = toNum(b?.pending);
        const available = computeAvailableBalance({
          opening,
          accrued,
          adjusted,
          used,
          pending,
        });
        return {
          leaveTypeId: t.id,
          code: t.code,
          name: t.name,
          isPaid: t.isPaid,
          isQuotaLimited: t.isQuotaLimited,
          allowHalfDay: t.allowHalfDay,
          requiresAttachmentAfterDays: t.requiresAttachmentAfterDays,
          year,
          opening,
          accrued,
          adjusted,
          used,
          pending,
          available,
        };
      }),
    };
  }

  async adjustBalance(dto: AdjustLeaveBalanceDto, meta: ApprovalAuditMeta) {
    if (dto.delta === 0) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'delta cannot be zero',
        details: { field: 'delta' },
      });
    }
    const [user, leaveType] = await Promise.all([
      this.prisma.user.findFirst({
        where: { id: dto.user_id, deletedAt: null },
        select: { id: true, name: true },
      }),
      this.prisma.leaveType.findFirst({
        where: { id: dto.leave_type_id, deletedAt: null },
        select: { id: true, code: true, name: true },
      }),
    ]);
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }
    if (!leaveType) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Leave type not found',
        details: {},
      });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const bal = await this.lockBalanceRow(
        tx,
        dto.user_id,
        dto.leave_type_id,
        dto.year,
      );
      const beforeAdjusted = toNum(bal.adjusted);
      const afterAdjusted = round2(beforeAdjusted + dto.delta);
      const saved = await tx.leaveBalance.update({
        where: { id: bal.id },
        data: { adjusted: afterAdjusted },
      });

      await this.notifications.create(
        {
          userId: dto.user_id,
          title: 'Leave balance adjusted',
          body: `${leaveType.code} (${dto.year}) adjusted by ${dto.delta > 0 ? '+' : ''}${dto.delta} days. Reason: ${dto.reason.trim()}`,
          entityType: 'leave_balance',
          entityId: saved.id,
        },
        tx,
      );

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_BALANCE_ADJUSTED,
          entityType: 'leave_balance',
          entityId: saved.id,
          correlationId: meta.correlationId,
          before: { adjusted: beforeAdjusted },
          after: {
            adjusted: afterAdjusted,
            delta: dto.delta,
            year: dto.year,
            leaveTypeCode: leaveType.code,
            reason: dto.reason.trim(),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    const opening = toNum(updated.opening);
    const accrued = toNum(updated.accrued);
    const adjusted = toNum(updated.adjusted);
    const used = toNum(updated.used);
    const pending = toNum(updated.pending);
    return {
      id: updated.id,
      userId: updated.userId,
      leaveTypeId: updated.leaveTypeId,
      year: updated.year,
      opening,
      accrued,
      adjusted,
      used,
      pending,
      available: computeAvailableBalance({
        opening,
        accrued,
        adjusted,
        used,
        pending,
      }),
    };
  }

  // ---------------------------------------------------------------------------
  // Accrual & Year Rollover (Called by BullMQ Scheduler & Tests)
  // ---------------------------------------------------------------------------

  async runAnnualAccrual(year: number): Promise<{ updated: number }> {
    const [users, types] = await Promise.all([
      this.prisma.user.findMany({
        where: { status: UserStatus.ACTIVE, deletedAt: null },
        select: { id: true, dateOfJoining: true },
      }),
      this.prisma.leaveType.findMany({
        where: {
          deletedAt: null,
          isQuotaLimited: true,
          accrualFrequency: AccrualFrequency.ANNUAL,
        },
      }),
    ]);

    let updated = 0;
    for (const u of users) {
      const joinStr = u.dateOfJoining.toISOString().slice(0, 10);
      for (const t of types) {
        const credit = computeProratedAnnualAccrual(
          toNum(t.annualQuota),
          year,
          joinStr,
        );
        if (credit <= 0) continue;
        await this.prisma.$transaction(async (tx) => {
          const bal = await this.lockBalanceRow(tx, u.id, t.id, year);
          if (toNum(bal.accrued) < credit) {
            await tx.leaveBalance.update({
              where: { id: bal.id },
              data: { accrued: credit },
            });
            updated++;
          }
        });
      }
    }
    return { updated };
  }

  async runMonthlyAccrual(
    year: number,
    month: number,
  ): Promise<{ updated: number }> {
    const [users, types] = await Promise.all([
      this.prisma.user.findMany({
        where: { status: UserStatus.ACTIVE, deletedAt: null },
        select: { id: true, dateOfJoining: true },
      }),
      this.prisma.leaveType.findMany({
        where: {
          deletedAt: null,
          isQuotaLimited: true,
          accrualFrequency: AccrualFrequency.MONTHLY,
        },
      }),
    ]);

    let updated = 0;
    for (const u of users) {
      const joinStr = u.dateOfJoining.toISOString().slice(0, 10);
      for (const t of types) {
        const credit = computeMonthlyAccrualCredit(
          toNum(t.annualQuota),
          year,
          month,
          joinStr,
        );
        if (credit <= 0) continue;
        await this.prisma.$transaction(async (tx) => {
          const bal = await this.lockBalanceRow(tx, u.id, t.id, year);
          const expected = round2(credit * month);
          if (toNum(bal.accrued) < expected) {
            await tx.leaveBalance.update({
              where: { id: bal.id },
              data: { accrued: round2(toNum(bal.accrued) + credit) },
            });
            updated++;
          }
        });
      }
    }
    return { updated };
  }

  async runYearRollover(fromYear: number): Promise<{ rolledOver: number }> {
    const toYear = fromYear + 1;
    const types = await this.prisma.leaveType.findMany({
      where: {
        deletedAt: null,
        isQuotaLimited: true,
        carryForwardMax: { gt: 0 },
      },
    });
    let rolledOver = 0;
    for (const t of types) {
      const balances = await this.prisma.leaveBalance.findMany({
        where: { leaveTypeId: t.id, year: fromYear, deletedAt: null },
      });
      for (const prev of balances) {
        const unused = computeAvailableBalance({
          opening: toNum(prev.opening),
          accrued: toNum(prev.accrued),
          adjusted: toNum(prev.adjusted),
          used: toNum(prev.used),
          pending: toNum(prev.pending),
        });
        const cf = computeCarryForward(unused, toNum(t.carryForwardMax));
        if (cf <= 0) continue;
        await this.prisma.$transaction(async (tx) => {
          const next = await this.lockBalanceRow(tx, prev.userId, t.id, toYear);
          if (toNum(next.opening) === 0) {
            await tx.leaveBalance.update({
              where: { id: next.id },
              data: { opening: cf },
            });
            rolledOver++;
          }
        });
      }
    }
    return { rolledOver };
  }

  // ---------------------------------------------------------------------------
  // Leave Requests Lifecycle
  // ---------------------------------------------------------------------------

  async createRequest(
    actor: AuthUser,
    dto: CreateLeaveRequestDto,
    meta: ApprovalAuditMeta,
  ) {
    if (dto.to_date < dto.from_date) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'to_date cannot be earlier than from_date',
        details: { field: 'to_date' },
      });
    }
    const isHalfDay = Boolean(dto.is_half_day);
    if (isHalfDay && dto.from_date !== dto.to_date) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Half-day leave must be on a single date',
        details: { field: 'to_date' },
      });
    }
    if (isHalfDay && !dto.half_day_session) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'half_day_session is required for half-day leave',
        details: { field: 'half_day_session' },
      });
    }

    const span = diffDaysInclusive(dto.from_date, dto.to_date);
    if (span > 180) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Single leave request cannot span more than 180 days',
        details: { span },
      });
    }

    const [user, leaveType, companyDefaultWeeklyOffDay] = await Promise.all([
      this.prisma.user.findFirst({
        where: { id: actor.id, status: UserStatus.ACTIVE, deletedAt: null },
        select: {
          id: true,
          dateOfJoining: true,
          dateOfExit: true,
          primaryLocationId: true,
          defaultWeeklyOffDay: true,
        },
      }),
      this.prisma.leaveType.findFirst({
        where: { id: dto.leave_type_id, deletedAt: null },
      }),
      this.getCompanyDefaultWeeklyOffDay(),
    ]);

    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }
    if (!leaveType) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Leave type not found',
        details: {},
      });
    }
    if (isHalfDay && !leaveType.allowHalfDay) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Half-day leave is not allowed for ${leaveType.name}`,
        details: { leaveType: leaveType.code },
      });
    }
    if (
      !isWithinEmploymentPeriod(dto.from_date, user.dateOfJoining, user.dateOfExit) ||
      !isWithinEmploymentPeriod(dto.to_date, user.dateOfJoining, user.dateOfExit)
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.NOT_EMPLOYED_ON_DATE,
        message: 'Leave dates must fall within your employment period',
        details: { from_date: dto.from_date, to_date: dto.to_date },
      });
    }

    const ctx = await this.getCalendarContextForUser(
      this.prisma,
      actor.id,
      user.primaryLocationId,
      dto.from_date,
      dto.to_date,
    );
    const calc = calculateLeaveDaysAndAllocations({
      fromDate: dto.from_date,
      toDate: dto.to_date,
      isHalfDay,
      ...ctx,
      userDefaultWeeklyOffDay: user.defaultWeeklyOffDay,
      companyDefaultWeeklyOffDay,
    });

    if (calc.totalDays <= 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message:
          'Selected range contains no working days (only holidays or week-offs)',
        details: {},
      });
    }

    if (
      leaveType.requiresAttachmentAfterDays !== null &&
      calc.totalDays > leaveType.requiresAttachmentAfterDays &&
      !dto.attachment_file_id
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Attachment is required for ${leaveType.name} exceeding ${leaveType.requiresAttachmentAfterDays} days`,
        details: {
          field: 'attachment_file_id',
          requiredAfterDays: leaveType.requiresAttachmentAfterDays,
          requestedDays: calc.totalDays,
        },
      });
    }

    if (dto.attachment_file_id) {
      const file = await this.prisma.fileObject.findFirst({
        where: {
          id: dto.attachment_file_id,
          ownerId: actor.id,
          purpose: FilePurpose.LEAVE_ATTACHMENT,
          deletedAt: null,
        },
        select: { id: true },
      });
      if (!file) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid leave attachment file',
          details: { field: 'attachment_file_id' },
        });
      }
    }

    const created = await this.prisma.$transaction(async (tx) => {
      // Lock allocations' balances strictly in ascending year order to prevent deadlocks & double-spend!
      const sortedAllocs = [...calc.allocations].sort((a, b) => a.year - b.year);
      const lockedBalances = new Map<number, LockedBalanceRow>();
      for (const alloc of sortedAllocs) {
        const bal = await this.lockBalanceRow(
          tx,
          actor.id,
          leaveType.id,
          alloc.year,
        );
        lockedBalances.set(alloc.year, bal);

        if (leaveType.isQuotaLimited) {
          const available = computeAvailableBalance({
            opening: toNum(bal.opening),
            accrued: toNum(bal.accrued),
            adjusted: toNum(bal.adjusted),
            used: toNum(bal.used),
            pending: toNum(bal.pending),
          });
          if (available < alloc.days) {
            throw new UnprocessableEntityException({
              code: ERROR_CODES.VALIDATION_ERROR,
              message: `Insufficient ${leaveType.code} balance for ${alloc.year} (available: ${available}, requested: ${alloc.days})`,
              details: {
                year: alloc.year,
                available,
                requested: alloc.days,
                leaveTypeCode: leaveType.code,
              },
            });
          }
        }
      }

      // Check overlap with existing pending/approved leave requests inside the same transaction
      const overlap = await tx.leaveRequest.findFirst({
        where: {
          userId: actor.id,
          deletedAt: null,
          status: {
            in: [
              LeaveStatus.PENDING_MANAGER,
              LeaveStatus.PENDING_HR,
              LeaveStatus.APPROVED,
            ],
          },
          fromDate: { lte: toDateOnlyUtc(dto.to_date) },
          toDate: { gte: toDateOnlyUtc(dto.from_date) },
        },
        select: { id: true, fromDate: true, toDate: true, status: true },
      });
      if (overlap) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Leave dates overlap with an existing pending or approved leave request',
          details: {
            conflictingRequestId: overlap.id,
            fromDate: overlap.fromDate.toISOString().slice(0, 10),
            toDate: overlap.toDate.toISOString().slice(0, 10),
          },
        });
      }

      // Reserve pending balance per year
      for (const alloc of sortedAllocs) {
        const bal = lockedBalances.get(alloc.year)!;
        await tx.leaveBalance.update({
          where: { id: bal.id },
          data: { pending: round2(toNum(bal.pending) + alloc.days) },
        });
      }

      const reqRow = await tx.leaveRequest.create({
        data: {
          userId: actor.id,
          leaveTypeId: leaveType.id,
          fromDate: toDateOnlyUtc(dto.from_date),
          toDate: toDateOnlyUtc(dto.to_date),
          isHalfDay,
          halfDaySession: isHalfDay ? dto.half_day_session ?? null : null,
          days: calc.totalDays,
          reason: dto.reason.trim(),
          attachmentFileId: dto.attachment_file_id ?? null,
          status: LeaveStatus.PENDING_MANAGER,
          allocations: {
            create: sortedAllocs.map((a) => ({
              year: a.year,
              days: a.days,
            })),
          },
        },
      });

      const { approvalId, firstActiveRole } = await this.approvals.createApproval(
        tx,
        {
          entityType: ApprovalEntityType.LEAVE,
          entityId: reqRow.id,
          requesterId: actor.id,
          meta,
        },
      );

      const initialStatus =
        firstActiveRole === ApprovalStepRole.MANAGER
          ? LeaveStatus.PENDING_MANAGER
          : LeaveStatus.PENDING_HR;

      const finalRow = await tx.leaveRequest.update({
        where: { id: reqRow.id },
        data: { approvalId, status: initialStatus },
        include: {
          leaveType: { select: { id: true, code: true, name: true } },
          allocations: { orderBy: { year: 'asc' } },
        },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_REQUEST_CREATED,
          entityType: 'leave_request',
          entityId: finalRow.id,
          correlationId: meta.correlationId,
          after: {
            leaveTypeCode: leaveType.code,
            fromDate: dto.from_date,
            toDate: dto.to_date,
            days: calc.totalDays,
            allocations: sortedAllocs,
            approvalId,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return finalRow;
    });

    return {
      id: created.id,
      leaveType: created.leaveType,
      fromDate: created.fromDate.toISOString().slice(0, 10),
      toDate: created.toDate.toISOString().slice(0, 10),
      isHalfDay: created.isHalfDay,
      halfDaySession: created.halfDaySession,
      days: toNum(created.days),
      reason: created.reason,
      attachmentFileId: created.attachmentFileId,
      status: created.status,
      approvalId: created.approvalId,
      allocations: created.allocations.map((a) => ({
        year: a.year,
        days: toNum(a.days),
      })),
      createdAt: created.createdAt.toISOString(),
    };
  }

  async listMine(userId: string) {
    const [warnDays, overdueDays, rows] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, 2),
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, 5),
      this.prisma.leaveRequest.findMany({
        where: { userId, deletedAt: null },
        include: {
          leaveType: { select: { id: true, code: true, name: true } },
          allocations: { orderBy: { year: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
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
          leaveType: r.leaveType,
          fromDate: r.fromDate.toISOString().slice(0, 10),
          toDate: r.toDate.toISOString().slice(0, 10),
          isHalfDay: r.isHalfDay,
          halfDaySession: r.halfDaySession,
          days: toNum(r.days),
          reason: r.reason,
          attachmentFileId: r.attachmentFileId,
          status: r.status,
          approvalId: r.approvalId,
          allocations: r.allocations.map((a) => ({
            year: a.year,
            days: toNum(a.days),
          })),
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
      items: items.filter((i) => i.entityType === ApprovalEntityType.LEAVE),
    };
  }

  async cancel(actor: AuthUser, requestId: string, meta: ApprovalAuditMeta) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        {
          id: string;
          user_id: string;
          leave_type_id: string;
          status: LeaveStatus;
          approval_id: string | null;
        }[]
      >`SELECT id, user_id, leave_type_id, status, approval_id FROM leave_requests WHERE id = ${requestId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Leave request not found',
          details: {},
        });
      }
      const req = locked[0];
      if (req.user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only cancel your own leave request',
          details: {},
        });
      }
      if (
        req.status !== LeaveStatus.PENDING_MANAGER &&
        req.status !== LeaveStatus.PENDING_HR
      ) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only pending leave requests can be cancelled',
          details: { status: req.status },
        });
      }

      const allocations = await tx.leaveRequestAllocation.findMany({
        where: { requestId },
        orderBy: { year: 'asc' },
      });
      for (const alloc of allocations) {
        const bal = await this.lockBalanceRow(
          tx,
          req.user_id,
          req.leave_type_id,
          alloc.year,
        );
        await tx.leaveBalance.update({
          where: { id: bal.id },
          data: { pending: Math.max(0, round2(toNum(bal.pending) - toNum(alloc.days))) },
        });
      }

      await tx.leaveRequest.update({
        where: { id: requestId },
        data: { status: LeaveStatus.CANCELLED },
      });
      if (req.approval_id) {
        await this.approvals.cancelApproval(tx, req.approval_id, meta);
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_REQUEST_CANCELLED,
          entityType: 'leave_request',
          entityId: requestId,
          correlationId: meta.correlationId,
          after: { status: LeaveStatus.CANCELLED },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  async revoke(requestId: string, reason: string, meta: ApprovalAuditMeta) {
    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);

    await this.prisma.$transaction(async (tx) => {
      const req = await tx.leaveRequest.findFirst({
        where: { id: requestId, deletedAt: null },
        include: {
          allocations: { orderBy: { year: 'asc' } },
          user: {
            select: {
              id: true,
              primaryLocationId: true,
              defaultWeeklyOffDay: true,
            },
          },
        },
      });
      if (!req) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Leave request not found',
          details: {},
        });
      }
      if (req.status !== LeaveStatus.APPROVED) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only approved leave requests can be revoked',
          details: { status: req.status },
        });
      }
      const fromStr = req.fromDate.toISOString().slice(0, 10);
      const toStr = req.toDate.toISOString().slice(0, 10);
      if (fromStr <= todayStr) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Cannot revoke leave that has already started',
          details: { fromDate: fromStr, today: todayStr },
        });
      }

      for (const alloc of req.allocations) {
        const bal = await this.lockBalanceRow(
          tx,
          req.userId,
          req.leaveTypeId,
          alloc.year,
        );
        await tx.leaveBalance.update({
          where: { id: bal.id },
          data: { used: Math.max(0, round2(toNum(bal.used) - toNum(alloc.days))) },
        });
      }

      await tx.leaveRequest.update({
        where: { id: requestId },
        data: { status: LeaveStatus.REVOKED },
      });

      // Remove synthetic LEAVE attendance rows created for future unstarted dates
      await tx.attendance.deleteMany({
        where: {
          userId: req.userId,
          date: { gte: toDateOnlyUtc(fromStr), lte: toDateOnlyUtc(toStr) },
          status: AttendanceStatus.LEAVE,
          checkInAt: null,
        },
      });

      await this.notifications.create(
        {
          userId: req.userId,
          title: 'Approved leave revoked',
          body: `Your approved leave (${fromStr} to ${toStr}) was revoked. Reason: ${reason.trim()}`,
          entityType: 'leave_request',
          entityId: requestId,
        },
        tx,
      );

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LEAVE_REQUEST_REVOKED,
          entityType: 'leave_request',
          entityId: requestId,
          correlationId: meta.correlationId,
          before: { status: LeaveStatus.APPROVED },
          after: { status: LeaveStatus.REVOKED, reason: reason.trim() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  // ---------------------------------------------------------------------------
  // Leave Calendar (Privacy-Safe: NEVER returns reasons or attachments)
  // ---------------------------------------------------------------------------

  async getCalendar(
    actor: AuthUser,
    query: LeaveCalendarQueryDto,
  ): Promise<{ from: string; to: string; items: LeaveCalendarRow[] }> {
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
    if (diffDaysInclusive(query.from, query.to) > maxRange) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Date range cannot exceed ${maxRange} days`,
        details: { maxRangeDays: maxRange },
      });
    }

    const userWhere: Prisma.UserWhereInput = { deletedAt: null };
    if (actor.role === Role.MANAGER) {
      userWhere.managerId = actor.id;
    }
    if (query.department_id) {
      userWhere.departmentId = query.department_id;
    }

    const rows = await this.prisma.leaveRequest.findMany({
      where: {
        deletedAt: null,
        status: {
          in: [
            LeaveStatus.APPROVED,
            LeaveStatus.PENDING_MANAGER,
            LeaveStatus.PENDING_HR,
          ],
        },
        fromDate: { lte: toDateOnlyUtc(query.to) },
        toDate: { gte: toDateOnlyUtc(query.from) },
        user: userWhere,
      },
      // Explicit privacy-safe select: NO reason, NO attachmentFileId!
      select: {
        id: true,
        userId: true,
        fromDate: true,
        toDate: true,
        days: true,
        isHalfDay: true,
        halfDaySession: true,
        status: true,
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
        leaveType: {
          select: { code: true, name: true },
        },
      },
      orderBy: [{ fromDate: 'asc' }, { user: { employeeCode: 'asc' } }],
    });

    return {
      from: query.from,
      to: query.to,
      items: rows.map((r) => ({
        requestId: r.id,
        userId: r.userId,
        employeeCode: r.user.employeeCode,
        employeeName: r.user.name,
        departmentName: r.user.department?.name ?? 'Unassigned',
        leaveTypeCode: r.leaveType.code,
        leaveTypeName: r.leaveType.name,
        fromDate: r.fromDate.toISOString().slice(0, 10),
        toDate: r.toDate.toISOString().slice(0, 10),
        days: toNum(r.days),
        isHalfDay: r.isHalfDay,
        halfDaySession: r.halfDaySession,
        status: r.status,
        isPending:
          r.status === LeaveStatus.PENDING_MANAGER ||
          r.status === LeaveStatus.PENDING_HR,
      })),
    };
  }
}
