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
  ApprovalStepRole,
  FilePurpose,
  Prisma,
  ReimbursementStatus,
  Role,
} from '@prisma/client';
import {
  AUDIT_ACTIONS,
  DEFAULT_CURRENCY,
  ERROR_CODES,
  SETTING_KEYS,
} from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { S3StorageService } from '../files/s3-storage.service.js';
import {
  ApprovalsService,
  type ApprovalAuditMeta,
} from '../approvals/approvals.service.js';
import { computeAgeing, formatPendingLabel } from '../approvals/ageing.util.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import { toDateOnlyUtc } from '../attendance/geofence.util.js';
import {
  classifyPaymentRoute,
  formatClaimNo,
  toSafePaise,
  validateReductionAmount,
} from './reimbursement.util.js';
import type {
  AddReimbursementItemDto,
  CreateReimbursementDto,
  ListReimbursementsQueryDto,
  MarkPaidBulkDto,
  MarkPaidDto,
  UpdateApprovedAmountDto,
} from './dto/reimbursement.dto.js';

@Injectable()
export class ReimbursementService implements OnModuleInit {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(S3StorageService) private readonly storage: S3StorageService,
    @Inject(ApprovalsService) private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit(): void {
    this.approvals.registerHandler(ApprovalEntityType.REIMBURSEMENT, {
      onStepAdvance: async (tx, entityId, _nextRole) => {
        await tx.reimbursementClaim.update({
          where: { id: entityId },
          data: { status: ReimbursementStatus.MANAGER_APPROVED },
        });
        await this.audit.log(
          {
            actorId: null,
            action: AUDIT_ACTIONS.REIMBURSEMENT_MANAGER_APPROVED,
            entityType: 'reimbursement_claim',
            entityId,
            after: { status: ReimbursementStatus.MANAGER_APPROVED },
          },
          tx,
        );
      },
      onApprove: async (tx, entityId, approverId, meta) => {
        const items = await tx.reimbursementItem.findMany({
          where: { claimId: entityId, deletedAt: null },
        });
        let totalApproved = 0n;
        for (const item of items) {
          const eff = item.approvedAmount ?? item.originalAmount;
          totalApproved += eff;
          if (item.approvedAmount === null) {
            await tx.reimbursementItem.update({
              where: { id: item.id },
              data: { approvedAmount: item.originalAmount },
            });
          }
        }
        await tx.reimbursementClaim.update({
          where: { id: entityId },
          data: { status: ReimbursementStatus.APPROVED, totalApproved },
        });
        await this.audit.log(
          {
            actorId: approverId,
            action: AUDIT_ACTIONS.REIMBURSEMENT_APPROVED,
            entityType: 'reimbursement_claim',
            entityId,
            correlationId: meta.correlationId,
            after: {
              status: ReimbursementStatus.APPROVED,
              totalApproved: toSafePaise(totalApproved),
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      },
      onReject: async (tx, entityId, approverId, comment, meta) => {
        await tx.reimbursementClaim.update({
          where: { id: entityId },
          data: { status: ReimbursementStatus.REJECTED },
        });
        await this.audit.log(
          {
            actorId: approverId,
            action: AUDIT_ACTIONS.REIMBURSEMENT_REJECTED,
            entityType: 'reimbursement_claim',
            entityId,
            correlationId: meta.correlationId,
            after: { status: ReimbursementStatus.REJECTED, comment },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      },
      getSummaries: async (entityIds) => {
        const rows = await this.prisma.reimbursementClaim.findMany({
          where: { id: { in: entityIds }, deletedAt: null },
          // SAFE fields only: NEVER expose bill URLs, storage keys, or bill images!
          select: {
            id: true,
            userId: true,
            claimNo: true,
            fromDate: true,
            toDate: true,
            totalOriginal: true,
            totalApproved: true,
            status: true,
            items: {
              where: { deletedAt: null },
              select: { id: true, billFile: { select: { sha256: true } } },
            },
          },
        });
        const dupMap = await this.findDuplicateFlagByClaim(rows);
        const map = new Map<string, Record<string, unknown>>();
        for (const r of rows) {
          map.set(r.id, {
            claimNo: r.claimNo,
            fromDate: r.fromDate.toISOString().slice(0, 10),
            toDate: r.toDate.toISOString().slice(0, 10),
            totalOriginal: toSafePaise(r.totalOriginal),
            totalApproved: toSafePaise(r.totalApproved),
            currency: DEFAULT_CURRENCY,
            status: r.status,
            hasDuplicateBill: dupMap.get(r.id) ?? false,
          });
        }
        return map;
      },
    });
  }

  private async findDuplicateFlagByClaim(
    claims: {
      id: string;
      userId: string;
      items: { id: string; billFile: { sha256: string } }[];
    }[],
  ): Promise<Map<string, boolean>> {
    const out = new Map<string, boolean>();
    if (claims.length === 0) return out;
    const hashes = new Set<string>();
    const userIds = new Set<string>();
    for (const c of claims) {
      userIds.add(c.userId);
      for (const it of c.items) hashes.add(it.billFile.sha256);
    }
    if (hashes.size === 0) {
      for (const c of claims) out.set(c.id, false);
      return out;
    }
    const existing = await this.prisma.reimbursementItem.findMany({
      where: {
        deletedAt: null,
        claim: { userId: { in: Array.from(userIds) }, deletedAt: null },
        billFile: { sha256: { in: Array.from(hashes) } },
      },
      select: {
        id: true,
        claim: { select: { userId: true } },
        billFile: { select: { sha256: true } },
      },
    });
    const countsByUserHash = new Map<string, number>();
    for (const e of existing) {
      const k = `${e.claim.userId}:${e.billFile.sha256}`;
      countsByUserHash.set(k, (countsByUserHash.get(k) ?? 0) + 1);
    }
    for (const c of claims) {
      const dup = c.items.some(
        (it) => (countsByUserHash.get(`${c.userId}:${it.billFile.sha256}`) ?? 0) > 1,
      );
      out.set(c.id, dup);
    }
    return out;
  }

  private async generateNextClaimNo(
    tx: Prisma.TransactionClient,
    yearMonth: string,
  ): Promise<string> {
    // Transaction-scoped PostgreSQL advisory lock guarantees concurrency-safe RB-YYYYMM-#### sequence.
    const lockKey = `RB-${yearMonth}`;
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;
    const prefix = `RB-${yearMonth}-`;
    const rows = await tx.$queryRaw<{ claim_no: string }[]>`
      SELECT claim_no FROM reimbursement_claims
      WHERE claim_no LIKE ${prefix + '%'}
      ORDER BY claim_no DESC
      LIMIT 1
    `;
    let nextSeq = 1;
    if (rows.length > 0) {
      const tail = rows[0].claim_no.slice(prefix.length);
      const parsed = Number.parseInt(tail, 10);
      if (Number.isFinite(parsed) && parsed >= 1) nextSeq = parsed + 1;
    }
    return formatClaimNo(yearMonth, nextSeq);
  }

  async createDraft(
    actor: AuthUser,
    dto: CreateReimbursementDto,
    meta: ApprovalAuditMeta,
  ) {
    if (dto.to_date < dto.from_date) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'to_date cannot be earlier than from_date',
        details: { field: 'to_date' },
      });
    }
    const tz = await this.settings.getCompanyTimeZone();
    const ym = getCompanyLocalDate(tz).slice(0, 7).replace('-', '');

    const created = await this.prisma.$transaction(async (tx) => {
      const claimNo = await this.generateNextClaimNo(tx, ym);
      const claim = await tx.reimbursementClaim.create({
        data: {
          userId: actor.id,
          claimNo,
          fromDate: toDateOnlyUtc(dto.from_date),
          toDate: toDateOnlyUtc(dto.to_date),
          totalOriginal: 0n,
          totalApproved: 0n,
          paidAmount: 0n,
          status: ReimbursementStatus.DRAFT,
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_DRAFT_CREATED,
          entityType: 'reimbursement_claim',
          entityId: claim.id,
          correlationId: meta.correlationId,
          after: {
            claimNo,
            fromDate: dto.from_date,
            toDate: dto.to_date,
            status: ReimbursementStatus.DRAFT,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return claim;
    });

    return {
      id: created.id,
      claimNo: created.claimNo,
      fromDate: created.fromDate.toISOString().slice(0, 10),
      toDate: created.toDate.toISOString().slice(0, 10),
      totalOriginal: 0,
      totalApproved: 0,
      paidAmount: 0,
      currency: DEFAULT_CURRENCY,
      status: created.status,
      paymentRoute: 'unpaid',
      createdAt: created.createdAt.toISOString(),
    };
  }

  async addItem(
    actor: AuthUser,
    claimId: string,
    dto: AddReimbursementItemDto,
    meta: ApprovalAuditMeta,
  ) {
    if (!Number.isSafeInteger(dto.original_amount) || dto.original_amount <= 0) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'original_amount must be a positive safe integer in paise',
        details: { field: 'original_amount' },
      });
    }

    const file = await this.prisma.fileObject.findFirst({
      where: {
        id: dto.bill_file_id,
        ownerId: actor.id,
        purpose: FilePurpose.REIMBURSEMENT_BILL,
        deletedAt: null,
      },
      select: { id: true, sha256: true, originalFilename: true, mime: true, size: true },
    });
    if (!file) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Valid REIMBURSEMENT_BILL file owned by you is required',
        details: { field: 'bill_file_id' },
      });
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; user_id: string; status: ReimbursementStatus; from_date: Date; to_date: Date }[]
      >`SELECT id, user_id, status, from_date, to_date FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      const claim = locked[0];
      if (claim.user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only edit your own reimbursement claim',
          details: {},
        });
      }
      if (claim.status !== ReimbursementStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Items can only be added while claim is in DRAFT status',
          details: { status: claim.status },
        });
      }
      const fromStr = claim.from_date.toISOString().slice(0, 10);
      const toStr = claim.to_date.toISOString().slice(0, 10);
      if (dto.expense_date < fromStr || dto.expense_date > toStr) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `expense_date must fall between ${fromStr} and ${toStr}`,
          details: { field: 'expense_date', fromDate: fromStr, toDate: toStr },
        });
      }

      const item = await tx.reimbursementItem.create({
        data: {
          claimId,
          expenseDate: toDateOnlyUtc(dto.expense_date),
          category: dto.category,
          description: dto.description.trim(),
          originalAmount: BigInt(dto.original_amount),
          billFileId: file.id,
        },
      });

      const allItems = await tx.reimbursementItem.findMany({
        where: { claimId, deletedAt: null },
        select: { originalAmount: true },
      });
      const totalOriginal = allItems.reduce((acc, x) => acc + x.originalAmount, 0n);
      await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: { totalOriginal },
      });

      const duplicateCount = await tx.reimbursementItem.count({
        where: {
          deletedAt: null,
          id: { not: item.id },
          claim: { userId: actor.id, deletedAt: null },
          billFile: { sha256: file.sha256 },
        },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_ITEM_ADDED,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          after: {
            itemId: item.id,
            category: item.category,
            originalAmount: toSafePaise(item.originalAmount),
            duplicateBillDetected: duplicateCount > 0,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return { item, totalOriginal, duplicateBillFlag: duplicateCount > 0 };
    });

    return {
      id: result.item.id,
      expenseDate: result.item.expenseDate.toISOString().slice(0, 10),
      category: result.item.category,
      description: result.item.description,
      originalAmount: toSafePaise(result.item.originalAmount),
      currency: DEFAULT_CURRENCY,
      billFileId: file.id,
      billFilename: file.originalFilename,
      duplicateBillFlag: result.duplicateBillFlag,
      claimTotalOriginal: toSafePaise(result.totalOriginal),
    };
  }

  async removeItem(
    actor: AuthUser,
    claimId: string,
    itemId: string,
    meta: ApprovalAuditMeta,
  ) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; user_id: string; status: ReimbursementStatus }[]
      >`SELECT id, user_id, status FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      if (locked[0].user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only edit your own reimbursement claim',
          details: {},
        });
      }
      if (locked[0].status !== ReimbursementStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Items can only be removed while claim is in DRAFT status',
          details: { status: locked[0].status },
        });
      }
      const item = await tx.reimbursementItem.findFirst({
        where: { id: itemId, claimId, deletedAt: null },
      });
      if (!item) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim item not found',
          details: {},
        });
      }
      await tx.reimbursementItem.update({
        where: { id: itemId },
        data: { deletedAt: new Date() },
      });
      const remaining = await tx.reimbursementItem.findMany({
        where: { claimId, deletedAt: null },
        select: { originalAmount: true },
      });
      const totalOriginal = remaining.reduce((acc, x) => acc + x.originalAmount, 0n);
      await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: { totalOriginal },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_ITEM_REMOVED,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          after: { itemId, totalOriginal: toSafePaise(totalOriginal) },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  async submit(actor: AuthUser, claimId: string, meta: ApprovalAuditMeta) {
    const out = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; user_id: string; status: ReimbursementStatus; claim_no: string }[]
      >`SELECT id, user_id, status, claim_no FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      const claim = locked[0];
      if (claim.user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only submit your own reimbursement claim',
          details: {},
        });
      }
      if (claim.status !== ReimbursementStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only DRAFT claims can be submitted',
          details: { status: claim.status },
        });
      }

      const items = await tx.reimbursementItem.findMany({
        where: { claimId, deletedAt: null },
      });
      if (items.length === 0) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Add at least one item with a bill before submitting',
          details: {},
        });
      }

      let totalOriginal = 0n;
      for (const it of items) {
        totalOriginal += it.originalAmount;
        await tx.reimbursementItem.update({
          where: { id: it.id },
          data: { approvedAmount: it.originalAmount },
        });
      }

      const { approvalId, firstActiveRole } = await this.approvals.createApproval(
        tx,
        {
          entityType: ApprovalEntityType.REIMBURSEMENT,
          entityId: claimId,
          requesterId: actor.id,
          meta,
        },
      );

      const saved = await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: {
          status: ReimbursementStatus.SUBMITTED,
          totalOriginal,
          totalApproved: totalOriginal,
          approvalId,
        },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_SUBMITTED,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          after: {
            claimNo: claim.claim_no,
            status: ReimbursementStatus.SUBMITTED,
            totalOriginal: toSafePaise(totalOriginal),
            approvalId,
            firstActiveRole,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return { saved, firstActiveRole };
    });

    return {
      id: out.saved.id,
      claimNo: out.saved.claimNo,
      status: out.saved.status,
      approvalId: out.saved.approvalId,
      firstActiveRole: out.firstActiveRole,
      totalOriginal: toSafePaise(out.saved.totalOriginal),
      totalApproved: toSafePaise(out.saved.totalApproved),
      currency: DEFAULT_CURRENCY,
    };
  }

  async updateItemApprovedAmount(
    actor: AuthUser,
    claimId: string,
    itemId: string,
    dto: UpdateApprovedAmountDto,
    meta: ApprovalAuditMeta,
  ) {
    if (!Number.isSafeInteger(dto.approved_amount) || dto.approved_amount < 0) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'approved_amount must be a non-negative safe integer in paise',
        details: { field: 'approved_amount' },
      });
    }

    const res = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; user_id: string; status: ReimbursementStatus; approval_id: string | null }[]
      >`SELECT id, user_id, status, approval_id FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      const claim = locked[0];
      if (claim.user_id === actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You cannot modify approved amounts on your own claim',
          details: {},
        });
      }
      if (
        claim.status !== ReimbursementStatus.SUBMITTED &&
        claim.status !== ReimbursementStatus.MANAGER_APPROVED
      ) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Approved amounts can only be adjusted while claim is pending approval',
          details: { status: claim.status },
        });
      }
      if (!claim.approval_id) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Claim has no active approval workflow',
          details: {},
        });
      }

      const approval = await tx.approval.findUniqueOrThrow({
        where: { id: claim.approval_id },
        include: { steps: { where: { deletedAt: null } } },
      });
      const step = approval.steps.find((s) => s.stepNo === approval.currentStep);
      const isEligible =
        step &&
        step.decision === ApprovalDecision.PENDING &&
        (step.assigneeId
          ? step.assigneeId === actor.id
          : (step.roleRequired === ApprovalStepRole.ADMIN && actor.role === Role.ADMIN) ||
            (step.roleRequired === ApprovalStepRole.HR && actor.role === Role.HR));
      if (!isEligible) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Only the currently eligible approver may adjust item amounts',
          details: {},
        });
      }

      const item = await tx.reimbursementItem.findFirst({
        where: { id: itemId, claimId, deletedAt: null },
      });
      if (!item) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim item not found',
          details: {},
        });
      }

      const nextApproved = BigInt(dto.approved_amount);
      const errMsg = validateReductionAmount(
        item.originalAmount,
        nextApproved,
        dto.approval_remark,
      );
      if (errMsg) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: errMsg,
          details: {
            originalAmount: toSafePaise(item.originalAmount),
            approvedAmount: dto.approved_amount,
          },
        });
      }

      await tx.reimbursementItem.update({
        where: { id: itemId },
        data: {
          approvedAmount: nextApproved,
          approvalRemark: dto.approval_remark?.trim() || null,
        },
      });

      const allItems = await tx.reimbursementItem.findMany({
        where: { claimId, deletedAt: null },
        select: { originalAmount: true, approvedAmount: true },
      });
      const totalApproved = allItems.reduce(
        (acc, x) => acc + (x.approvedAmount ?? x.originalAmount),
        0n,
      );
      await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: { totalApproved },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_ITEM_AMOUNT_UPDATED,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          before: {
            itemId,
            approvedAmount: toSafePaise(item.approvedAmount ?? item.originalAmount),
          },
          after: {
            itemId,
            originalAmount: toSafePaise(item.originalAmount),
            approvedAmount: toSafePaise(nextApproved),
            approvalRemark: dto.approval_remark?.trim() || null,
            totalApproved: toSafePaise(totalApproved),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return { totalApproved };
    });

    return {
      claimId,
      itemId,
      approvedAmount: dto.approved_amount,
      totalApproved: toSafePaise(res.totalApproved),
      currency: DEFAULT_CURRENCY,
    };
  }

  async cancel(actor: AuthUser, claimId: string, meta: ApprovalAuditMeta) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; user_id: string; status: ReimbursementStatus; approval_id: string | null }[]
      >`SELECT id, user_id, status, approval_id FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      const claim = locked[0];
      if (claim.user_id !== actor.id) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only cancel your own reimbursement claim',
          details: {},
        });
      }
      if (
        claim.status !== ReimbursementStatus.DRAFT &&
        claim.status !== ReimbursementStatus.SUBMITTED &&
        claim.status !== ReimbursementStatus.MANAGER_APPROVED
      ) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Claim cannot be cancelled in its current status',
          details: { status: claim.status },
        });
      }
      await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: { status: ReimbursementStatus.CANCELLED },
      });
      if (claim.approval_id) {
        await this.approvals.cancelApproval(tx, claim.approval_id, meta);
      }
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.REIMBURSEMENT_CANCELLED,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          before: { status: claim.status },
          after: { status: ReimbursementStatus.CANCELLED },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  async list(actor: AuthUser, query: ListReimbursementsQueryDto) {
    const scope = query.scope ?? 'mine';
    if (scope === 'all' && actor.role !== Role.HR && actor.role !== Role.ADMIN) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Only HR/Admin may view all claims',
        details: {},
      });
    }
    if (scope === 'team' && actor.role === Role.EMPLOYEE) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Employees cannot view team claims',
        details: {},
      });
    }

    const where: Prisma.ReimbursementClaimWhereInput = { deletedAt: null };
    if (scope === 'mine') {
      where.userId = actor.id;
    } else if (scope === 'team') {
      where.user = { managerId: actor.id, deletedAt: null };
      if (query.user_id) where.userId = query.user_id;
    } else {
      if (query.user_id) where.userId = query.user_id;
      if (query.department_id) {
        where.user = { departmentId: query.department_id, deletedAt: null };
      }
    }
    if (query.status) where.status = query.status;
    if (query.payment_route === 'payroll') {
      where.payrollItemId = { not: null };
    } else if (query.payment_route === 'manual') {
      where.status = ReimbursementStatus.PAID;
      where.payrollItemId = null;
    } else if (query.payment_route === 'unpaid') {
      where.status = { not: ReimbursementStatus.PAID };
      where.payrollItemId = null;
    }

    const [warnDays, overdueDays, rows] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, 2),
      this.settings.getNumber(SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, 5),
      this.prisma.reimbursementClaim.findMany({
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
          items: {
            where: { deletedAt: null },
            select: { id: true, billFile: { select: { sha256: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
    ]);

    const dupMap = await this.findDuplicateFlagByClaim(rows);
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
                  assignee: { select: { id: true, name: true, employeeCode: true } },
                },
                orderBy: { stepNo: 'asc' },
              },
            },
          })
        : [];
    const approvalMap = new Map(approvals.map((a) => [a.id, a]));

    return {
      currency: DEFAULT_CURRENCY,
      items: rows.map((r) => {
        const appr = r.approvalId ? approvalMap.get(r.approvalId) : undefined;
        const activeStep = appr?.steps.find((s) => s.stepNo === appr.currentStep);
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
          claimNo: r.claimNo,
          userId: r.userId,
          employeeCode: r.user.employeeCode,
          employeeName: r.user.name,
          departmentName: r.user.department?.name ?? 'Unassigned',
          fromDate: r.fromDate.toISOString().slice(0, 10),
          toDate: r.toDate.toISOString().slice(0, 10),
          itemCount: r.items.length,
          totalOriginal: toSafePaise(r.totalOriginal),
          totalApproved: toSafePaise(r.totalApproved),
          paidAmount: toSafePaise(r.paidAmount),
          currency: DEFAULT_CURRENCY,
          status: r.status,
          paymentRoute: classifyPaymentRoute(r.status, r.payrollItemId),
          payrollItemId: r.payrollItemId,
          paymentRef: r.paymentRef,
          paidAt: r.paidAt ? r.paidAt.toISOString() : null,
          hasDuplicateBill: dupMap.get(r.id) ?? false,
          approvalId: r.approvalId,
          pendingLabel,
          ageing,
          createdAt: r.createdAt.toISOString(),
        };
      }),
    };
  }

  private async assertCanViewClaim(claimId: string, actor: AuthUser) {
    const claim = await this.prisma.reimbursementClaim.findFirst({
      where: { id: claimId, deletedAt: null },
      include: {
        user: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            managerId: true,
            department: { select: { name: true } },
          },
        },
        items: {
          where: { deletedAt: null },
          include: {
            billFile: {
              select: {
                id: true,
                originalFilename: true,
                mime: true,
                size: true,
                sha256: true,
                storageKey: true,
              },
            },
          },
          orderBy: { expenseDate: 'asc' },
        },
      },
    });
    if (!claim) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Claim not found',
        details: {},
      });
    }
    const isOwner = claim.userId === actor.id;
    const isHrAdmin = actor.role === Role.HR || actor.role === Role.ADMIN;
    const isDirectManager = claim.user.managerId === actor.id;
    let isAssignedApprover = false;
    if (!isOwner && !isHrAdmin && !isDirectManager && claim.approvalId) {
      const cnt = await this.prisma.approvalStep.count({
        where: {
          approvalId: claim.approvalId,
          assigneeId: actor.id,
          deletedAt: null,
        },
      });
      isAssignedApprover = cnt > 0;
    }
    if (!isOwner && !isHrAdmin && !isDirectManager && !isAssignedApprover) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You do not have permission to view this claim',
        details: {},
      });
    }
    return claim;
  }

  async getDetail(claimId: string, actor: AuthUser) {
    const claim = await this.assertCanViewClaim(claimId, actor);
    const hashes = Array.from(new Set(claim.items.map((i) => i.billFile.sha256)));
    const matching =
      hashes.length > 0
        ? await this.prisma.reimbursementItem.findMany({
            where: {
              deletedAt: null,
              claim: { userId: claim.userId, deletedAt: null },
              billFile: { sha256: { in: hashes } },
            },
            select: { id: true, claimId: true, billFile: { select: { sha256: true } } },
          })
        : [];
    const byHash = new Map<string, number>();
    for (const m of matching) {
      byHash.set(m.billFile.sha256, (byHash.get(m.billFile.sha256) ?? 0) + 1);
    }

    return {
      id: claim.id,
      claimNo: claim.claimNo,
      user: {
        id: claim.user.id,
        employeeCode: claim.user.employeeCode,
        name: claim.user.name,
        departmentName: claim.user.department?.name ?? 'Unassigned',
      },
      fromDate: claim.fromDate.toISOString().slice(0, 10),
      toDate: claim.toDate.toISOString().slice(0, 10),
      totalOriginal: toSafePaise(claim.totalOriginal),
      totalApproved: toSafePaise(claim.totalApproved),
      paidAmount: toSafePaise(claim.paidAmount),
      currency: DEFAULT_CURRENCY,
      status: claim.status,
      paymentRoute: classifyPaymentRoute(claim.status, claim.payrollItemId),
      payrollItemId: claim.payrollItemId,
      paymentRef: claim.paymentRef,
      paidAt: claim.paidAt ? claim.paidAt.toISOString() : null,
      approvalId: claim.approvalId,
      hasDuplicateBill: claim.items.some(
        (i) => (byHash.get(i.billFile.sha256) ?? 0) > 1,
      ),
      items: claim.items.map((i) => ({
        id: i.id,
        expenseDate: i.expenseDate.toISOString().slice(0, 10),
        category: i.category,
        description: i.description,
        originalAmount: toSafePaise(i.originalAmount),
        approvedAmount:
          i.approvedAmount !== null ? toSafePaise(i.approvedAmount) : null,
        approvalRemark: i.approvalRemark,
        billFileId: i.billFileId,
        billFilename: i.billFile.originalFilename,
        billMime: i.billFile.mime,
        billSize: i.billFile.size,
        duplicateBillFlag: (byHash.get(i.billFile.sha256) ?? 0) > 1,
      })),
    };
  }

  async getBillUrl(
    claimId: string,
    itemId: string,
    disposition: string | undefined,
    actor: AuthUser,
    meta: ApprovalAuditMeta,
  ) {
    const claim = await this.assertCanViewClaim(claimId, actor);
    const item = claim.items.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Claim item not found',
        details: {},
      });
    }
    const ttl = Math.min(
      300,
      await this.settings.getNumber(SETTING_KEYS.SIGNED_URL_TTL_SECONDS, 300),
    );
    const disp = disposition === 'inline' ? 'inline' : 'attachment';
    await this.audit.log({
      actorId: actor.id,
      action: AUDIT_ACTIONS.REIMBURSEMENT_BILL_ACCESSED,
      entityType: 'reimbursement_claim',
      entityId: claimId,
      correlationId: meta.correlationId,
      after: { itemId, billFileId: item.billFileId, disposition: disp },
      ip: meta.ip,
      device: meta.device,
    });
    return this.storage.getSignedDownloadUrl({
      key: item.billFile.storageKey,
      expiresInSeconds: ttl,
      disposition: disp,
      filename: item.billFile.originalFilename ?? 'bill',
    });
  }

  async markPaid(
    actor: AuthUser,
    claimId: string,
    dto: MarkPaidDto,
    meta: ApprovalAuditMeta,
  ) {
    const paidAt = dto.paid_at ? new Date(dto.paid_at) : new Date();
    const res = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        {
          id: string;
          user_id: string;
          claim_no: string;
          status: ReimbursementStatus;
          total_approved: bigint;
          payroll_item_id: string | null;
        }[]
      >`SELECT id, user_id, claim_no, status, total_approved, payroll_item_id FROM reimbursement_claims WHERE id = ${claimId}::uuid AND deleted_at IS NULL FOR UPDATE`;
      if (locked.length === 0) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Claim not found',
          details: {},
        });
      }
      const c = locked[0];
      if (c.payroll_item_id !== null) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Claim is already attached to payroll and cannot be marked paid manually',
          details: { payrollItemId: c.payroll_item_id },
        });
      }
      if (c.status !== ReimbursementStatus.APPROVED) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Only APPROVED claims can be marked paid',
          details: { status: c.status },
        });
      }

      const saved = await tx.reimbursementClaim.update({
        where: { id: claimId },
        data: {
          status: ReimbursementStatus.PAID,
          paidAmount: c.total_approved,
          paidBy: actor.id,
          paidAt,
          paymentRef: dto.payment_ref.trim(),
        },
      });
      await this.notifications.create(
        {
          userId: c.user_id,
          title: 'Reimbursement paid',
          body: `Claim ${c.claim_no} has been marked paid (Ref: ${dto.payment_ref.trim()}).`,
          entityType: 'reimbursement_claim',
          entityId: claimId,
        },
        tx,
      );
      await this.audit.log(
        {
          actorId: actor.id,
          action: AUDIT_ACTIONS.REIMBURSEMENT_PAID,
          entityType: 'reimbursement_claim',
          entityId: claimId,
          correlationId: meta.correlationId,
          after: {
            claimNo: c.claim_no,
            status: ReimbursementStatus.PAID,
            paidAmount: toSafePaise(c.total_approved),
            paymentRef: dto.payment_ref.trim(),
            paymentRoute: 'manual',
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    return {
      id: res.id,
      claimNo: res.claimNo,
      status: res.status,
      paidAmount: toSafePaise(res.paidAmount),
      paymentRoute: 'manual',
      paymentRef: res.paymentRef,
      paidAt: res.paidAt?.toISOString() ?? null,
    };
  }

  async markPaidBulk(
    actor: AuthUser,
    dto: MarkPaidBulkDto,
    meta: ApprovalAuditMeta,
  ) {
    const uniqueIds = Array.from(new Set(dto.claim_ids)).sort();
    const paidAt = dto.paid_at ? new Date(dto.paid_at) : new Date();

    const paidClaims = await this.prisma.$transaction(async (tx) => {
      // Lock all claims strictly in sorted id ASC order to prevent deadlocks
      const results: { id: string; claimNo: string; paidAmount: number }[] = [];
      const errors: { claimId: string; reason: string }[] = [];
      for (const id of uniqueIds) {
        const locked = await tx.$queryRaw<
          {
            id: string;
            user_id: string;
            claim_no: string;
            status: ReimbursementStatus;
            total_approved: bigint;
            payroll_item_id: string | null;
          }[]
        >`SELECT id, user_id, claim_no, status, total_approved, payroll_item_id FROM reimbursement_claims WHERE id = ${id}::uuid AND deleted_at IS NULL FOR UPDATE`;
        if (locked.length === 0) {
          errors.push({ claimId: id, reason: 'NOT_FOUND' });
          continue;
        }
        const c = locked[0];
        if (c.payroll_item_id !== null) {
          errors.push({ claimId: id, reason: 'ATTACHED_TO_PAYROLL' });
          continue;
        }
        if (c.status !== ReimbursementStatus.APPROVED) {
          errors.push({ claimId: id, reason: `INVALID_STATUS_${c.status}` });
          continue;
        }
        await tx.reimbursementClaim.update({
          where: { id },
          data: {
            status: ReimbursementStatus.PAID,
            paidAmount: c.total_approved,
            paidBy: actor.id,
            paidAt,
            paymentRef: dto.payment_ref.trim(),
          },
        });
        await this.audit.log(
          {
            actorId: actor.id,
            action: AUDIT_ACTIONS.REIMBURSEMENT_PAID,
            entityType: 'reimbursement_claim',
            entityId: id,
            correlationId: meta.correlationId,
            after: {
              claimNo: c.claim_no,
              status: ReimbursementStatus.PAID,
              paidAmount: toSafePaise(c.total_approved),
              paymentRef: dto.payment_ref.trim(),
              paymentRoute: 'manual',
              bulk: true,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        results.push({
          id,
          claimNo: c.claim_no,
          paidAmount: toSafePaise(c.total_approved),
        });
      }

      if (errors.length > 0) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'One or more claims cannot be marked paid; bulk operation rolled back',
          details: { errors },
        });
      }
      return results;
    });

    return {
      count: paidClaims.length,
      totalPaid: toSafePaise(
        paidClaims.reduce((acc, x) => acc + BigInt(x.paidAmount), 0n),
      ),
      currency: DEFAULT_CURRENCY,
      items: paidClaims,
    };
  }
}
