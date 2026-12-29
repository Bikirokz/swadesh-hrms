import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ApprovalDecision,
  ApprovalEntityType,
  ApprovalStatus,
  ApprovalStepRole,
  Prisma,
  Role,
  UserStatus,
} from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { SettingsService } from '../settings/settings.service.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { computeAgeing, formatPendingLabel, type AgeingBandValue } from './ageing.util.js';

export interface ApprovalAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

export interface ApprovalEntityHandler {
  onStepAdvance?: (
    tx: Prisma.TransactionClient,
    entityId: string,
    nextRole: ApprovalStepRole,
  ) => Promise<void>;
  onApprove: (
    tx: Prisma.TransactionClient,
    entityId: string,
    approverId: string,
    meta: ApprovalAuditMeta,
  ) => Promise<void>;
  onReject: (
    tx: Prisma.TransactionClient,
    entityId: string,
    approverId: string,
    comment: string,
    meta: ApprovalAuditMeta,
  ) => Promise<void>;
  getSummaries?: (
    entityIds: string[],
  ) => Promise<Map<string, Record<string, unknown>>>;
}

const STEP_CONFIG: Record<ApprovalEntityType, ApprovalStepRole[]> = {
  [ApprovalEntityType.LEAVE]: [ApprovalStepRole.MANAGER, ApprovalStepRole.HR],
  [ApprovalEntityType.WEEKOFF]: [ApprovalStepRole.HR],
  [ApprovalEntityType.REIMBURSEMENT]: [
    ApprovalStepRole.MANAGER,
    ApprovalStepRole.ADMIN,
  ],
  [ApprovalEntityType.ATTENDANCE_CORRECTION]: [
    ApprovalStepRole.MANAGER,
    ApprovalStepRole.HR,
  ],
};

function stepRoleToUserRole(stepRole: ApprovalStepRole): Role {
  if (stepRole === ApprovalStepRole.HR) return Role.HR;
  if (stepRole === ApprovalStepRole.ADMIN) return Role.ADMIN;
  return Role.MANAGER;
}

