import {
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ApprovalDecision,
  ApprovalEntityType,
  ApprovalStepRole,
  AttendanceSource,
  AttendanceStatus,
  CorrectionStatus,
  PayrollAdjustmentKind,
  PayrollRunStatus,
  Prisma,
  Role,
} from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  ApprovalsService,
  type ApprovalAuditMeta,
} from '../approvals/approvals.service.js';
import { computeAgeing, formatPendingLabel } from '../approvals/ageing.util.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  classifyWorkedMinutes,
  computeWorkedMinutes,
  isWithinEmploymentPeriod,
  toDateOnlyUtc,
} from './geofence.util.js';

export interface SubmitCorrectionInput {
  date: string;
  requested_check_in?: string | null;
  requested_check_out?: string | null;
  reason: string;
}

@Injectable()
export class CorrectionsService implements OnModuleInit {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ApprovalsService) private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit(): void {
    this.approvals.registerHandler(ApprovalEntityType.ATTENDANCE_CORRECTION, {
      onStepAdvance: async (tx, entityId) => {
        await tx.attendanceCorrection.update({
          where: { id: entityId },
          data: { status: CorrectionStatus.PENDING_HR },
        });
      },
      onApprove: async (tx, entityId, approverId, meta) => {
        await this.handleApproved(tx, entityId, approverId, meta);
      },
      onReject: async (tx, entityId, _approverId, comment, meta) => {
        await tx.attendanceCorrection.update({
          where: { id: entityId },
          data: { status: CorrectionStatus.REJECTED },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.ATTENDANCE_CORRECTION_REJECTED,
            entityType: 'attendance_correction',
            entityId,
            correlationId: meta.correlationId,
            after: { status: CorrectionStatus.REJECTED, comment },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      },
      getSummaries: async (entityIds) => {
        const rows = await this.prisma.attendanceCorrection.findMany({
          where: { id: { in: entityIds }, deletedAt: null },
          select: {
            id: true,
            date: true,
            requestedCheckIn: true,
            requestedCheckOut: true,
            status: true,
          },
        });
        const map = new Map<string, Record<string, unknown>>();
        for (const r of rows) {
          map.set(r.id, {
            date: r.date.toISOString().slice(0, 10),
            requestedCheckIn: r.requestedCheckIn?.toISOString() ?? null,
            requestedCheckOut: r.requestedCheckOut?.toISOString() ?? null,
            status: r.status,
          });
        }
        return map;
      },
    });
  }

  private async handleApproved(
    tx: Prisma.TransactionClient,
    correctionId: string,
    approverId: string,
    meta: ApprovalAuditMeta,
  ): Promise<void> {
    const corr = await tx.attendanceCorrection.findUniqueOrThrow({
      where: { id: correctionId },
    });
    const dateStr = corr.date.toISOString().slice(0, 10);
    const [fullDayMinutes, halfDayMinutes] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.FULL_DAY_MINUTES, 480),
      this.settings.getNumber(SETTING_KEYS.HALF_DAY_MINUTES, 240),
    ]);

    const existing = await tx.attendance.findUnique({
      where: { userId_date: { userId: corr.userId, date: corr.date } },
    });

    const nextCheckIn = corr.requestedCheckIn ?? existing?.checkInAt ?? null;
    const nextCheckOut = corr.requestedCheckOut ?? existing?.checkOutAt ?? null;
    const workedMinutes =
      nextCheckIn && nextCheckOut
        ? computeWorkedMinutes(nextCheckIn, nextCheckOut)
        : 0;
    const missedCheckOut = Boolean(nextCheckIn && !nextCheckOut);

    let nextStatus: AttendanceStatus = AttendanceStatus.ABSENT;
    if (nextCheckIn && nextCheckOut) {
      nextStatus = classifyWorkedMinutes(
        workedMinutes,
        fullDayMinutes,
        halfDayMinutes,
      );
    } else if (missedCheckOut) {
      nextStatus = AttendanceStatus.HALF_DAY;
    }

    await tx.attendance.upsert({
      where: { userId_date: { userId: corr.userId, date: corr.date } },
      create: {
        userId: corr.userId,
        date: corr.date,
        checkInAt: nextCheckIn,
        checkOutAt: nextCheckOut,
        workedMinutes,
        missedCheckOut,
        status: nextStatus,
        source: AttendanceSource.ADMIN_CORRECTION,
      },
      update: {
        checkInAt: nextCheckIn,
        checkOutAt: nextCheckOut,
        workedMinutes,
        missedCheckOut,
        status: nextStatus,
        source: AttendanceSource.ADMIN_CORRECTION,
      },
    });

    // Locked payroll safeguard: never mutate a locked/published run
    const [year, month] = dateStr.split('-').map(Number);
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
          userId: corr.userId,
          sourceRunId: lockedRun.id,
          kind: PayrollAdjustmentKind.PAID_DAYS,
          amount: BigInt(0),
          paidDaysDelta: 0,
          reason: `Pending post-lock approved correction (${dateStr}): ${corr.reason}`,
          createdBy: approverId,
        },
      });
      lockedPayrollAdjustmentCreated = true;
    }

    await tx.attendanceCorrection.update({
      where: { id: correctionId },
      data: { status: CorrectionStatus.APPROVED },
    });

    await this.audit.log(
      {
        actorId: meta.actorId,
        action: AUDIT_ACTIONS.ATTENDANCE_CORRECTION_APPROVED,
        entityType: 'attendance_correction',
        entityId: correctionId,
        correlationId: meta.correlationId,
        after: {
          date: dateStr,
          status: CorrectionStatus.APPROVED,
          workedMinutes,
          attendanceStatus: nextStatus,
          missedCheckOut,
          lockedPayrollAdjustmentCreated,
        },
        ip: meta.ip,
        device: meta.device,
      },
      tx,
    );
  }

  async submit(
    actor: AuthUser,
    dto: SubmitCorrectionInput,
    meta: ApprovalAuditMeta,
  ) {
    if (!dto.requested_check_in && !dto.requested_check_out) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Provide at least requested_check_in or requested_check_out',
        details: {},
      });
    }

    const companyTz = await this.settings.getCompanyTimeZone();
    const todayStr = getCompanyLocalDate(companyTz);
    if (dto.date > todayStr) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Cannot submit attendance correction for a future date',
        details: { field: 'date', today: todayStr },
      });
    }

    const user = await this.prisma.user.findFirst({
      where: { id: actor.id, deletedAt: null },
      select: { id: true, dateOfJoining: true, dateOfExit: true },
    });
    if (
      !user ||
      !isWithinEmploymentPeriod(dto.date, user.dateOfJoining, user.dateOfExit)
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.NOT_EMPLOYED_ON_DATE,
        message: 'Correction date must fall within your employment period',
        details: { date: dto.date },
      });
    }

    const reqIn = dto.requested_check_in ? new Date(dto.requested_check_in) : null;
    const reqOut = dto.requested_check_out
      ? new Date(dto.requested_check_out)
      : null;

    if (reqIn && getCompanyLocalDate(companyTz, reqIn) !== dto.date) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `requested_check_in must fall on ${dto.date} (${companyTz})`,
        details: { field: 'requested_check_in' },
      });
    }
    if (reqOut && getCompanyLocalDate(companyTz, reqOut) !== dto.date) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `requested_check_out must fall on ${dto.date} (${companyTz})`,
        details: { field: 'requested_check_out' },
      });
    }
    if (reqIn && reqOut && reqOut < reqIn) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'requested_check_out cannot be earlier than requested_check_in',
        details: { field: 'requested_check_out' },
      });
    }

    const saved = await this.prisma.$transaction(async (tx) => {
      const created = await tx.attendanceCorrection.create({
        data: {
          userId: actor.id,
          date: toDateOnlyUtc(dto.date),
          requestedCheckIn: reqIn,
          requestedCheckOut: reqOut,
          reason: dto.reason.trim(),
          status: CorrectionStatus.PENDING_MANAGER,
        },
      });

      const { approvalId, firstActiveRole } =
        await this.approvals.createApproval(tx, {
          entityType: ApprovalEntityType.ATTENDANCE_CORRECTION,
          entityId: created.id,
          requesterId: actor.id,
          meta,
        });

      const initialStatus =
        firstActiveRole === ApprovalStepRole.MANAGER
          ? CorrectionStatus.PENDING_MANAGER
          : CorrectionStatus.PENDING_HR;

      const updated = await tx.attendanceCorrection.update({
        where: { id: created.id },
        data: { approvalId, status: initialStatus },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.ATTENDANCE_CORRECTION_SUBMITTED,
          entityType: 'attendance_correction',
          entityId: updated.id,
          correlationId: meta.correlationId,
          after: {
            date: dto.date,
            requestedCheckIn: reqIn?.toISOString() ?? null,
            requestedCheckOut: reqOut?.toISOString() ?? null,
            approvalId,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return updated;
    });

    return {
      id: saved.id,
      date: saved.date.toISOString().slice(0, 10),
      requestedCheckIn: saved.requestedCheckIn?.toISOString() ?? null,
      requestedCheckOut: saved.requestedCheckOut?.toISOString() ?? null,
      reason: saved.reason,
      status: saved.status,
      approvalId: saved.approvalId,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async list(
    actor: AuthUser,
    query: { scope?: string; status?: CorrectionStatus; user_id?: string },
  ) {
    const where: Prisma.AttendanceCorrectionWhereInput = { deletedAt: null };
    if (query.status) where.status = query.status;

    if (actor.role === Role.EMPLOYEE || query.scope === 'mine') {
      where.userId = actor.id;
    } else if (actor.role === Role.MANAGER) {
      where.user = { managerId: actor.id, deletedAt: null };
      if (query.user_id) where.userId = query.user_id;
    } else if (query.user_id) {
      where.userId = query.user_id;
    }

    const [warnDays, overdueDays, rows] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, 2),
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, 5),
      this.prisma.attendanceCorrection.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              employeeCode: true,
              name: true,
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
          date: r.date.toISOString().slice(0, 10),
          requestedCheckIn: r.requestedCheckIn?.toISOString() ?? null,
          requestedCheckOut: r.requestedCheckOut?.toISOString() ?? null,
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
}
