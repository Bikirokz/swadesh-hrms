import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  AttendanceStatus,
  CorrectionStatus,
  FilePurpose,
  LeaveStatus,
  PaymentStatus,
  PayrollAdjustmentKind,
  PayrollRunStatus,
  Prisma,
  ReimbursementStatus,
  WeekoffStatus,
} from '@prisma/client';
import {
  AUDIT_ACTIONS,
  DEFAULT_CURRENCY,
  ERROR_CODES,
  SETTING_KEYS,
} from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { S3StorageService } from '../files/s3-storage.service.js';
import {
  decryptAesGcm,
  maskBankAccount,
  sha256Hex,
} from '../common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  diffDaysInclusive,
  getMonthDateRange,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';
import {
  type AllowanceLine,
  type ComputedPayrollDeductions,
  type ComputedPayrollEarnings,
  type DeductionLine,
  type SalarySnapshot,
  computeItemTotals,
  computePaidDayUnitsForDate,
  computePostLockPaidDaysAmount,
  dayUnitsToDecimalStr,
  decimalToDayUnits,
  formatMonthShortYear,
  getSnapshotMonthlyEarningsPaise,
  parseSalarySnapshotJson,
  prorateComponentPaise,
  toSafePaise,
  validateBankForPayout,
} from './payroll-calc.util.js';
import { resolveBankFormatAdapter } from './bank-format.adapter.js';
import type {
  CreatePayrollAdjustmentDto,
  CreatePayrollRunDto,
  CreateSalaryStructureDto,
  DeletePayrollAdjustmentDto,
  GeneratePayoutSheetDto,
  ListPayrollAdjustmentsQueryDto,
  ListPayrollRunsQueryDto,
  ListSalaryStructuresQueryDto,
  LockPayrollRunDto,
  MarkPayrollPaidDto,
  UpdatePayrollAdjustmentDto,
  UpdatePayrollItemDto,
} from './dto/payroll.dto.js';

export interface PayrollAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

export interface CheckIssue {
  code: string;
  message: string;
  userId?: string;
  employeeCode?: string;
  employeeName?: string;
  entityId?: string;
  date?: string;
}

export interface PreLockChecksResult {
  runId: string;
  status: PayrollRunStatus;
  canLock: boolean;
  requiresOverride: boolean;
  hardBlockers: CheckIssue[];
  overrideableBlockers: CheckIssue[];
  warnings: CheckIssue[];
  reimbursementsToAttach: {
    enabled: boolean;
    claimCount: number;
    totalApprovedPaise: number;
  };
}

function monthIndex(year: number, month: number): number {
  return year * 12 + month;
}

function serializeDateOnly(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parseOtherAllowances(raw: unknown): AllowanceLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((x) => {
    const o = (x ?? {}) as Record<string, unknown>;
    return {
      name: String(o.name ?? ''),
      amountPaise: toSafePaise((o.amountPaise ?? o.amount_paise ?? 0) as number | string),
    };
  });
}

function parseComputedDeductions(raw: unknown): ComputedPayrollDeductions {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const otherRaw = Array.isArray(o.otherDeductions) ? o.otherDeductions : [];
  return {
    pfPaise: toSafePaise((o.pfPaise ?? 0) as number | string),
    esiPaise: toSafePaise((o.esiPaise ?? 0) as number | string),
    ptPaise: toSafePaise((o.ptPaise ?? 0) as number | string),
    tdsPaise: toSafePaise((o.tdsPaise ?? 0) as number | string),
    otherDeductions: otherRaw.map((x) => {
      const d = (x ?? {}) as Record<string, unknown>;
      return {
        name: String(d.name ?? ''),
        amountPaise: toSafePaise((d.amountPaise ?? d.amount_paise ?? 0) as number | string),
      };
    }),
    deductionAdjustmentsPaise: toSafePaise((o.deductionAdjustmentsPaise ?? 0) as number | string),
  };
}

function sumDeductionsBase(d: ComputedPayrollDeductions): bigint {
  let total = BigInt(d.pfPaise) + BigInt(d.esiPaise) + BigInt(d.ptPaise) + BigInt(d.tdsPaise);
  for (const line of d.otherDeductions) {
    total += BigInt(line.amountPaise);
  }
  return total;
}

