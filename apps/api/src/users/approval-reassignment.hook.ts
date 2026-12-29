import { Injectable } from '@nestjs/common';
import { ApprovalDecision, ApprovalStepRole, Prisma } from '@prisma/client';
import { AUDIT_ACTIONS } from '@hrms/shared';

/**
 * Invoked inside the same DB transaction as manager reassignment or user
 * deactivation/deletion. Per OQ-07, a deactivated requester's own pending
 * requests are left untouched. Per Section 8.1, updates last_action_at,
 * never resets activated_at, and records APPROVAL audit rows for history.
 */
@Injectable()
export class ApprovalReassignmentHook {
  async repointManagerSteps(
    userId: string,
    newManagerId: string | null,
    tx: Prisma.TransactionClient,
    actorId?: string | null,
  ): Promise<void> {
    const affected = await tx.approvalStep.findMany({
      where: {
        roleRequired: ApprovalStepRole.MANAGER,
        decision: ApprovalDecision.PENDING,
        deletedAt: null,
        approval: {
          requesterId: userId,
          deletedAt: null,
        },
      },
      select: {
        id: true,
        approvalId: true,
        stepNo: true,
        assigneeId: true,
      },
    });
    if (affected.length === 0) return;

    const now = new Date();
    await tx.approvalStep.updateMany({
      where: { id: { in: affected.map((s) => s.id) } },
      data: { assigneeId: newManagerId },
    });

    const approvalIds = Array.from(new Set(affected.map((s) => s.approvalId)));
    await tx.approval.updateMany({
      where: { id: { in: approvalIds } },
      data: { lastActionAt: now },
    });

    for (const step of affected) {
      await tx.auditLog.create({
        data: {
          actorId: actorId ?? null,
          action: AUDIT_ACTIONS.APPROVAL_REPOINTED,
          entityType: 'APPROVAL',
          entityId: step.approvalId,
          before: { stepNo: step.stepNo, assigneeId: step.assigneeId },
          after: {
            stepNo: step.stepNo,
            assigneeId: newManagerId,
            reason: newManagerId ? 'MANAGER_CHANGED' : 'MANAGER_REMOVED',
          },
        },
      });
    }
  }

  async unassignApprover(
    userId: string,
    tx: Prisma.TransactionClient,
    actorId?: string | null,
  ): Promise<void> {
    const affected = await tx.approvalStep.findMany({
      where: {
        assigneeId: userId,
        decision: ApprovalDecision.PENDING,
        deletedAt: null,
      },
      select: {
        id: true,
        approvalId: true,
        stepNo: true,
        assigneeId: true,
      },
    });
    if (affected.length === 0) return;

    const now = new Date();
    await tx.approvalStep.updateMany({
      where: { id: { in: affected.map((s) => s.id) } },
      data: { assigneeId: null },
    });

    const approvalIds = Array.from(new Set(affected.map((s) => s.approvalId)));
    await tx.approval.updateMany({
      where: { id: { in: approvalIds } },
      data: { lastActionAt: now },
    });

    for (const step of affected) {
      await tx.auditLog.create({
        data: {
          actorId: actorId ?? null,
          action: AUDIT_ACTIONS.APPROVAL_REPOINTED,
          entityType: 'APPROVAL',
          entityId: step.approvalId,
          before: { stepNo: step.stepNo, assigneeId: step.assigneeId },
          after: {
            stepNo: step.stepNo,
            assigneeId: null,
            reason: 'APPROVER_DEACTIVATED',
          },
        },
      });
    }
  }
}