@Injectable()
export class ApprovalsService {
  private readonly handlers = new Map<ApprovalEntityType, ApprovalEntityHandler>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
    @Inject(SettingsService) private readonly settings: SettingsService,
  ) {}

  registerHandler(
    entityType: ApprovalEntityType,
    handler: ApprovalEntityHandler,
  ): void {
    this.handlers.set(entityType, handler);
  }

  private async getAgeingThresholds(): Promise<{ warnDays: number; overdueDays: number }> {
    const [warnDays, overdueDays] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, 2),
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, 5),
    ]);
    return { warnDays, overdueDays };
  }

  private async resolvePoolRoleForRequester(
    tx: Prisma.TransactionClient,
    baseRole: ApprovalStepRole,
    requesterId: string,
    requesterRole: Role,
  ): Promise<{ roleRequired: ApprovalStepRole; hasEligibleUser: boolean }> {
    let targetRole = baseRole;
    if (baseRole === ApprovalStepRole.HR && requesterRole === Role.HR) {
      targetRole = ApprovalStepRole.ADMIN;
    } else if (baseRole === ApprovalStepRole.ADMIN && requesterRole === Role.ADMIN) {
      targetRole = ApprovalStepRole.HR;
    }

    const eligibleCount = await tx.user.count({
      where: {
        role: stepRoleToUserRole(targetRole),
        status: UserStatus.ACTIVE,
        deletedAt: null,
        id: { not: requesterId },
      },
    });
    return { roleRequired: targetRole, hasEligibleUser: eligibleCount > 0 };
  }

  async createApproval(
    tx: Prisma.TransactionClient,
    params: {
      entityType: ApprovalEntityType;
      entityId: string;
      requesterId: string;
      meta: ApprovalAuditMeta;
    },
  ): Promise<{ approvalId: string; firstActiveRole: ApprovalStepRole }> {
    const requester = await tx.user.findUniqueOrThrow({
      where: { id: params.requesterId },
      select: {
        id: true,
        name: true,
        role: true,
        managerId: true,
        manager: {
          select: { id: true, status: true, deletedAt: true },
        },
      },
    });

    const configured = STEP_CONFIG[params.entityType];
    const now = new Date();
    const stepDrafts: {
      stepNo: number;
      roleRequired: ApprovalStepRole;
      assigneeId: string | null;
      decision: ApprovalDecision;
      activatedAt: Date | null;
      decidedAt: Date | null;
    }[] = [];

    let currentStep = 1;
    let firstActiveRole: ApprovalStepRole = configured[0];
    let managerSkipped = false;
    let unassignedAlert = false;

    for (let i = 0; i < configured.length; i++) {
      const stepNo = i + 1;
      const baseRole = configured[i];

      if (baseRole === ApprovalStepRole.MANAGER) {
        const managerActive =
          requester.manager &&
          requester.manager.status === UserStatus.ACTIVE &&
          requester.manager.deletedAt === null &&
          requester.manager.id !== requester.id;

        if (!managerActive) {
          stepDrafts.push({
            stepNo,
            roleRequired: ApprovalStepRole.MANAGER,
            assigneeId: null,
            decision: ApprovalDecision.SKIPPED,
            activatedAt: null,
            decidedAt: now,
          });
          managerSkipped = true;
          currentStep = stepNo + 1;
          continue;
        }
        stepDrafts.push({
          stepNo,
          roleRequired: ApprovalStepRole.MANAGER,
          assigneeId: requester.manager!.id,
          decision: ApprovalDecision.PENDING,
          activatedAt: now,
          decidedAt: null,
        });
        firstActiveRole = ApprovalStepRole.MANAGER;
      } else {
        const pool = await this.resolvePoolRoleForRequester(
          tx,
          baseRole,
          requester.id,
          requester.role,
        );
        const isActiveNow = stepNo === currentStep;
        if (isActiveNow) {
          firstActiveRole = pool.roleRequired;
          if (!pool.hasEligibleUser) unassignedAlert = true;
        }
        stepDrafts.push({
          stepNo,
          roleRequired: pool.roleRequired,
          assigneeId: null,
          decision: ApprovalDecision.PENDING,
          activatedAt: isActiveNow ? now : null,
          decidedAt: null,
        });
      }
    }

    if (currentStep > configured.length) {
      currentStep = configured.length;
    }

    const approval = await tx.approval.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId,
        requesterId: params.requesterId,
        currentStep,
        status: ApprovalStatus.PENDING,
        lastActionAt: now,
        steps: { create: stepDrafts },
      },
    });

    await this.audit.log(
      {
        actorId: params.meta.actorId,
        action: AUDIT_ACTIONS.APPROVAL_SUBMITTED,
        entityType: 'APPROVAL',
        entityId: approval.id,
        correlationId: params.meta.correlationId,
        after: {
          workflowType: params.entityType,
          workflowEntityId: params.entityId,
          requesterId: params.requesterId,
          currentStep,
          managerSkipped,
        },
        ip: params.meta.ip,
        device: params.meta.device,
      },
      tx,
    );

    const activeDraft = stepDrafts.find((s) => s.stepNo === currentStep);
    if (activeDraft?.assigneeId) {
      await this.notifications.create(
        {
          userId: activeDraft.assigneeId,
          title: 'New approval pending',
          body: `${requester.name} submitted a ${params.entityType.replace(/_/g, ' ').toLowerCase()} request.`,
          entityType: 'APPROVAL',
          entityId: approval.id,
        },
        tx,
      );
    } else if (unassignedAlert) {
      const admins = await tx.user.findMany({
        where: {
          role: Role.ADMIN,
          status: UserStatus.ACTIVE,
          deletedAt: null,
        },
        select: { id: true },
      });
      for (const admin of admins) {
        await this.notifications.create(
          {
            userId: admin.id,
            title: 'Unassigned approval requires attention',
            body: `No eligible approver found for ${params.entityType} submitted by ${requester.name}.`,
            entityType: 'APPROVAL',
            entityId: approval.id,
          },
          tx,
        );
      }
    }

    return { approvalId: approval.id, firstActiveRole };
  }

  async cancelApproval(
    tx: Prisma.TransactionClient,
    approvalId: string,
    meta: ApprovalAuditMeta,
  ): Promise<void> {
    const now = new Date();
    await tx.approval.update({
      where: { id: approvalId },
      data: {
        status: ApprovalStatus.CANCELLED,
        lastActionAt: now,
      },
    });
    await tx.approvalStep.updateMany({
      where: { approvalId, decision: ApprovalDecision.PENDING, deletedAt: null },
      data: { decision: ApprovalDecision.SKIPPED, decidedAt: now },
    });
    await this.audit.log(
      {
        actorId: meta.actorId,
        action: AUDIT_ACTIONS.APPROVAL_CANCELLED,
        entityType: 'APPROVAL',
        entityId: approvalId,
        correlationId: meta.correlationId,
        after: { status: ApprovalStatus.CANCELLED },
        ip: meta.ip,
        device: meta.device,
      },
      tx,
    );
  }

  private async buildCurrentApprover(
    step: {
      roleRequired: ApprovalStepRole;
      assigneeId: string | null;
      assignee?: { id: string; name: string; employeeCode: string } | null;
    },
    requesterId: string,
    latestRepointReason?: string | null,
  ) {
    if (step.assigneeId && step.assignee) {
      return {
        kind: 'USER' as const,
        userId: step.assignee.id,
        name: step.assignee.name,
        employeeCode: step.assignee.employeeCode,
        label: formatPendingLabel(step.roleRequired, step.assignee.name),
      };
    }

    if (step.roleRequired === ApprovalStepRole.MANAGER) {
      const reason = latestRepointReason ?? 'MANAGER_REMOVED';
      return {
        kind: 'UNASSIGNED' as const,
        reason,
        label: 'Unassigned (Manager)',
      };
    }

    const poolCount = await this.prisma.user.count({
      where: {
        role: stepRoleToUserRole(step.roleRequired),
        status: UserStatus.ACTIVE,
        deletedAt: null,
        id: { not: requesterId },
      },
    });
    if (poolCount === 0) {
      return {
        kind: 'UNASSIGNED' as const,
        reason: 'NO_ELIGIBLE_USER',
        label: `Unassigned (${step.roleRequired})`,
      };
    }

    return {
      kind: 'ROLE_POOL' as const,
      role: step.roleRequired,
      label: formatPendingLabel(step.roleRequired),
    };
  }

  private async loadLatestRepointReasons(approvalIds: string[]) {
    if (approvalIds.length === 0) return new Map<string, string>();
    const logs = await this.prisma.auditLog.findMany({
      where: {
        entityType: 'APPROVAL',
        entityId: { in: approvalIds },
        action: AUDIT_ACTIONS.APPROVAL_REPOINTED,
      },
      orderBy: { createdAt: 'desc' },
      select: { entityId: true, after: true },
    });
    const map = new Map<string, string>();
    for (const l of logs) {
      if (!l.entityId || map.has(l.entityId)) continue;
      const reason = (l.after as Record<string, unknown> | null)?.reason;
      if (typeof reason === 'string') map.set(l.entityId, reason);
    }
    return map;
  }

  private async loadEntitySummaries(
    rows: { entityType: ApprovalEntityType; entityId: string }[],
  ): Promise<Map<string, Record<string, unknown>>> {
    const grouped = new Map<ApprovalEntityType, string[]>();
    for (const r of rows) {
      const list = grouped.get(r.entityType) ?? [];
      list.push(r.entityId);
      grouped.set(r.entityType, list);
    }
    const merged = new Map<string, Record<string, unknown>>();
    for (const [type, ids] of grouped.entries()) {
      const handler = this.handlers.get(type);
      if (!handler?.getSummaries) continue;
      const map = await handler.getSummaries(ids);
      for (const [id, summary] of map.entries()) {
        merged.set(`${type}:${id}`, summary);
      }
    }
    return merged;
  }

  async listPending(actor: AuthUser) {
    const thresholds = await this.getAgeingThresholds();
    const candidates = await this.prisma.approval.findMany({
      where: { status: ApprovalStatus.PENDING, deletedAt: null },
      include: {
        requester: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            department: { select: { id: true, name: true } },
          },
        },
        steps: {
          where: { deletedAt: null },
          include: {
            assignee: { select: { id: true, name: true, employeeCode: true } },
          },
          orderBy: { stepNo: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const actionable = candidates.filter((a) => {
      if (a.requesterId === actor.id) return false;
      const step = a.steps.find((s) => s.stepNo === a.currentStep);
      if (!step || step.decision !== ApprovalDecision.PENDING) return false;
      if (step.assigneeId) return step.assigneeId === actor.id;
      if (step.roleRequired === ApprovalStepRole.HR) return actor.role === Role.HR;
      if (step.roleRequired === ApprovalStepRole.ADMIN) {
        return actor.role === Role.ADMIN;
      }
      return false;
    });

    const summaries = await this.loadEntitySummaries(actionable);
    const items = await Promise.all(
      actionable.map(async (a) => {
        const step = a.steps.find((s) => s.stepNo === a.currentStep)!;
        const ageing = computeAgeing({
          submittedAt: a.createdAt,
          lastActionAt: a.lastActionAt,
          activatedAt: step.activatedAt,
          ...thresholds,
        });
        const currentApprover = await this.buildCurrentApprover(step, a.requesterId);
        return {
          id: a.id,
          entityType: a.entityType,
          entityId: a.entityId,
          requester: a.requester,
          currentStep: a.currentStep,
          status: a.status,
          ...ageing,
          currentApprover,
          summary: summaries.get(`${a.entityType}:${a.entityId}`) ?? {},
        };
      }),
    );
    return { items };
  }

  async listOverview(filters: {
    entity_type?: ApprovalEntityType;
    department_id?: string;
    requester_id?: string;
    approver_id?: string;
    ageing_band?: AgeingBandValue;
    unassigned?: string;
  }) {
    const thresholds = await this.getAgeingThresholds();
    const where: Prisma.ApprovalWhereInput = {
      status: ApprovalStatus.PENDING,
      deletedAt: null,
      ...(filters.entity_type ? { entityType: filters.entity_type } : {}),
      ...(filters.requester_id ? { requesterId: filters.requester_id } : {}),
      ...(filters.department_id
        ? { requester: { departmentId: filters.department_id } }
        : {}),
    };

    const approvals = await this.prisma.approval.findMany({
      where,
      include: {
        requester: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            department: { select: { id: true, name: true } },
          },
        },
        steps: {
          where: { deletedAt: null },
          include: {
            assignee: { select: { id: true, name: true, employeeCode: true } },
          },
          orderBy: { stepNo: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const repointReasons = await this.loadLatestRepointReasons(
      approvals.map((a) => a.id),
    );
    const summaries = await this.loadEntitySummaries(approvals);

    const out: Record<string, unknown>[] = [];
    for (const a of approvals) {
      const step = a.steps.find((s) => s.stepNo === a.currentStep);
      if (!step) continue;
      if (filters.approver_id && step.assigneeId !== filters.approver_id) {
        continue;
      }
      const ageing = computeAgeing({
        submittedAt: a.createdAt,
        lastActionAt: a.lastActionAt,
        activatedAt: step.activatedAt,
        ...thresholds,
      });
      if (filters.ageing_band && ageing.ageingBand !== filters.ageing_band) {
        continue;
      }
      const currentApprover = await this.buildCurrentApprover(
        step,
        a.requesterId,
        repointReasons.get(a.id),
      );
      if (filters.unassigned === 'true' && currentApprover.kind !== 'UNASSIGNED') {
        continue;
      }
      out.push({
        id: a.id,
        entityType: a.entityType,
        entityId: a.entityId,
        requester: a.requester,
        currentStep: a.currentStep,
        status: a.status,
        ...ageing,
        currentApprover,
        // Safe summary only — never exposes leave reasons, medical attachments, or bill images.
        summary: summaries.get(`${a.entityType}:${a.entityId}`) ?? {},
      });
    }

    return { items: out };
  }

  async listUnassigned() {
    return this.listOverview({ unassigned: 'true' });
  }

  async getDetail(id: string, actor: AuthUser) {
    const thresholds = await this.getAgeingThresholds();
    const approval = await this.prisma.approval.findFirst({
      where: { id, deletedAt: null },
      include: {
        requester: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            managerId: true,
            department: { select: { id: true, name: true } },
          },
        },
        steps: {
          where: { deletedAt: null },
          include: {
            assignee: { select: { id: true, name: true, employeeCode: true } },
            approver: { select: { id: true, name: true, employeeCode: true } },
          },
          orderBy: { stepNo: 'asc' },
        },
      },
    });
    if (!approval) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Approval not found',
        details: {},
      });
    }

    const activeStep = approval.steps.find(
      (s) => s.stepNo === approval.currentStep,
    );
    const isRequester = approval.requesterId === actor.id;
    const isHrAdmin = actor.role === Role.HR || actor.role === Role.ADMIN;
    const isAssigned = approval.steps.some(
      (s) => s.assigneeId === actor.id || s.approverId === actor.id,
    );
    const isEligiblePool =
      activeStep &&
      !activeStep.assigneeId &&
      ((activeStep.roleRequired === ApprovalStepRole.HR && actor.role === Role.HR) ||
        (activeStep.roleRequired === ApprovalStepRole.ADMIN &&
          actor.role === Role.ADMIN));
    const isDirectManager = approval.requester.managerId === actor.id;

    if (!isRequester && !isHrAdmin && !isAssigned && !isEligiblePool && !isDirectManager) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You do not have permission to view this approval',
        details: {},
      });
    }

    const [auditEvents, repointReasons, summaries] = await Promise.all([
      this.prisma.auditLog.findMany({
        where: { entityType: 'APPROVAL', entityId: approval.id },
        include: {
          actor: { select: { id: true, employeeCode: true, name: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.loadLatestRepointReasons([approval.id]),
      this.loadEntitySummaries([approval]),
    ]);

    const ageing = computeAgeing({
      submittedAt: approval.createdAt,
      lastActionAt: approval.lastActionAt,
      activatedAt: activeStep?.activatedAt ?? null,
      ...thresholds,
    });

    const currentApprover = activeStep
      ? await this.buildCurrentApprover(
          activeStep,
          approval.requesterId,
          repointReasons.get(approval.id),
        )
      : null;

    return {
      id: approval.id,
      entityType: approval.entityType,
      entityId: approval.entityId,
      requester: {
        id: approval.requester.id,
        employeeCode: approval.requester.employeeCode,
        name: approval.requester.name,
        department: approval.requester.department,
      },
      currentStep: approval.currentStep,
      status: approval.status,
      ...ageing,
      currentApprover,
      summary: summaries.get(`${approval.entityType}:${approval.entityId}`) ?? {},
      steps: approval.steps.map((s) => ({
        stepNo: s.stepNo,
        roleRequired: s.roleRequired,
        assignee: s.assignee,
        approver: s.approver,
        decision: s.decision,
        comment: s.comment,
        activatedAt: s.activatedAt ? s.activatedAt.toISOString() : null,
        decidedAt: s.decidedAt ? s.decidedAt.toISOString() : null,
      })),
      events: auditEvents.map((e) => ({
        id: e.id,
        action: e.action,
        actor: e.actor,
        before: e.before,
        after: e.after,
        createdAt: e.createdAt.toISOString(),
      })),
    };
  }

  async decide(
    approvalId: string,
    decision: 'APPROVED' | 'REJECTED',
    comment: string | undefined,
    actor: AuthUser,
    meta: ApprovalAuditMeta,
  ) {
    if (decision === 'REJECTED' && (!comment || !comment.trim())) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'A comment is mandatory when rejecting a request',
        details: { field: 'comment' },
      });
    }

    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        {
          id: string;
          status: ApprovalStatus;
          current_step: number;
          entity_type: ApprovalEntityType;
          entity_id: string;
          requester_id: string;
        }[]
      >`SELECT id, status, current_step, entity_type, entity_id, requester_id FROM approvals WHERE id = ${approvalId}::uuid AND deleted_at IS NULL FOR UPDATE`;

      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Approval not found',
          details: {},
        });
      }
      const approval = locked[0];
      if (approval.status !== ApprovalStatus.PENDING) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'This approval has already been decided',
          details: { status: approval.status },
        });
      }
      if (approval.requester_id === actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You cannot approve or reject your own request',
          details: {},
        });
      }

      const step = await tx.approvalStep.findFirst({
        where: {
          approvalId,
          stepNo: approval.current_step,
          deletedAt: null,
        },
      });
      if (!step || step.decision !== ApprovalDecision.PENDING) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'This approval step has already been decided',
          details: {},
        });
      }

      // Verify actor eligibility strictly
      if (step.assigneeId) {
        if (step.assigneeId !== actor.id) {
          throw new ForbiddenException({
            code: ERROR_CODES.FORBIDDEN,
            message: 'This approval step is assigned to another approver',
            details: {},
          });
        }
      } else if (step.roleRequired === ApprovalStepRole.MANAGER) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'This approval step is unassigned and awaits Admin reassignment',
          details: {},
        });
      } else if (
        (step.roleRequired === ApprovalStepRole.HR && actor.role !== Role.HR) ||
        (step.roleRequired === ApprovalStepRole.ADMIN &&
          actor.role !== Role.ADMIN)
      ) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: `Only ${step.roleRequired} may decide this step`,
          details: {},
        });
      }

      const now = new Date();
      await tx.approvalStep.update({
        where: { id: step.id },
        data: {
          decision:
            decision === 'APPROVED'
              ? ApprovalDecision.APPROVED
              : ApprovalDecision.REJECTED,
          approverId: actor.id,
          comment: comment?.trim() || null,
          decidedAt: now,
        },
      });

      const handler = this.handlers.get(approval.entity_type);

      if (decision === 'REJECTED') {
        await tx.approval.update({
          where: { id: approvalId },
          data: { status: ApprovalStatus.REJECTED, lastActionAt: now },
        });
        if (handler) {
          await handler.onReject(
            tx,
            approval.entity_id,
            actor.id,
            comment!.trim(),
            meta,
          );
        }
        await this.notifications.create(
          {
            userId: approval.requester_id,
            title: 'Request rejected',
            body: `Your ${approval.entity_type.replace(/_/g, ' ').toLowerCase()} request was rejected: ${comment!.trim()}`,
            entityType: 'APPROVAL',
            entityId: approvalId,
          },
          tx,
        );
        await this.audit.log(
          {
            actorId: actor.id,
            action: AUDIT_ACTIONS.APPROVAL_STEP_REJECTED,
            entityType: 'APPROVAL',
            entityId: approvalId,
            correlationId: meta.correlationId,
            after: {
              stepNo: step.stepNo,
              comment: comment!.trim(),
              status: ApprovalStatus.REJECTED,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return;
      }

      // Check if there is a next step
      const nextStep = await tx.approvalStep.findFirst({
        where: {
          approvalId,
          stepNo: approval.current_step + 1,
          deletedAt: null,
        },
      });

      if (nextStep && nextStep.decision === ApprovalDecision.PENDING) {
        await tx.approvalStep.update({
          where: { id: nextStep.id },
          data: { activatedAt: now },
        });
        await tx.approval.update({
          where: { id: approvalId },
          data: { currentStep: nextStep.stepNo, lastActionAt: now },
        });
        if (handler?.onStepAdvance) {
          await handler.onStepAdvance(tx, approval.entity_id, nextStep.roleRequired);
        }
        await this.notifications.create(
          {
            userId: approval.requester_id,
            title: 'Request moved to next approver',
            body: `Your ${approval.entity_type.replace(/_/g, ' ').toLowerCase()} request moved to ${nextStep.roleRequired}.`,
            entityType: 'APPROVAL',
            entityId: approvalId,
          },
          tx,
        );
      } else {
        await tx.approval.update({
          where: { id: approvalId },
          data: { status: ApprovalStatus.APPROVED, lastActionAt: now },
        });
        if (handler) {
          await handler.onApprove(tx, approval.entity_id, actor.id, meta);
        }
        await this.notifications.create(
          {
            userId: approval.requester_id,
            title: 'Request approved',
            body: `Your ${approval.entity_type.replace(/_/g, ' ').toLowerCase()} request has been approved.`,
            entityType: 'APPROVAL',
            entityId: approvalId,
          },
          tx,
        );
      }

      await this.audit.log(
        {
          actorId: actor.id,
          action: AUDIT_ACTIONS.APPROVAL_STEP_APPROVED,
          entityType: 'APPROVAL',
          entityId: approvalId,
          correlationId: meta.correlationId,
          after: {
            stepNo: step.stepNo,
            comment: comment?.trim() || null,
            nextStepNo: nextStep ? nextStep.stepNo : null,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return this.getDetail(approvalId, actor);
  }

  async reassign(
    approvalId: string,
    assigneeId: string,
    reason: string,
    actor: AuthUser,
    meta: ApprovalAuditMeta,
  ) {
    const target = await this.prisma.user.findFirst({
      where: { id: assigneeId, status: UserStatus.ACTIVE, deletedAt: null },
      select: { id: true, name: true, role: true },
    });
    if (!target) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Target assignee must be an active user',
        details: { field: 'assignee_id' },
      });
    }

    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; status: ApprovalStatus; current_step: number; requester_id: string }[]
      >`SELECT id, status, current_step, requester_id FROM approvals WHERE id = ${approvalId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Approval not found',
          details: {},
        });
      }
      const approval = locked[0];
      if (approval.status !== ApprovalStatus.PENDING) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Cannot reassign a completed approval',
          details: {},
        });
      }
      if (approval.requester_id === assigneeId) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Cannot assign an approval to the requester',
          details: { field: 'assignee_id' },
        });
      }

      const step = await tx.approvalStep.findFirst({
        where: { approvalId, stepNo: approval.current_step, deletedAt: null },
      });
      if (!step || step.decision !== ApprovalDecision.PENDING) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Current step is not pending',
          details: {},
        });
      }

      const now = new Date();
      // IMPORTANT per Section 8.1: reassignment updates lastActionAt and NEVER resets activatedAt.
      await tx.approvalStep.update({
        where: { id: step.id },
        data: { assigneeId },
      });
      await tx.approval.update({
        where: { id: approvalId },
        data: { lastActionAt: now },
      });
      await this.notifications.create(
        {
          userId: assigneeId,
          title: 'Approval assigned to you',
          body: `An approval step was reassigned to you. Reason: ${reason.trim()}`,
          entityType: 'APPROVAL',
          entityId: approvalId,
        },
        tx,
      );
      await this.audit.log(
        {
          actorId: actor.id,
          action: AUDIT_ACTIONS.APPROVAL_REASSIGNED,
          entityType: 'APPROVAL',
          entityId: approvalId,
          correlationId: meta.correlationId,
          before: { stepNo: step.stepNo, assigneeId: step.assigneeId },
          after: {
            stepNo: step.stepNo,
            assigneeId,
            assigneeName: target.name,
            reason: reason.trim(),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return this.getDetail(approvalId, actor);
  }
}