@Injectable()
export class PayrollService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(S3StorageService) private readonly storage: S3StorageService,
  ) {}

  private serializeSalaryStructure(s: {
    id: string;
    userId: string;
    effectiveFrom: Date;
    basic: bigint;
    hra: bigint;
    otherAllowances: Prisma.JsonValue;
    pfApplicable: boolean;
    esiApplicable: boolean;
    ptApplicable: boolean;
    pfMonthly: bigint;
    esiMonthly: bigint;
    ptMonthly: bigint;
    tdsMonthly: bigint;
    createdAt: Date;
    user?: { employeeCode: string; name: string; department?: { name: string } | null };
  }) {
    const otherAllowances = parseOtherAllowances(s.otherAllowances);
    const totalMonthlyPaise =
      s.basic +
      s.hra +
      otherAllowances.reduce((acc, a) => acc + BigInt(a.amountPaise), 0n);
    return {
      id: s.id,
      userId: s.userId,
      employeeCode: s.user?.employeeCode ?? null,
      employeeName: s.user?.name ?? null,
      departmentName: s.user?.department?.name ?? null,
      effectiveFrom: serializeDateOnly(s.effectiveFrom),
      currency: DEFAULT_CURRENCY,
      basicPaise: toSafePaise(s.basic),
      hraPaise: toSafePaise(s.hra),
      otherAllowances,
      totalMonthlyPaise: toSafePaise(totalMonthlyPaise),
      pfApplicable: s.pfApplicable,
      esiApplicable: s.esiApplicable,
      ptApplicable: s.ptApplicable,
      pfMonthlyPaise: toSafePaise(s.pfMonthly),
      esiMonthlyPaise: toSafePaise(s.esiMonthly),
      ptMonthlyPaise: toSafePaise(s.ptMonthly),
      tdsMonthlyPaise: toSafePaise(s.tdsMonthly),
      createdAt: s.createdAt.toISOString(),
    };
  }

  private buildSnapshotFromStructure(s: {
    id: string;
    effectiveFrom: Date;
    basic: bigint;
    hra: bigint;
    otherAllowances: Prisma.JsonValue;
    pfApplicable: boolean;
    esiApplicable: boolean;
    ptApplicable: boolean;
    pfMonthly: bigint;
    esiMonthly: bigint;
    ptMonthly: bigint;
    tdsMonthly: bigint;
  }): SalarySnapshot {
    return {
      structureId: s.id,
      effectiveFrom: serializeDateOnly(s.effectiveFrom),
      basicPaise: toSafePaise(s.basic),
      hraPaise: toSafePaise(s.hra),
      otherAllowances: parseOtherAllowances(s.otherAllowances),
      pfApplicable: s.pfApplicable,
      esiApplicable: s.esiApplicable,
      ptApplicable: s.ptApplicable,
      pfMonthlyPaise: toSafePaise(s.pfMonthly),
      esiMonthlyPaise: toSafePaise(s.esiMonthly),
      ptMonthlyPaise: toSafePaise(s.ptMonthly),
      tdsMonthlyPaise: toSafePaise(s.tdsMonthly),
    };
  }

  // ==========================================================================
  // Salary Structures (Versioned, HR-only)
  // ==========================================================================

  async listSalaryStructures(query: ListSalaryStructuresQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const where: Prisma.SalaryStructureWhereInput = {
      deletedAt: null,
      ...(query.user_id ? { userId: query.user_id } : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.salaryStructure.count({ where }),
      this.prisma.salaryStructure.findMany({
        where,
        include: {
          user: {
            select: {
              employeeCode: true,
              name: true,
              department: { select: { name: true } },
            },
          },
        },
        orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);
    return {
      items: rows.map((r) => this.serializeSalaryStructure(r)),
      total,
      page,
      limit,
    };
  }

  async getSalaryStructure(id: string) {
    const row = await this.prisma.salaryStructure.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
      },
    });
    if (!row) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Salary structure not found',
        details: {},
      });
    }
    return this.serializeSalaryStructure(row);
  }

  async createSalaryStructure(
    dto: CreateSalaryStructureDto,
    meta: PayrollAuditMeta,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: dto.user_id },
      select: { id: true, employeeCode: true, name: true },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Employee not found',
        details: {},
      });
    }

    const otherAllowances: AllowanceLine[] = (dto.other_allowances ?? []).map((a) => ({
      name: a.name.trim(),
      amountPaise: a.amount_paise,
    }));

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const s = await tx.salaryStructure.create({
          data: {
            userId: dto.user_id,
            effectiveFrom: toDateOnlyUtc(dto.effective_from),
            basic: BigInt(dto.basic),
            hra: BigInt(dto.hra),
            otherAllowances: otherAllowances as unknown as Prisma.InputJsonValue,
            pfApplicable: dto.pf_applicable ?? false,
            esiApplicable: dto.esi_applicable ?? false,
            ptApplicable: dto.pt_applicable ?? false,
            pfMonthly: BigInt(dto.pf_monthly ?? 0),
            esiMonthly: BigInt(dto.esi_monthly ?? 0),
            ptMonthly: BigInt(dto.pt_monthly ?? 0),
            tdsMonthly: BigInt(dto.tds_monthly ?? 0),
          },
          include: {
            user: {
              select: {
                employeeCode: true,
                name: true,
                department: { select: { name: true } },
              },
            },
          },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.SALARY_STRUCTURE_CREATED,
            entityType: 'salary_structure',
            entityId: s.id,
            correlationId: meta.correlationId,
            after: {
              userId: s.userId,
              employeeCode: user.employeeCode,
              effectiveFrom: dto.effective_from,
              basicPaise: dto.basic,
              hraPaise: dto.hra,
              otherAllowancesCount: otherAllowances.length,
              pfMonthlyPaise: dto.pf_monthly ?? 0,
              esiMonthlyPaise: dto.esi_monthly ?? 0,
              ptMonthlyPaise: dto.pt_monthly ?? 0,
              tdsMonthlyPaise: dto.tds_monthly ?? 0,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return s;
      });
      return this.serializeSalaryStructure(created);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: `Salary structure already exists for ${user.employeeCode} effective ${dto.effective_from}`,
          details: {},
        });
      }
      throw err;
    }
  }

  // ==========================================================================
  // Scope & Calculation Helpers
  // ==========================================================================

  private async getInScopeUsers(
    tx: Prisma.TransactionClient | PrismaService,
    monthStartStr: string,
    monthEndStr: string,
  ) {
    // Section 7.5 clarification 1 & Section 15 item 8:
    // Employment period overlaps the month REGARDLESS of status or deleted_at.
    return tx.user.findMany({
      where: {
        dateOfJoining: { lte: toDateOnlyUtc(monthEndStr) },
        OR: [
          { dateOfExit: null },
          { dateOfExit: { gte: toDateOnlyUtc(monthStartStr) } },
        ],
      },
      include: {
        department: { select: { id: true, name: true } },
      },
      orderBy: { id: 'asc' },
    });
  }

  private async getEligibleUnappliedAdjustments(
    tx: Prisma.TransactionClient | PrismaService,
    run: { id: string; year: number; month: number },
    lockRows = false,
  ) {
    if (lockRows) {
      await tx.$queryRaw`
        SELECT id FROM payroll_adjustments
        WHERE deleted_at IS NULL AND applied_in_run_id IS NULL
        ORDER BY id ASC
        FOR UPDATE
      `;
    }

    const rows = await tx.payrollAdjustment.findMany({
      where: { deletedAt: null, appliedInRunId: null },
      include: {
        sourceRun: { select: { id: true, year: true, month: true, status: true, calendarDays: true } },
        targetRun: { select: { id: true, year: true, month: true, status: true } },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });

    const curIdx = monthIndex(run.year, run.month);
    return rows.filter((a) => {
      if (a.targetRunId === run.id) return true;
      if (a.targetRunId === null && a.sourceRunId !== null && a.sourceRun) {
        return monthIndex(a.sourceRun.year, a.sourceRun.month) < curIdx;
      }
      return false;
    });
  }

  private async computeRunItems(
    tx: Prisma.TransactionClient,
    run: { id: string; year: number; month: number; calendarDays: number; status: PayrollRunStatus },
    opts: { lockAdjustments?: boolean; preserveManualDeductions?: boolean },
  ): Promise<{
    missingSalaryUsers: Array<{ id: string; employeeCode: string; name: string }>;
    hardBlockers: CheckIssue[];
    computedCount: number;
  }> {
    const monthStr = `${run.year}-${String(run.month).padStart(2, '0')}`;
    const { from: monthStartStr, to: monthEndStr, daysInMonth } = getMonthDateRange(monthStr);
    const monthStart = toDateOnlyUtc(monthStartStr);
    const monthEnd = toDateOnlyUtc(monthEndStr);

    const users = await this.getInScopeUsers(tx, monthStartStr, monthEndStr);
    const userIds = users.map((u) => u.id);

    const [
      allStructures,
      allAttendance,
      allApprovedLeaves,
      existingItems,
      eligibleAdjustments,
    ] = await Promise.all([
      userIds.length > 0
        ? tx.salaryStructure.findMany({
            where: {
              userId: { in: userIds },
              effectiveFrom: { lte: monthEnd },
              deletedAt: null,
            },
            orderBy: [{ userId: 'asc' }, { effectiveFrom: 'desc' }],
          })
        : [],
      userIds.length > 0
        ? tx.attendance.findMany({
            where: {
              userId: { in: userIds },
              date: { gte: monthStart, lte: monthEnd },
              deletedAt: null,
            },
          })
        : [],
      userIds.length > 0
        ? tx.leaveRequest.findMany({
            where: {
              userId: { in: userIds },
              status: LeaveStatus.APPROVED,
              fromDate: { lte: monthEnd },
              toDate: { gte: monthStart },
              deletedAt: null,
            },
            include: { leaveType: { select: { isPaid: true } } },
          })
        : [],
      tx.payrollItem.findMany({
        where: { runId: run.id, deletedAt: null },
      }),
      this.getEligibleUnappliedAdjustments(tx, run, opts.lockAdjustments),
    ]);

    const latestStructureByUser = new Map<string, (typeof allStructures)[number]>();
    for (const s of allStructures) {
      if (!latestStructureByUser.has(s.userId)) {
        latestStructureByUser.set(s.userId, s);
      }
    }

    const attByUserDate = new Map<string, AttendanceStatus>();
    for (const a of allAttendance) {
      attByUserDate.set(`${a.userId}:${serializeDateOnly(a.date)}`, a.status);
    }

    const paidFullLeaveDates = new Set<string>();
    const paidHalfLeaveDates = new Set<string>();
    for (const lr of allApprovedLeaves) {
      if (!lr.leaveType.isPaid) continue;
      let cursor = serializeDateOnly(lr.fromDate) < monthStartStr
        ? monthStartStr
        : serializeDateOnly(lr.fromDate);
      const end = serializeDateOnly(lr.toDate) > monthEndStr
        ? monthEndStr
        : serializeDateOnly(lr.toDate);
      while (cursor <= end) {
        const key = `${lr.userId}:${cursor}`;
        if (lr.isHalfDay) paidHalfLeaveDates.add(key);
        else paidFullLeaveDates.add(key);
        cursor = addDaysToDateStr(cursor, 1);
      }
    }

    const existingItemByUser = new Map(existingItems.map((i) => [i.userId, i]));

    // Source snapshots for post-lock PAID_DAYS adjustments (Option A)
    const sourceRunIds = Array.from(
      new Set(
        eligibleAdjustments
          .filter((a) => a.kind === PayrollAdjustmentKind.PAID_DAYS && a.sourceRunId)
          .map((a) => a.sourceRunId as string),
      ),
    );
    const sourceItems =
      sourceRunIds.length > 0
        ? await tx.payrollItem.findMany({
            where: { runId: { in: sourceRunIds }, deletedAt: null },
            include: { run: { select: { id: true, year: true, month: true, calendarDays: true } } },
          })
        : [];
    const sourceItemByKey = new Map(
      sourceItems.map((si) => [`${si.runId}:${si.userId}`, si]),
    );

    const adjByUser = new Map<string, typeof eligibleAdjustments>();
    for (const adj of eligibleAdjustments) {
      const list = adjByUser.get(adj.userId) ?? [];
      list.push(adj);
      adjByUser.set(adj.userId, list);
    }

    const missingSalaryUsers: Array<{ id: string; employeeCode: string; name: string }> = [];
    const hardBlockers: CheckIssue[] = [];
    const userMap = new Map(users.map((u) => [u.id, u]));
    let computedCount = 0;

    for (const user of users) {
      const structure = latestStructureByUser.get(user.id);
      if (!structure) {
        missingSalaryUsers.push({
          id: user.id,
          employeeCode: user.employeeCode,
          name: user.name,
        });
        hardBlockers.push({
          code: ERROR_CODES.MISSING_SALARY_STRUCTURE,
          message: `No effective salary structure on or before ${monthEndStr}`,
          userId: user.id,
          employeeCode: user.employeeCode,
          employeeName: user.name,
        });
        continue;
      }

      const joinStr = serializeDateOnly(user.dateOfJoining);
      const exitStr = user.dateOfExit ? serializeDateOnly(user.dateOfExit) : null;
      const scopeStart = joinStr > monthStartStr ? joinStr : monthStartStr;
      const scopeEnd = exitStr && exitStr < monthEndStr ? exitStr : monthEndStr;
      const daysInScope = diffDaysInclusive(scopeStart, scopeEnd);
      const daysInScopeUnits = daysInScope * 100;

      let basePaidDayUnits = 0;
      let cursor = scopeStart;
      while (cursor <= scopeEnd) {
        const key = `${user.id}:${cursor}`;
        basePaidDayUnits += computePaidDayUnitsForDate({
          attendanceStatus: attByUserDate.get(key) ?? null,
          hasApprovedPaidFullDayLeave: paidFullLeaveDates.has(key),
          hasApprovedPaidHalfDayLeave: paidHalfLeaveDates.has(key),
        });
        cursor = addDaysToDateStr(cursor, 1);
      }

      const userAdjs = adjByUser.get(user.id) ?? [];
      let draftPaidDaysDeltaUnits = 0;
      let earningAdjPaise = 0n;
      let postLockPaidDaysAdjPaise = 0n;
      let deductionAdjPaise = 0n;
      const adjustmentDetails: ComputedPayrollEarnings['adjustmentDetails'] = [];

      for (const adj of userAdjs) {
        if (adj.kind === PayrollAdjustmentKind.EARNING) {
          earningAdjPaise += adj.amount;
          adjustmentDetails.push({
            id: adj.id,
            kind: adj.kind,
            sourceRunId: adj.sourceRunId,
            paidDaysDelta: null,
            amountPaise: toSafePaise(adj.amount),
            reason: adj.reason,
          });
        } else if (adj.kind === PayrollAdjustmentKind.DEDUCTION) {
          deductionAdjPaise += adj.amount;
          adjustmentDetails.push({
            id: adj.id,
            kind: adj.kind,
            sourceRunId: adj.sourceRunId,
            paidDaysDelta: null,
            amountPaise: toSafePaise(adj.amount),
            reason: adj.reason,
          });
        } else if (adj.kind === PayrollAdjustmentKind.PAID_DAYS) {
          const deltaUnits = adj.paidDaysDelta ? decimalToDayUnits(adj.paidDaysDelta) : 0;
          if (deltaUnits === 0) {
            hardBlockers.push({
              code: 'UNRESOLVED_POST_LOCK_MARKER',
              message: `Unresolved zero-delta PAID_DAYS placeholder marker: ${adj.reason}`,
              userId: user.id,
              employeeCode: user.employeeCode,
              employeeName: user.name,
              entityId: adj.id,
            });
            continue;
          }

          if (!adj.sourceRunId) {
            // DRAFT-run adjustment: modifies paid_days before proration, stored amount = 0.
            draftPaidDaysDeltaUnits += deltaUnits;
            adjustmentDetails.push({
              id: adj.id,
              kind: adj.kind,
              sourceRunId: null,
              paidDaysDelta: dayUnitsToDecimalStr(deltaUnits),
              amountPaise: 0,
              reason: adj.reason,
            });
          } else {
            // Post-lock carry-forward adjustment (OQ-12 Option A).
            const sourceItem = sourceItemByKey.get(`${adj.sourceRunId}:${user.id}`);
            const sourceSnapshot = sourceItem
              ? parseSalarySnapshotJson(sourceItem.salarySnapshot)
              : null;
            const sourceCalDays = sourceItem?.run.calendarDays ?? 0;
            if (!sourceItem || !sourceSnapshot || sourceCalDays <= 0) {
              hardBlockers.push({
                code: 'MISSING_SOURCE_SNAPSHOT',
                message: `Post-lock PAID_DAYS adjustment is missing locked source salary snapshot or calendar days`,
                userId: user.id,
                employeeCode: user.employeeCode,
                employeeName: user.name,
                entityId: adj.id,
              });
              continue;
            }
            const sourceMonthlyEarnings = getSnapshotMonthlyEarningsPaise(sourceSnapshot);
            const derivedAmount = computePostLockPaidDaysAmount({
              sourceMonthlyEarningsPaise: sourceMonthlyEarnings,
              sourceCalendarDays: sourceCalDays,
              paidDaysDeltaUnits: deltaUnits,
            });
            postLockPaidDaysAdjPaise += derivedAmount;
            if (adj.amount !== derivedAmount) {
              await tx.payrollAdjustment.update({
                where: { id: adj.id },
                data: { amount: derivedAmount },
              });
            }
            adjustmentDetails.push({
              id: adj.id,
              kind: adj.kind,
              sourceRunId: adj.sourceRunId,
              paidDaysDelta: dayUnitsToDecimalStr(deltaUnits),
              amountPaise: toSafePaise(derivedAmount),
              reason: adj.reason,
            });
          }
        }
      }

      const adjustedPaidDayUnits = basePaidDayUnits + draftPaidDaysDeltaUnits;
      if (adjustedPaidDayUnits < 0 || adjustedPaidDayUnits > daysInScopeUnits) {
        hardBlockers.push({
          code: ERROR_CODES.PAID_DAYS_OUT_OF_RANGE,
          message: `Adjusted paid days (${dayUnitsToDecimalStr(adjustedPaidDayUnits)}) outside [0.00, ${daysInScope}.00]`,
          userId: user.id,
          employeeCode: user.employeeCode,
          employeeName: user.name,
        });
        continue;
      }

      const lopDayUnits = daysInScopeUnits - adjustedPaidDayUnits;
      const snapshot = this.buildSnapshotFromStructure(structure);

      const basicProrated = prorateComponentPaise(
        BigInt(snapshot.basicPaise),
        adjustedPaidDayUnits,
        daysInMonth,
      );
      const hraProrated = prorateComponentPaise(
        BigInt(snapshot.hraPaise),
        adjustedPaidDayUnits,
        daysInMonth,
      );
      const otherProrated: AllowanceLine[] = snapshot.otherAllowances.map((a) => ({
        name: a.name,
        amountPaise: toSafePaise(
          prorateComponentPaise(BigInt(a.amountPaise), adjustedPaidDayUnits, daysInMonth),
        ),
      }));
      const baseEarningsSum =
        basicProrated +
        hraProrated +
        otherProrated.reduce((acc, a) => acc + BigInt(a.amountPaise), 0n);

      const existingItem = existingItemByUser.get(user.id);
      const prevDeductions =
        opts.preserveManualDeductions && existingItem
          ? parseComputedDeductions(existingItem.deductions)
          : null;

      const deductions: ComputedPayrollDeductions = prevDeductions
        ? {
            ...prevDeductions,
            deductionAdjustmentsPaise: toSafePaise(deductionAdjPaise),
          }
        : {
            pfPaise: snapshot.pfMonthlyPaise,
            esiPaise: snapshot.esiMonthlyPaise,
            ptPaise: snapshot.ptMonthlyPaise,
            tdsPaise: snapshot.tdsMonthlyPaise,
            otherDeductions: [],
            deductionAdjustmentsPaise: toSafePaise(deductionAdjPaise),
          };

      const baseDeductionsSum = sumDeductionsBase(deductions);
      const totals = computeItemTotals({
        earningsPaise: baseEarningsSum,
        earningAdjustmentsPaise: earningAdjPaise,
        postLockPaidDaysAdjustmentsPaise: postLockPaidDaysAdjPaise,
        deductionsPaise: baseDeductionsSum,
        deductionAdjustmentsPaise: deductionAdjPaise,
        reimbursementsAddedPaise: 0n,
      });

      const earnings: ComputedPayrollEarnings = {
        basicPaise: toSafePaise(basicProrated),
        hraPaise: toSafePaise(hraProrated),
        otherAllowances: otherProrated,
        earningAdjustmentsPaise: toSafePaise(earningAdjPaise),
        postLockPaidDaysAdjustmentsPaise: toSafePaise(postLockPaidDaysAdjPaise),
        adjustmentDetails,
      };

      await tx.payrollItem.upsert({
        where: { runId_userId: { runId: run.id, userId: user.id } },
        create: {
          runId: run.id,
          userId: user.id,
          paidDays: dayUnitsToDecimalStr(adjustedPaidDayUnits),
          lopDays: dayUnitsToDecimalStr(lopDayUnits),
          salarySnapshot: snapshot as unknown as Prisma.InputJsonValue,
          bankSnapshotEnc: user.bankAccountNoEnc,
          earnings: earnings as unknown as Prisma.InputJsonValue,
          deductions: deductions as unknown as Prisma.InputJsonValue,
          reimbursementsAdded: 0n,
          adjustmentsTotal: totals.adjustmentsTotalPaise,
          gross: totals.grossPaise,
          totalDeductions: totals.totalDeductionsPaise,
          netPay: totals.netPayPaise,
        },
        update: {
          paidDays: dayUnitsToDecimalStr(adjustedPaidDayUnits),
          lopDays: dayUnitsToDecimalStr(lopDayUnits),
          salarySnapshot: snapshot as unknown as Prisma.InputJsonValue,
          bankSnapshotEnc: user.bankAccountNoEnc,
          earnings: earnings as unknown as Prisma.InputJsonValue,
          deductions: deductions as unknown as Prisma.InputJsonValue,
          reimbursementsAdded: 0n,
          adjustmentsTotal: totals.adjustmentsTotalPaise,
          gross: totals.grossPaise,
          totalDeductions: totals.totalDeductionsPaise,
          netPay: totals.netPayPaise,
          deletedAt: null,
        },
      });
      computedCount++;
    }

    // Check any unresolved zero-delta markers for non-in-scope users still targeted at this run
    for (const adj of eligibleAdjustments) {
      if (userMap.has(adj.userId)) continue;
      if (adj.kind === PayrollAdjustmentKind.PAID_DAYS) {
        const deltaUnits = adj.paidDaysDelta ? decimalToDayUnits(adj.paidDaysDelta) : 0;
        if (deltaUnits === 0 && adj.targetRunId === run.id) {
          hardBlockers.push({
            code: 'UNRESOLVED_POST_LOCK_MARKER',
            message: `Unresolved zero-delta PAID_DAYS placeholder marker: ${adj.reason}`,
            userId: adj.userId,
            entityId: adj.id,
          });
        }
      }
    }

    return { missingSalaryUsers, hardBlockers, computedCount };
  }

  // ==========================================================================
  // Payroll Runs
  // ==========================================================================

  async listRuns(query: ListPayrollRunsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 24;
    const where: Prisma.PayrollRunWhereInput = {
      deletedAt: null,
      ...(query.year ? { year: query.year } : {}),
    };
    const [total, runs] = await Promise.all([
      this.prisma.payrollRun.count({ where }),
      this.prisma.payrollRun.findMany({
        where,
        include: {
          items: {
            where: { deletedAt: null },
            select: {
              gross: true,
              totalDeductions: true,
              reimbursementsAdded: true,
              netPay: true,
              paymentStatus: true,
            },
          },
        },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items: runs.map((r) => {
        let gross = 0n;
        let ded = 0n;
        let reimb = 0n;
        let net = 0n;
        let paidCount = 0;
        for (const it of r.items) {
          gross += it.gross;
          ded += it.totalDeductions;
          reimb += it.reimbursementsAdded;
          net += it.netPay;
          if (it.paymentStatus === PaymentStatus.PAID) paidCount++;
        }
        return {
          id: r.id,
          month: r.month,
          year: r.year,
          label: formatMonthShortYear(r.year, r.month),
          status: r.status,
          calendarDays: r.calendarDays,
          headcount: r.items.length,
          paidCount,
          currency: DEFAULT_CURRENCY,
          totalGrossPaise: toSafePaise(gross),
          totalDeductionsPaise: toSafePaise(ded),
          totalReimbursementsAddedPaise: toSafePaise(reimb),
          totalNetPayPaise: toSafePaise(net),
          lockedAt: r.lockedAt?.toISOString() ?? null,
          lockOverrideReason: r.lockOverrideReason,
          createdAt: r.createdAt.toISOString(),
        };
      }),
      total,
      page,
      limit,
    };
  }

  async createRun(dto: CreatePayrollRunDto, meta: PayrollAuditMeta) {
    const monthStr = `${dto.year}-${String(dto.month).padStart(2, '0')}`;
    const { daysInMonth } = getMonthDateRange(monthStr);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const run = await tx.payrollRun.create({
          data: {
            month: dto.month,
            year: dto.year,
            status: PayrollRunStatus.DRAFT,
            calendarDays: daysInMonth,
            createdBy: meta.actorId,
          },
        });
        const calc = await this.computeRunItems(tx, run, {
          lockAdjustments: false,
          preserveManualDeductions: false,
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.PAYROLL_RUN_CREATED,
            entityType: 'payroll_run',
            entityId: run.id,
            correlationId: meta.correlationId,
            after: {
              year: run.year,
              month: run.month,
              calendarDays: run.calendarDays,
              computedCount: calc.computedCount,
              missingSalaryCount: calc.missingSalaryUsers.length,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return { runId: run.id };
      });
      return this.getRun(result.runId);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: `Payroll run for ${formatMonthShortYear(dto.year, dto.month)} already exists`,
          details: {},
        });
      }
      throw err;
    }
  }

  async recalculateRun(runId: string, meta: PayrollAuditMeta) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: string; status: PayrollRunStatus; year: number; month: number; calendar_days: number }[]>`
        SELECT id, status, year, month, calendar_days FROM payroll_runs
        WHERE id = ${runId}::uuid AND deleted_at IS NULL FOR UPDATE
      `;
      if (locked.length === 0) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Payroll run not found', details: {} });
      }
      const r = locked[0];
      if (r.status !== PayrollRunStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Only DRAFT payroll runs can be recalculated',
          details: { status: r.status },
        });
      }
      const calc = await this.computeRunItems(
        tx,
        { id: r.id, year: r.year, month: r.month, calendarDays: r.calendar_days, status: r.status },
        { lockAdjustments: false, preserveManualDeductions: true },
      );
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_RUN_RECALCULATED,
          entityType: 'payroll_run',
          entityId: r.id,
          correlationId: meta.correlationId,
          after: { computedCount: calc.computedCount, missingSalaryCount: calc.missingSalaryUsers.length },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return this.getRun(runId);
  }

  async getRun(runId: string) {
    const run = await this.prisma.payrollRun.findFirst({
      where: { id: runId, deletedAt: null },
      include: {
        items: {
          where: { deletedAt: null },
          include: {
            user: {
              select: {
                id: true,
                employeeCode: true,
                name: true,
                status: true,
                dateOfJoining: true,
                dateOfExit: true,
                bankIfsc: true,
                bankAccountName: true,
                bankAccountNoEnc: true,
                bankDetailsUpdatedAt: true,
                department: { select: { id: true, name: true } },
              },
            },
            payslips: {
              where: { deletedAt: null },
              select: { id: true, publishedAt: true },
            },
            reimbursements: {
              where: { deletedAt: null },
              select: { id: true, claimNo: true, totalApproved: true, status: true },
            },
          },
          orderBy: { user: { employeeCode: 'asc' } },
        },
      },
    });
    if (!run) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Payroll run not found',
        details: {},
      });
    }

    let totalGross = 0n;
    let totalDed = 0n;
    let totalReimb = 0n;
    let totalNet = 0n;
    let paidNet = 0n;
    let unpaidNet = 0n;

    const items = run.items.map((it) => {
      totalGross += it.gross;
      totalDed += it.totalDeductions;
      totalReimb += it.reimbursementsAdded;
      totalNet += it.netPay;
      if (it.paymentStatus === PaymentStatus.PAID) paidNet += it.netPay;
      else unpaidNet += it.netPay;

      const bankEnc = run.status === PayrollRunStatus.DRAFT
        ? it.user.bankAccountNoEnc
        : it.bankSnapshotEnc;
      let bankAccountMasked: string | null = null;
      if (bankEnc) {
        try {
          bankAccountMasked = maskBankAccount(
            decryptAesGcm(bankEnc, this.config.bankEncryptionKey),
          );
        } catch {
          bankAccountMasked = '****';
        }
      }
      const bankChangedSinceRunCreated = Boolean(
        it.user.bankDetailsUpdatedAt && it.user.bankDetailsUpdatedAt > run.createdAt,
      );

      return {
        id: it.id,
        userId: it.userId,
        employeeCode: it.user.employeeCode,
        employeeName: it.user.name,
        employmentStatus: it.user.status,
        departmentId: it.user.department?.id ?? null,
        departmentName: it.user.department?.name ?? 'Unassigned',
        paidDays: dayUnitsToDecimalStr(decimalToDayUnits(it.paidDays)),
        lopDays: dayUnitsToDecimalStr(decimalToDayUnits(it.lopDays)),
        earnings: it.earnings,
        deductions: it.deductions,
        reimbursementsAddedPaise: toSafePaise(it.reimbursementsAdded),
        adjustmentsTotalPaise: toSafePaise(it.adjustmentsTotal),
        grossPaise: toSafePaise(it.gross),
        totalDeductionsPaise: toSafePaise(it.totalDeductions),
        netPayPaise: toSafePaise(it.netPay),
        paymentStatus: it.paymentStatus,
        paidAt: it.paidAt?.toISOString() ?? null,
        utr: it.utr,
        bankAccountMasked,
        bankIfsc: it.user.bankIfsc,
        bankAccountName: it.user.bankAccountName,
        bankDetailsUpdatedAt: it.user.bankDetailsUpdatedAt?.toISOString() ?? null,
        bankChangedSinceRunCreated,
        payslipId: it.payslips[0]?.id ?? null,
        payslipPublishedAt: it.payslips[0]?.publishedAt?.toISOString() ?? null,
        attachedReimbursements: it.reimbursements.map((rc) => ({
          id: rc.id,
          claimNo: rc.claimNo,
          totalApprovedPaise: toSafePaise(rc.totalApproved),
          status: rc.status,
        })),
      };
    });

    return {
      id: run.id,
      month: run.month,
      year: run.year,
      label: formatMonthShortYear(run.year, run.month),
      status: run.status,
      calendarDays: run.calendarDays,
      headcount: items.length,
      currency: DEFAULT_CURRENCY,
      totalGrossPaise: toSafePaise(totalGross),
      totalDeductionsPaise: toSafePaise(totalDed),
      totalReimbursementsAddedPaise: toSafePaise(totalReimb),
      totalNetPayPaise: toSafePaise(totalNet),
      paidNetPaise: toSafePaise(paidNet),
      unpaidNetPaise: toSafePaise(unpaidNet),
      lockedAt: run.lockedAt?.toISOString() ?? null,
      lockOverrideReason: run.lockOverrideReason,
      createdAt: run.createdAt.toISOString(),
      items,
    };
  }

  // ==========================================================================
  // Pre-lock Checks
  // ==========================================================================

  private async evaluateChecks(
    tx: Prisma.TransactionClient | PrismaService,
    run: {
      id: string;
      year: number;
      month: number;
      calendarDays: number;
      status: PayrollRunStatus;
      createdAt: Date;
    },
  ): Promise<PreLockChecksResult> {
    const monthStr = `${run.year}-${String(run.month).padStart(2, '0')}`;
    const { from: monthStartStr, to: monthEndStr } = getMonthDateRange(monthStr);
    const monthStart = toDateOnlyUtc(monthStartStr);
    const monthEnd = toDateOnlyUtc(monthEndStr);

    const users = await this.getInScopeUsers(tx, monthStartStr, monthEndStr);
    const userIds = users.map((u) => u.id);
    const userMap = new Map(users.map((u) => [u.id, u]));

    const hardBlockers: CheckIssue[] = [];
    const overrideableBlockers: CheckIssue[] = [];
    const warnings: CheckIssue[] = [];

    const [
      structures,
      items,
      missedCheckOuts,
      pendingLeaves,
      pendingWeekoffs,
      pendingCorrections,
      eligibleAdjustments,
      addReimbSetting,
      approvedReimbs,
    ] = await Promise.all([
      userIds.length > 0
        ? tx.salaryStructure.findMany({
            where: { userId: { in: userIds }, effectiveFrom: { lte: monthEnd }, deletedAt: null },
            select: { userId: true },
          })
        : [],
      tx.payrollItem.findMany({
        where: { runId: run.id, deletedAt: null },
        select: { userId: true, netPay: true, paidDays: true },
      }),
      userIds.length > 0
        ? tx.attendance.findMany({
            where: {
              userId: { in: userIds },
              date: { gte: monthStart, lte: monthEnd },
              missedCheckOut: true,
              deletedAt: null,
            },
            select: { id: true, userId: true, date: true },
          })
        : [],
      userIds.length > 0
        ? tx.leaveRequest.findMany({
            where: {
              userId: { in: userIds },
              status: { in: [LeaveStatus.PENDING_MANAGER, LeaveStatus.PENDING_HR] },
              fromDate: { lte: monthEnd },
              toDate: { gte: monthStart },
              deletedAt: null,
            },
            select: { id: true, userId: true, fromDate: true, toDate: true },
          })
        : [],
      userIds.length > 0
        ? tx.weekoffRequest.findMany({
            where: {
              userId: { in: userIds },
              status: WeekoffStatus.PENDING_HR,
              OR: [
                { weekoffDate: { gte: monthStart, lte: monthEnd } },
                { replacesDate: { gte: monthStart, lte: monthEnd } },
              ],
              deletedAt: null,
            },
            select: { id: true, userId: true, weekoffDate: true },
          })
        : [],
      userIds.length > 0
        ? tx.attendanceCorrection.findMany({
            where: {
              userId: { in: userIds },
              status: { in: [CorrectionStatus.PENDING_MANAGER, CorrectionStatus.PENDING_HR] },
              date: { gte: monthStart, lte: monthEnd },
              deletedAt: null,
            },
            select: { id: true, userId: true, date: true },
          })
        : [],
      this.getEligibleUnappliedAdjustments(tx, run, false),
      this.settings.getValue<boolean>(SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL, false),
      tx.reimbursementClaim.findMany({
        where: {
          status: ReimbursementStatus.APPROVED,
          payrollItemId: null,
          deletedAt: null,
          ...(userIds.length > 0 ? { userId: { in: userIds } } : { userId: { in: [] } }),
        },
        select: { id: true, userId: true, totalApproved: true },
      }),
    ]);

    const usersWithStructure = new Set(structures.map((s) => s.userId));
    const itemByUser = new Map(items.map((i) => [i.userId, i]));

    // Hard blocker 1: Missing effective salary structure (OQ-12)
    for (const u of users) {
      if (!usersWithStructure.has(u.id)) {
        hardBlockers.push({
          code: ERROR_CODES.MISSING_SALARY_STRUCTURE,
          message: `No effective salary structure on or before ${monthEndStr}`,
          userId: u.id,
          employeeCode: u.employeeCode,
          employeeName: u.name,
        });
      }
    }

    // Hard blocker 2 & 3: Unresolved 0-delta placeholder markers, missing source snapshots, out-of-range paid days
    const sourceRunIds = Array.from(
      new Set(
        eligibleAdjustments
          .filter((a) => a.kind === PayrollAdjustmentKind.PAID_DAYS && a.sourceRunId)
          .map((a) => a.sourceRunId as string),
      ),
    );
    const sourceItems =
      sourceRunIds.length > 0
        ? await tx.payrollItem.findMany({
            where: { runId: { in: sourceRunIds }, deletedAt: null },
            include: { run: { select: { calendarDays: true } } },
          })
        : [];
    const sourceItemByKey = new Map(
      sourceItems.map((si) => [`${si.runId}:${si.userId}`, si]),
    );

    const draftDeltasByUser = new Map<string, number>();
    for (const adj of eligibleAdjustments) {
      if (adj.kind !== PayrollAdjustmentKind.PAID_DAYS) continue;
      const u = userMap.get(adj.userId);
      const deltaUnits = adj.paidDaysDelta ? decimalToDayUnits(adj.paidDaysDelta) : 0;
      if (deltaUnits === 0) {
        hardBlockers.push({
          code: 'UNRESOLVED_POST_LOCK_MARKER',
          message: `Unresolved zero-delta PAID_DAYS placeholder marker: ${adj.reason}`,
          userId: adj.userId,
          employeeCode: u?.employeeCode,
          employeeName: u?.name,
          entityId: adj.id,
        });
        continue;
      }
      if (adj.sourceRunId) {
        const si = sourceItemByKey.get(`${adj.sourceRunId}:${adj.userId}`);
        const snap = si ? parseSalarySnapshotJson(si.salarySnapshot) : null;
        if (!si || !snap || si.run.calendarDays <= 0) {
          hardBlockers.push({
            code: 'MISSING_SOURCE_SNAPSHOT',
            message: 'Post-lock PAID_DAYS adjustment is missing locked source salary snapshot or calendar days',
            userId: adj.userId,
            employeeCode: u?.employeeCode,
            employeeName: u?.name,
            entityId: adj.id,
          });
        }
      } else {
        draftDeltasByUser.set(
          adj.userId,
          (draftDeltasByUser.get(adj.userId) ?? 0) + deltaUnits,
        );
      }
    }

    // Overrideable blocker checks
    for (const m of missedCheckOuts) {
      const u = userMap.get(m.userId);
      overrideableBlockers.push({
        code: 'MISSED_CHECK_OUT',
        message: `Unresolved missed check-out on ${serializeDateOnly(m.date)}`,
        userId: m.userId,
        employeeCode: u?.employeeCode,
        employeeName: u?.name,
        entityId: m.id,
        date: serializeDateOnly(m.date),
      });
    }
    for (const l of pendingLeaves) {
      const u = userMap.get(l.userId);
      overrideableBlockers.push({
        code: 'PENDING_LEAVE_REQUEST',
        message: `Pending leave request (${serializeDateOnly(l.fromDate)} to ${serializeDateOnly(l.toDate)})`,
        userId: l.userId,
        employeeCode: u?.employeeCode,
        employeeName: u?.name,
        entityId: l.id,
      });
    }
    for (const w of pendingWeekoffs) {
      const u = userMap.get(w.userId);
      overrideableBlockers.push({
        code: 'PENDING_WEEKOFF_REQUEST',
        message: `Pending week-off swap on ${serializeDateOnly(w.weekoffDate)}`,
        userId: w.userId,
        employeeCode: u?.employeeCode,
        employeeName: u?.name,
        entityId: w.id,
      });
    }
    for (const c of pendingCorrections) {
      const u = userMap.get(c.userId);
      overrideableBlockers.push({
        code: 'PENDING_ATTENDANCE_CORRECTION',
        message: `Pending attendance correction on ${serializeDateOnly(c.date)}`,
        userId: c.userId,
        employeeCode: u?.employeeCode,
        employeeName: u?.name,
        entityId: c.id,
      });
    }

    for (const u of users) {
      const item = itemByUser.get(u.id);
      if (item && item.netPay < 0n) {
        overrideableBlockers.push({
          code: 'NEGATIVE_NET_PAY',
          message: `Negative net pay (${item.netPay.toString()} paise); will be excluded from payout export and cannot be marked paid`,
          userId: u.id,
          employeeCode: u.employeeCode,
          employeeName: u.name,
        });
      }

      let plainAcct: string | null = null;
      if (u.bankAccountNoEnc) {
        try {
          plainAcct = decryptAesGcm(u.bankAccountNoEnc, this.config.bankEncryptionKey);
        } catch {
          plainAcct = null;
        }
      }
      const bankIssues = validateBankForPayout({
        bankAccountNo: plainAcct,
        bankIfsc: u.bankIfsc,
        bankAccountName: u.bankAccountName,
        netPayPaise: 1n, // check bank validity independent of net pay
      });
      if (bankIssues.length > 0) {
        overrideableBlockers.push({
          code: 'INVALID_BANK_DETAILS',
          message: `Bank details incomplete/invalid: ${bankIssues.join(', ')}`,
          userId: u.id,
          employeeCode: u.employeeCode,
          employeeName: u.name,
        });
      }
      if (u.bankDetailsUpdatedAt && u.bankDetailsUpdatedAt > run.createdAt) {
        warnings.push({
          code: 'BANK_DETAILS_CHANGED',
          message: `Bank details updated on ${u.bankDetailsUpdatedAt.toISOString()} after payroll run creation`,
          userId: u.id,
          employeeCode: u.employeeCode,
          employeeName: u.name,
        });
      }
    }

    const totalReimb = approvedReimbs.reduce((acc, c) => acc + c.totalApproved, 0n);

    return {
      runId: run.id,
      status: run.status,
      canLock: run.status === PayrollRunStatus.DRAFT && hardBlockers.length === 0,
      requiresOverride: overrideableBlockers.length > 0,
      hardBlockers,
      overrideableBlockers,
      warnings,
      reimbursementsToAttach: {
        enabled: Boolean(addReimbSetting),
        claimCount: addReimbSetting ? approvedReimbs.length : 0,
        totalApprovedPaise: addReimbSetting ? toSafePaise(totalReimb) : 0,
      },
    };
  }

  async getRunChecks(runId: string): Promise<PreLockChecksResult> {
    const run = await this.prisma.payrollRun.findFirst({
      where: { id: runId, deletedAt: null },
    });
    if (!run) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Payroll run not found',
        details: {},
      });
    }
    return this.evaluateChecks(this.prisma, run);
  }

  // ==========================================================================
  // Update DRAFT Item Deductions
  // ==========================================================================

  async updateDraftItem(
    itemId: string,
    dto: UpdatePayrollItemDto,
    meta: PayrollAuditMeta,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.payrollItem.findFirst({
        where: { id: itemId, deletedAt: null },
        include: { run: true },
      });
      if (!existing) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Payroll item not found',
          details: {},
        });
      }
      if (existing.run.status !== PayrollRunStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Cannot edit items of a LOCKED or PUBLISHED payroll run',
          details: { status: existing.run.status },
        });
      }

      const prevDed = parseComputedDeductions(existing.deductions);
      const nextDed: ComputedPayrollDeductions = {
        pfPaise: dto.pf_paise ?? prevDed.pfPaise,
        esiPaise: dto.esi_paise ?? prevDed.esiPaise,
        ptPaise: dto.pt_paise ?? prevDed.ptPaise,
        tdsPaise: dto.tds_paise ?? prevDed.tdsPaise,
        otherDeductions: dto.other_deductions
          ? dto.other_deductions.map((d): DeductionLine => ({
              name: d.name.trim(),
              amountPaise: d.amount_paise,
            }))
          : prevDed.otherDeductions,
        deductionAdjustmentsPaise: prevDed.deductionAdjustmentsPaise,
      };

      const totalDeductions = sumDeductionsBase(nextDed) + BigInt(nextDed.deductionAdjustmentsPaise);
      const earnObj = (existing.earnings ?? {}) as Record<string, unknown>;
      const adjustmentsTotal =
        BigInt(toSafePaise((earnObj.earningAdjustmentsPaise ?? 0) as number | string)) +
        BigInt(toSafePaise((earnObj.postLockPaidDaysAdjustmentsPaise ?? 0) as number | string)) -
        BigInt(nextDed.deductionAdjustmentsPaise);
      const netPay = existing.gross - totalDeductions + existing.reimbursementsAdded;

      const updated = await tx.payrollItem.update({
        where: { id: itemId },
        data: {
          deductions: nextDed as unknown as Prisma.InputJsonValue,
          totalDeductions,
          adjustmentsTotal,
          netPay,
        },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_ITEM_UPDATED,
          entityType: 'payroll_item',
          entityId: itemId,
          correlationId: meta.correlationId,
          before: { totalDeductionsPaise: toSafePaise(existing.totalDeductions), netPayPaise: toSafePaise(existing.netPay) },
          after: { totalDeductionsPaise: toSafePaise(updated.totalDeductions), netPayPaise: toSafePaise(updated.netPay), reason: dto.reason.trim() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return {
        id: updated.id,
        grossPaise: toSafePaise(updated.gross),
        totalDeductionsPaise: toSafePaise(updated.totalDeductions),
        netPayPaise: toSafePaise(updated.netPay),
        deductions: updated.deductions,
      };
    });
  }

  // ==========================================================================
  // Payroll Adjustments (OQ-12 Option A)
  // ==========================================================================

  async listAdjustments(query: ListPayrollAdjustmentsQueryDto) {
    const where: Prisma.PayrollAdjustmentWhereInput = {
      deletedAt: null,
      ...(query.user_id ? { userId: query.user_id } : {}),
      ...(query.source_run_id ? { sourceRunId: query.source_run_id } : {}),
      ...(query.target_run_id ? { targetRunId: query.target_run_id } : {}),
      ...(query.unapplied === 'true' ? { appliedInRunId: null } : {}),
      ...(query.unapplied === 'false' ? { appliedInRunId: { not: null } } : {}),
    };
    const rows = await this.prisma.payrollAdjustment.findMany({
      where,
      include: {
        user: { select: { employeeCode: true, name: true } },
        sourceRun: { select: { year: true, month: true, status: true } },
        targetRun: { select: { year: true, month: true, status: true } },
        appliedInRun: { select: { year: true, month: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        employeeCode: r.user.employeeCode,
        employeeName: r.user.name,
        sourceRunId: r.sourceRunId,
        sourceRunLabel: r.sourceRun ? formatMonthShortYear(r.sourceRun.year, r.sourceRun.month) : null,
        targetRunId: r.targetRunId,
        targetRunLabel: r.targetRun ? formatMonthShortYear(r.targetRun.year, r.targetRun.month) : null,
        appliedInRunId: r.appliedInRunId,
        appliedInRunLabel: r.appliedInRun ? formatMonthShortYear(r.appliedInRun.year, r.appliedInRun.month) : null,
        kind: r.kind,
        amountPaise: toSafePaise(r.amount),
        paidDaysDelta: r.paidDaysDelta?.toString() ?? null,
        isUnresolvedPlaceholder:
          r.kind === PayrollAdjustmentKind.PAID_DAYS &&
          r.appliedInRunId === null &&
          (r.paidDaysDelta === null || decimalToDayUnits(r.paidDaysDelta) === 0),
        reason: r.reason,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  private async validateAndComputePaidDaysAdjustment(
    tx: Prisma.TransactionClient,
    params: {
      userId: string;
      sourceRunId: string | null;
      targetRunId: string | null;
      paidDaysDeltaStr: string;
    },
  ): Promise<{ deltaUnits: number; amountPaise: bigint }> {
    const deltaUnits = decimalToDayUnits(params.paidDaysDeltaStr);
    if (deltaUnits === 0) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'paid_days_delta must be non-zero for PAID_DAYS adjustments',
        details: {},
      });
    }

    if (params.targetRunId) {
      const targetRun = await tx.payrollRun.findFirst({
        where: { id: params.targetRunId, deletedAt: null },
      });
      if (!targetRun) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Target payroll run not found', details: {} });
      }
      if (targetRun.status !== PayrollRunStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Target payroll run must be DRAFT',
          details: { status: targetRun.status },
        });
      }
    }

    if (!params.sourceRunId) {
      // DRAFT-run adjustment: amount stored as 0 (base proration recalculated).
      if (!params.targetRunId) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'target_run_id is required for a DRAFT-run PAID_DAYS adjustment',
          details: {},
        });
      }
      const targetItem = await tx.payrollItem.findFirst({
        where: { runId: params.targetRunId, userId: params.userId, deletedAt: null },
        include: { user: true, run: true },
      });
      if (!targetItem) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'Employee is not in the target payroll run',
          details: {},
        });
      }
      const monthStr = `${targetItem.run.year}-${String(targetItem.run.month).padStart(2, '0')}`;
      const { from: mStart, to: mEnd } = getMonthDateRange(monthStr);
      const jStr = serializeDateOnly(targetItem.user.dateOfJoining);
      const eStr = targetItem.user.dateOfExit ? serializeDateOnly(targetItem.user.dateOfExit) : null;
      const scopeStart = jStr > mStart ? jStr : mStart;
      const scopeEnd = eStr && eStr < mEnd ? eStr : mEnd;
      const daysInScopeUnits = diffDaysInclusive(scopeStart, scopeEnd) * 100;
      const curUnits = decimalToDayUnits(targetItem.paidDays);
      if (curUnits + deltaUnits < 0 || curUnits + deltaUnits > daysInScopeUnits) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.PAID_DAYS_OUT_OF_RANGE,
          message: `Adjusted paid days would be outside [0.00, ${daysInScopeUnits / 100}.00]`,
          details: { currentPaidDays: dayUnitsToDecimalStr(curUnits), delta: params.paidDaysDeltaStr },
        });
      }
      return { deltaUnits, amountPaise: 0n };
    }

    // Post-lock carry-forward adjustment (OQ-12 Option A).
    const sourceRun = await tx.payrollRun.findFirst({
      where: { id: params.sourceRunId, deletedAt: null },
    });
    if (!sourceRun) {
      throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Source payroll run not found', details: {} });
    }
    if (
      sourceRun.status !== PayrollRunStatus.LOCKED &&
      sourceRun.status !== PayrollRunStatus.PUBLISHED
    ) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'source_run_id must refer to a LOCKED or PUBLISHED payroll run',
        details: { status: sourceRun.status },
      });
    }

    const sourceItem = await tx.payrollItem.findFirst({
      where: { runId: params.sourceRunId, userId: params.userId, deletedAt: null },
      include: { user: true },
    });
    if (!sourceItem) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Employee has no payroll item in the locked source run',
        details: {},
      });
    }
    const sourceSnapshot = parseSalarySnapshotJson(sourceItem.salarySnapshot);
    if (!sourceSnapshot || sourceRun.calendarDays <= 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
        message: 'Source payroll run is missing locked salary snapshot or calendar days',
        details: {},
      });
    }

    const sMonthStr = `${sourceRun.year}-${String(sourceRun.month).padStart(2, '0')}`;
    const { from: sStart, to: sEnd } = getMonthDateRange(sMonthStr);
    const jStr = serializeDateOnly(sourceItem.user.dateOfJoining);
    const eStr = sourceItem.user.dateOfExit ? serializeDateOnly(sourceItem.user.dateOfExit) : null;
    const scopeStart = jStr > sStart ? jStr : sStart;
    const scopeEnd = eStr && eStr < sEnd ? eStr : sEnd;
    const sourceScopeUnits = diffDaysInclusive(scopeStart, scopeEnd) * 100;
    const sourcePaidUnits = decimalToDayUnits(sourceItem.paidDays);
    if (sourcePaidUnits + deltaUnits < 0 || sourcePaidUnits + deltaUnits > sourceScopeUnits) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.PAID_DAYS_OUT_OF_RANGE,
        message: `Source-period adjusted paid days would be outside [0.00, ${sourceScopeUnits / 100}.00]`,
        details: { sourcePaidDays: dayUnitsToDecimalStr(sourcePaidUnits), delta: params.paidDaysDeltaStr },
      });
    }

    const sourceMonthlyEarnings = getSnapshotMonthlyEarningsPaise(sourceSnapshot);
    const amountPaise = computePostLockPaidDaysAmount({
      sourceMonthlyEarningsPaise: sourceMonthlyEarnings,
      sourceCalendarDays: sourceRun.calendarDays,
      paidDaysDeltaUnits: deltaUnits,
    });
    return { deltaUnits, amountPaise };
  }

  async createAdjustment(
    dto: CreatePayrollAdjustmentDto,
    meta: PayrollAuditMeta,
  ) {
    const saved = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findFirst({ where: { id: dto.user_id } });
      if (!user) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Employee not found', details: {} });
      }

      if (dto.target_run_id) {
        const target = await tx.payrollRun.findFirst({
          where: { id: dto.target_run_id, deletedAt: null },
        });
        if (!target) {
          throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Target payroll run not found', details: {} });
        }
        if (target.status !== PayrollRunStatus.DRAFT) {
          throw new ConflictException({
            code: ERROR_CODES.PAYROLL_IMMUTABLE,
            message: 'Cannot add adjustments directly to a LOCKED or PUBLISHED payroll run',
            details: { status: target.status },
          });
        }
      }

      let amountPaise = 0n;
      let paidDaysDelta: string | null = null;

      if (dto.kind === PayrollAdjustmentKind.PAID_DAYS) {
        if (!dto.paid_days_delta) {
          throw new BadRequestException({
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'paid_days_delta is required for PAID_DAYS adjustments',
            details: {},
          });
        }
        const validated = await this.validateAndComputePaidDaysAdjustment(tx, {
          userId: dto.user_id,
          sourceRunId: dto.source_run_id ?? null,
          targetRunId: dto.target_run_id ?? null,
          paidDaysDeltaStr: dto.paid_days_delta,
        });
        paidDaysDelta = dayUnitsToDecimalStr(validated.deltaUnits);
        amountPaise = validated.amountPaise;
      } else {
        if (dto.amount === undefined || dto.amount === null || dto.amount <= 0) {
          throw new BadRequestException({
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Positive integer paise amount is required for EARNING/DEDUCTION adjustments',
            details: {},
          });
        }
        amountPaise = BigInt(dto.amount);
      }

      const adj = await tx.payrollAdjustment.create({
        data: {
          userId: dto.user_id,
          sourceRunId: dto.source_run_id ?? null,
          targetRunId: dto.target_run_id ?? null,
          kind: dto.kind,
          amount: amountPaise,
          paidDaysDelta,
          reason: dto.reason.trim(),
          createdBy: meta.actorId,
        },
      });

      if (dto.target_run_id) {
        const tr = await tx.payrollRun.findUnique({ where: { id: dto.target_run_id } });
        if (tr && tr.status === PayrollRunStatus.DRAFT) {
          await this.computeRunItems(tx, tr, {
            lockAdjustments: false,
            preserveManualDeductions: true,
          });
        }
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_ADJUSTMENT_CREATED,
          entityType: 'payroll_adjustment',
          entityId: adj.id,
          correlationId: meta.correlationId,
          after: {
            userId: adj.userId,
            kind: adj.kind,
            sourceRunId: adj.sourceRunId,
            targetRunId: adj.targetRunId,
            amountPaise: toSafePaise(adj.amount),
            paidDaysDelta: adj.paidDaysDelta?.toString() ?? null,
            reason: adj.reason,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return adj;
    });

    return {
      id: saved.id,
      userId: saved.userId,
      sourceRunId: saved.sourceRunId,
      targetRunId: saved.targetRunId,
      kind: saved.kind,
      amountPaise: toSafePaise(saved.amount),
      paidDaysDelta: saved.paidDaysDelta?.toString() ?? null,
      reason: saved.reason,
    };
  }

  async updateAdjustment(
    id: string,
    dto: UpdatePayrollAdjustmentDto,
    meta: PayrollAuditMeta,
  ) {
    const saved = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.payrollAdjustment.findFirst({
        where: { id, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Adjustment not found', details: {} });
      }
      if (existing.appliedInRunId !== null) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Adjustment has already been applied to a locked payroll run',
          details: {},
        });
      }

      const nextTargetRunId = dto.target_run_id !== undefined ? dto.target_run_id : existing.targetRunId;
      let nextAmount = existing.amount;
      let nextDelta = existing.paidDaysDelta?.toString() ?? null;

      if (existing.kind === PayrollAdjustmentKind.PAID_DAYS) {
        const deltaStr = dto.paid_days_delta ?? nextDelta;
        if (!deltaStr) {
          throw new BadRequestException({ code: ERROR_CODES.VALIDATION_ERROR, message: 'paid_days_delta is required', details: {} });
        }
        const validated = await this.validateAndComputePaidDaysAdjustment(tx, {
          userId: existing.userId,
          sourceRunId: existing.sourceRunId,
          targetRunId: nextTargetRunId,
          paidDaysDeltaStr: deltaStr,
        });
        nextDelta = dayUnitsToDecimalStr(validated.deltaUnits);
        nextAmount = validated.amountPaise;
      } else if (dto.amount !== undefined) {
        if (dto.amount <= 0) {
          throw new BadRequestException({ code: ERROR_CODES.VALIDATION_ERROR, message: 'Amount must be positive paise', details: {} });
        }
        nextAmount = BigInt(dto.amount);
      }

      const updated = await tx.payrollAdjustment.update({
        where: { id },
        data: {
          targetRunId: nextTargetRunId,
          amount: nextAmount,
          paidDaysDelta: nextDelta,
          reason: dto.reason.trim(),
        },
      });

      if (nextTargetRunId) {
        const tr = await tx.payrollRun.findUnique({ where: { id: nextTargetRunId } });
        if (tr && tr.status === PayrollRunStatus.DRAFT) {
          await this.computeRunItems(tx, tr, {
            lockAdjustments: false,
            preserveManualDeductions: true,
          });
        }
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_ADJUSTMENT_UPDATED,
          entityType: 'payroll_adjustment',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            amountPaise: toSafePaise(existing.amount),
            paidDaysDelta: existing.paidDaysDelta?.toString() ?? null,
            reason: existing.reason,
          },
          after: {
            amountPaise: toSafePaise(updated.amount),
            paidDaysDelta: updated.paidDaysDelta?.toString() ?? null,
            reason: updated.reason,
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
      userId: saved.userId,
      kind: saved.kind,
      amountPaise: toSafePaise(saved.amount),
      paidDaysDelta: saved.paidDaysDelta?.toString() ?? null,
      targetRunId: saved.targetRunId,
      reason: saved.reason,
    };
  }

  async deleteAdjustment(
    id: string,
    dto: DeletePayrollAdjustmentDto,
    meta: PayrollAuditMeta,
  ) {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.payrollAdjustment.findFirst({
        where: { id, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Adjustment not found', details: {} });
      }
      if (existing.appliedInRunId !== null) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Adjustment has already been applied to a locked payroll run',
          details: {},
        });
      }
      await tx.payrollAdjustment.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      if (existing.targetRunId) {
        const tr = await tx.payrollRun.findUnique({ where: { id: existing.targetRunId } });
        if (tr && tr.status === PayrollRunStatus.DRAFT) {
          await this.computeRunItems(tx, tr, {
            lockAdjustments: false,
            preserveManualDeductions: true,
          });
        }
      }
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_ADJUSTMENT_DELETED,
          entityType: 'payroll_adjustment',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            kind: existing.kind,
            paidDaysDelta: existing.paidDaysDelta?.toString() ?? null,
            amountPaise: toSafePaise(existing.amount),
          },
          after: { dismissedReason: dto.reason.trim() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { deleted: true, id };
  }

  // ==========================================================================
  // Atomic Lock (snapshots + adjustments + optional reimbursement attach)
  // ==========================================================================

  async lockRun(runId: string, dto: LockPayrollRunDto, meta: PayrollAuditMeta) {
    await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        { id: string; status: PayrollRunStatus; year: number; month: number; calendar_days: number; created_at: Date }[]
      >`
        SELECT id, status, year, month, calendar_days, created_at
        FROM payroll_runs
        WHERE id = ${runId}::uuid AND deleted_at IS NULL
        FOR UPDATE
      `;
      if (locked.length === 0) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Payroll run not found', details: {} });
      }
      const r = locked[0];
      if (r.status !== PayrollRunStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_IMMUTABLE,
          message: 'Payroll run is already locked or published',
          details: { status: r.status },
        });
      }

      const runRef = {
        id: r.id,
        year: r.year,
        month: r.month,
        calendarDays: r.calendar_days,
        status: r.status,
        createdAt: r.created_at,
      };

      // Recompute fresh inside the transaction with adjustment row locks.
      const eligibleAdjs = await this.getEligibleUnappliedAdjustments(tx, runRef, true);
      const calc = await this.computeRunItems(tx, runRef, {
        lockAdjustments: false,
        preserveManualDeductions: true,
      });

      const checks = await this.evaluateChecks(tx, runRef);
      const allHard = [...calc.hardBlockers];
      for (const hb of checks.hardBlockers) {
        if (!allHard.some((x) => x.code === hb.code && x.userId === hb.userId && x.entityId === hb.entityId)) {
          allHard.push(hb);
        }
      }
      if (allHard.length > 0) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
          message: 'Payroll run has hard blocking issues that cannot be overridden',
          details: { hardBlockers: allHard },
        });
      }

      const overrideReason = dto.lock_override_reason?.trim() || null;
      if (checks.overrideableBlockers.length > 0 && !overrideReason) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
          message: 'Override reason is required to lock payroll run with unresolved warnings/blockers',
          details: { overrideableBlockers: checks.overrideableBlockers },
        });
      }

      // Mark eligible adjustments as applied exactly once.
      if (eligibleAdjs.length > 0) {
        await tx.payrollAdjustment.updateMany({
          where: {
            id: { in: eligibleAdjs.map((a) => a.id) },
            appliedInRunId: null,
          },
          data: { appliedInRunId: runId },
        });
      }

      // Optional reimbursement attachment (paid-exactly-once with row locks).
      const addReimb = await this.settings.getValue<boolean>(
        SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL,
        false,
      );
      let attachedClaimCount = 0;
      let attachedReimbTotal = 0n;

      if (addReimb) {
        const items = await tx.payrollItem.findMany({
          where: { runId, deletedAt: null },
          select: { id: true, userId: true, gross: true, totalDeductions: true },
        });
        const itemByUser = new Map(items.map((it) => [it.userId, it]));
        const claimUserIds = items.map((it) => it.userId);

        if (claimUserIds.length > 0) {
          const lockedClaims = await tx.$queryRaw<
            { id: string; user_id: string; total_approved: bigint }[]
          >`
            SELECT id, user_id, total_approved
            FROM reimbursement_claims
            WHERE status = 'APPROVED'
              AND payroll_item_id IS NULL
              AND deleted_at IS NULL
              AND user_id = ANY(${claimUserIds}::uuid[])
            ORDER BY id ASC
            FOR UPDATE
          `;

          const addedByItem = new Map<string, bigint>();
          for (const claim of lockedClaims) {
            const item = itemByUser.get(claim.user_id);
            if (!item) continue;
            await tx.reimbursementClaim.update({
              where: { id: claim.id },
              data: { payrollItemId: item.id },
            });
            addedByItem.set(item.id, (addedByItem.get(item.id) ?? 0n) + claim.total_approved);
            attachedClaimCount++;
            attachedReimbTotal += claim.total_approved;
          }

          for (const [itemId, addedPaise] of addedByItem.entries()) {
            const item = items.find((i) => i.id === itemId)!;
            const nextNet = item.gross - item.totalDeductions + addedPaise;
            await tx.payrollItem.update({
              where: { id: itemId },
              data: { reimbursementsAdded: addedPaise, netPay: nextNet },
            });
          }
        }
      }

      // Freeze bank snapshots as of lock time.
      const itemsWithUsers = await tx.payrollItem.findMany({
        where: { runId, deletedAt: null },
        include: { user: { select: { bankAccountNoEnc: true } } },
      });
      for (const it of itemsWithUsers) {
        await tx.payrollItem.update({
          where: { id: it.id },
          data: { bankSnapshotEnc: it.user.bankAccountNoEnc },
        });
      }

      const now = new Date();
      await tx.payrollRun.update({
        where: { id: runId },
        data: {
          status: PayrollRunStatus.LOCKED,
          lockedAt: now,
          lockOverrideReason: overrideReason,
        },
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_RUN_LOCKED,
          entityType: 'payroll_run',
          entityId: runId,
          correlationId: meta.correlationId,
          after: {
            year: r.year,
            month: r.month,
            headcount: itemsWithUsers.length,
            appliedAdjustmentsCount: eligibleAdjs.length,
            attachedReimbursementClaims: attachedClaimCount,
            attachedReimbursementPaise: toSafePaise(attachedReimbTotal),
            overrideReason,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return this.getRun(runId);
  }

  // ==========================================================================
  // Bank Payout Sheet Export (HR-only, decrypted strictly in memory)
  // ==========================================================================

  async generatePayoutSheet(
    runId: string,
    dto: GeneratePayoutSheetDto,
    meta: PayrollAuditMeta,
  ) {
    const run = await this.prisma.payrollRun.findFirst({
      where: { id: runId, deletedAt: null },
      include: {
        items: {
          where: { deletedAt: null, paymentStatus: PaymentStatus.UNPAID },
          include: {
            user: {
              select: {
                employeeCode: true,
                name: true,
                email: true,
                bankIfsc: true,
                bankAccountName: true,
              },
            },
          },
          orderBy: { user: { employeeCode: 'asc' } },
        },
      },
    });
    if (!run) {
      throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Payroll run not found', details: {} });
    }
    if (run.status === PayrollRunStatus.DRAFT) {
      throw new ConflictException({
        code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
        message: 'Payroll run must be LOCKED before generating a bank payout sheet',
        details: { status: run.status },
      });
    }

    const adapter = resolveBankFormatAdapter(dto.format);
    const paymentMode = dto.payment_mode ?? 'NEFT';

    const validationErrors: Array<{
      itemId: string;
      employeeCode: string;
      employeeName: string;
      issues: string[];
    }> = [];
    const validRows: Array<{
      employeeCode: string;
      beneficiaryName: string;
      accountNumber: string;
      ifsc: string;
      amountPaise: bigint;
      paymentMode: 'NEFT' | 'IMPS';
      employeeEmail: string;
      year: number;
      month: number;
    }> = [];

    let totalAmountPaise = 0n;
    for (const item of run.items) {
      let plainAccount: string | null = null;
      if (item.bankSnapshotEnc) {
        try {
          plainAccount = decryptAesGcm(item.bankSnapshotEnc, this.config.bankEncryptionKey);
        } catch {
          plainAccount = null;
        }
      }
      const issues = validateBankForPayout({
        bankAccountNo: plainAccount,
        bankIfsc: item.user.bankIfsc,
        bankAccountName: item.user.bankAccountName,
        netPayPaise: item.netPay,
      });
      if (issues.length > 0) {
        validationErrors.push({
          itemId: item.id,
          employeeCode: item.user.employeeCode,
          employeeName: item.user.name,
          issues,
        });
        continue;
      }

      totalAmountPaise += item.netPay;
      validRows.push({
        employeeCode: item.user.employeeCode,
        beneficiaryName: item.user.bankAccountName!.trim(),
        accountNumber: plainAccount!.trim(),
        ifsc: item.user.bankIfsc!.trim().toUpperCase(),
        amountPaise: item.netPay,
        paymentMode,
        employeeEmail: item.user.email ?? '',
        year: run.year,
        month: run.month,
      });
    }

    if (validRows.length === 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.PAYOUT_VALIDATION_FAILED,
        message: 'No valid unpaid positive-net payroll items available to export',
        details: { validationErrors },
      });
    }

    const csvBuf = adapter.render(validRows);
    const filename = `payout-${run.year}-${String(run.month).padStart(2, '0')}.${adapter.extension}`;
    const storageKey = `payout-exports/${run.id}/${randomUUID()}.${adapter.extension}`;
    await this.storage.putPrivateObject({
      key: storageKey,
      body: csvBuf,
      contentType: adapter.mimeType,
    });

    const saved = await this.prisma.$transaction(async (tx) => {
      const file = await tx.fileObject.create({
        data: {
          ownerId: meta.actorId,
          storageKey,
          originalFilename: filename,
          mime: 'text/csv',
          size: csvBuf.length,
          sha256: sha256Hex(csvBuf),
          purpose: FilePurpose.PAYOUT_EXPORT,
        },
      });
      const exp = await tx.payoutExport.create({
        data: {
          runId: run.id,
          fileId: file.id,
          format: adapter.formatKey,
          generatedBy: meta.actorId,
          totalAmount: totalAmountPaise,
          rowCount: validRows.length,
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYOUT_EXPORT_GENERATED,
          entityType: 'payout_export',
          entityId: exp.id,
          correlationId: meta.correlationId,
          after: {
            runId: run.id,
            format: adapter.formatKey,
            rowCount: validRows.length,
            excludedCount: validationErrors.length,
            totalAmountPaise: toSafePaise(totalAmountPaise),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return exp;
    });

    return {
      id: saved.id,
      runId: saved.runId,
      format: saved.format,
      rowCount: saved.rowCount,
      currency: DEFAULT_CURRENCY,
      totalAmountPaise: toSafePaise(saved.totalAmount),
      excludedRows: validationErrors,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async listPayoutExports(runId: string) {
    const rows = await this.prisma.payoutExport.findMany({
      where: { runId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return {
      items: rows.map((e) => ({
        id: e.id,
        runId: e.runId,
        format: e.format,
        rowCount: e.rowCount,
        currency: DEFAULT_CURRENCY,
        totalAmountPaise: toSafePaise(e.totalAmount),
        createdAt: e.createdAt.toISOString(),
      })),
    };
  }

  async getPayoutExportDownloadUrl(
    runId: string,
    exportId: string,
    meta: PayrollAuditMeta,
  ) {
    const exp = await this.prisma.payoutExport.findFirst({
      where: { id: exportId, runId, deletedAt: null },
      include: { file: true },
    });
    if (!exp) {
      throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Payout export not found', details: {} });
    }
    const ttl = Math.min(
      300,
      await this.settings.getNumber(SETTING_KEYS.SIGNED_URL_TTL_SECONDS, 300),
    );
    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.PAYOUT_EXPORT_ACCESSED,
      entityType: 'payout_export',
      entityId: exp.id,
      correlationId: meta.correlationId,
      after: { runId },
      ip: meta.ip,
      device: meta.device,
    });
    return this.storage.getSignedDownloadUrl({
      key: exp.file.storageKey,
      expiresInSeconds: ttl,
      disposition: 'attachment',
      filename: exp.file.originalFilename ?? 'payout.csv',
    });
  }

  // ==========================================================================
  // Mark Payroll Items Paid (cascades to attached reimbursements)
  // ==========================================================================

  async markPaid(runId: string, dto: MarkPayrollPaidDto, meta: PayrollAuditMeta) {
    const paidAt = dto.paid_at ? new Date(dto.paid_at) : new Date();
    const utr = dto.utr?.trim() || null;

    const result = await this.prisma.$transaction(async (tx) => {
      const run = await tx.payrollRun.findFirst({
        where: { id: runId, deletedAt: null },
      });
      if (!run) {
        throw new NotFoundException({ code: ERROR_CODES.NOT_FOUND, message: 'Payroll run not found', details: {} });
      }
      if (run.status === PayrollRunStatus.DRAFT) {
        throw new ConflictException({
          code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
          message: 'Cannot mark items paid on a DRAFT payroll run',
          details: { status: run.status },
        });
      }

      const items = dto.item_ids?.length
        ? await tx.$queryRaw<{ id: string; payment_status: PaymentStatus; net_pay: bigint }[]>`
            SELECT id, payment_status, net_pay
            FROM payroll_items
            WHERE run_id = ${runId}::uuid
              AND id = ANY(${dto.item_ids}::uuid[])
              AND deleted_at IS NULL
            ORDER BY id ASC
            FOR UPDATE
          `
        : await tx.$queryRaw<{ id: string; payment_status: PaymentStatus; net_pay: bigint }[]>`
            SELECT id, payment_status, net_pay
            FROM payroll_items
            WHERE run_id = ${runId}::uuid
              AND payment_status = 'UNPAID'
              AND deleted_at IS NULL
            ORDER BY id ASC
            FOR UPDATE
          `;

      if (dto.item_ids?.length && items.length !== dto.item_ids.length) {
        throw new NotFoundException({
          code: ERROR_CODES.NOT_FOUND,
          message: 'One or more payroll items were not found in this run',
          details: {},
        });
      }

      // Reject negative net pay explicitly per OQ-12 decision.
      const negativeItems = items.filter((i) => i.net_pay < 0n);
      if (negativeItems.length > 0 && dto.item_ids?.length) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.PAYOUT_VALIDATION_FAILED,
          message: 'Negative net-pay items cannot be marked paid',
          details: { itemIds: negativeItems.map((i) => i.id) },
        });
      }

      const alreadyPaid = items.filter((i) => i.payment_status === PaymentStatus.PAID);
      if (alreadyPaid.length > 0) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'One or more selected payroll items are already marked PAID',
          details: { itemIds: alreadyPaid.map((i) => i.id) },
        });
      }

      const eligible = items.filter((i) => i.net_pay > 0n);
      if (eligible.length === 0) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.PAYOUT_VALIDATION_FAILED,
          message: 'No positive-net unpaid payroll items eligible to mark paid',
          details: {},
        });
      }

      const eligibleIds = eligible.map((i) => i.id);
      await tx.payrollItem.updateMany({
        where: { id: { in: eligibleIds } },
        data: {
          paymentStatus: PaymentStatus.PAID,
          paidAt,
          utr,
        },
      });

      // Cascade linked APPROVED reimbursements to PAID (paid-exactly-once).
      const linkedClaims = await tx.$queryRaw<{ id: string; total_approved: bigint }[]>`
        SELECT id, total_approved
        FROM reimbursement_claims
        WHERE payroll_item_id = ANY(${eligibleIds}::uuid[])
          AND status = 'APPROVED'
          AND deleted_at IS NULL
        ORDER BY id ASC
        FOR UPDATE
      `;

      const fallbackRef = `PAYROLL-${run.year}${String(run.month).padStart(2, '0')}`;
      for (const rc of linkedClaims) {
        await tx.reimbursementClaim.update({
          where: { id: rc.id },
          data: {
            status: ReimbursementStatus.PAID,
            paidAmount: rc.total_approved,
            paidBy: meta.actorId,
            paidAt,
            paymentRef: utr ?? fallbackRef,
          },
        });
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.PAYROLL_ITEMS_MARKED_PAID,
          entityType: 'payroll_run',
          entityId: runId,
          correlationId: meta.correlationId,
          after: {
            markedItemsCount: eligibleIds.length,
            cascadedReimbursementsCount: linkedClaims.length,
            utr,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return {
        markedItemsCount: eligibleIds.length,
        cascadedReimbursementsCount: linkedClaims.length,
        skippedNegativeCount: negativeItems.length,
      };
    });

    return result;
  }
}
