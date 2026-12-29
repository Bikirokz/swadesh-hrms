import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { PaymentStatus, PayrollRunStatus, Role } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import type { Request, Response } from 'express';
import { AUDIT_ACTIONS, DEFAULT_CURRENCY, ERROR_CODES } from '@hrms/shared';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  dayUnitsToDecimalStr,
  decimalToDayUnits,
  formatMonthShortYear,
  paiseToExactDecimal,
  toSafePaise,
} from '../payroll/payroll-calc.util.js';
import {
  ReportExporterService,
  type ReportColumn,
} from './report-exporter.service.js';
import { ReportsService } from './reports.service.js';

export class PayrollSummaryQueryDto {
  @ApiProperty({ type: Number, example: 4 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @ApiProperty({ type: Number, example: 2026 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

interface DeptExportRow extends Record<string, unknown> {
  departmentName: string;
  headcount: number;
  grossInr: string;
  deductionsInr: string;
  reimbursementsInr: string;
  netPayableInr: string;
  paidNetInr: string;
  unpaidNetInr: string;
}

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports/payroll')
export class Phase6ReportsController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(ReportExporterService) private readonly exporter: ReportExporterService,
    @Inject(ReportsService) private readonly reportsService: ReportsService,
  ) {}

  @Get('summary')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({
    summary:
      'Payroll summary report (reads stored payroll_items; Admin receives aggregates only, zero per-employee data)',
  })
  async getPayrollSummary(
    @Query() query: PayrollSummaryQueryDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const run = await this.prisma.payrollRun.findFirst({
      where: { year: query.year, month: query.month, deletedAt: null },
      include: {
        items: {
          where: {
            deletedAt: null,
            ...(query.department_id
              ? { user: { departmentId: query.department_id } }
              : {}),
          },
          include: {
            user: {
              select: {
                id: true,
                employeeCode: true,
                name: true,
                department: { select: { id: true, name: true } },
              },
            },
          },
          orderBy: { user: { employeeCode: 'asc' } },
        },
      },
    });

    if (!run) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: `No payroll run found for ${formatMonthShortYear(query.year, query.month)}`,
        details: {},
      });
    }

    let totalGross = 0n;
    let totalDed = 0n;
    let totalReimb = 0n;
    let totalNet = 0n;
    let paidNet = 0n;
    let unpaidNet = 0n;

    const deptMap = new Map<
      string,
      {
        departmentId: string | null;
        departmentName: string;
        headcount: number;
        gross: bigint;
        ded: bigint;
        reimb: bigint;
        net: bigint;
        paid: bigint;
        unpaid: bigint;
      }
    >();

    for (const it of run.items) {
      totalGross += it.gross;
      totalDed += it.totalDeductions;
      totalReimb += it.reimbursementsAdded;
      totalNet += it.netPay;
      if (it.paymentStatus === PaymentStatus.PAID) paidNet += it.netPay;
      else unpaidNet += it.netPay;

      const deptId = it.user.department?.id ?? null;
      const deptName = it.user.department?.name ?? 'Unassigned';
      const bucket = deptMap.get(deptName) ?? {
        departmentId: deptId,
        departmentName: deptName,
        headcount: 0,
        gross: 0n,
        ded: 0n,
        reimb: 0n,
        net: 0n,
        paid: 0n,
        unpaid: 0n,
      };
      bucket.headcount++;
      bucket.gross += it.gross;
      bucket.ded += it.totalDeductions;
      bucket.reimb += it.reimbursementsAdded;
      bucket.net += it.netPay;
      if (it.paymentStatus === PaymentStatus.PAID) bucket.paid += it.netPay;
      else bucket.unpaid += it.netPay;
      deptMap.set(deptName, bucket);
    }

    const byDepartment = Array.from(deptMap.values())
      .sort((a, b) => a.departmentName.localeCompare(b.departmentName))
      .map((d) => ({
        departmentId: d.departmentId,
        departmentName: d.departmentName,
        headcount: d.headcount,
        totalGrossPaise: toSafePaise(d.gross),
        totalDeductionsPaise: toSafePaise(d.ded),
        totalReimbursementsAddedPaise: toSafePaise(d.reimb),
        totalNetPayablePaise: toSafePaise(d.net),
        paidNetPaise: toSafePaise(d.paid),
        unpaidNetPaise: toSafePaise(d.unpaid),
      }));

    const format = query.format ?? 'json';
    if (format === 'csv' || format === 'xlsx') {
      const columns: ReportColumn<DeptExportRow>[] = [
        { key: 'departmentName', header: 'Department', width: 24 },
        { key: 'headcount', header: 'Headcount', width: 12 },
        { key: 'grossInr', header: 'Total Gross (₹)', width: 18 },
        { key: 'deductionsInr', header: 'Total Deductions (₹)', width: 20 },
        { key: 'reimbursementsInr', header: 'Reimbursements Added (₹)', width: 22 },
        { key: 'netPayableInr', header: 'Total Net Payable (₹)', width: 20 },
        { key: 'paidNetInr', header: 'Paid Net (₹)', width: 18 },
        { key: 'unpaidNetInr', header: 'Unpaid Net (₹)', width: 18 },
      ];
      const exportRows: DeptExportRow[] = Array.from(deptMap.values())
        .sort((a, b) => a.departmentName.localeCompare(b.departmentName))
        .map((d) => ({
          departmentName: d.departmentName,
          headcount: d.headcount,
          grossInr: paiseToExactDecimal(d.gross),
          deductionsInr: paiseToExactDecimal(d.ded),
          reimbursementsInr: paiseToExactDecimal(d.reimb),
          netPayableInr: paiseToExactDecimal(d.net),
          paidNetInr: paiseToExactDecimal(d.paid),
          unpaidNetInr: paiseToExactDecimal(d.unpaid),
        }));

      const maxRows = await this.reportsService.getExportMaxRows();
      this.exporter.assertRowCap(exportRows.length, maxRows);

      await this.audit.log({
        actorId: actor.id,
        action: AUDIT_ACTIONS.REPORT_EXPORTED,
        entityType: 'report',
        entityId: run.id,
        correlationId: getCorrelationId(req),
        after: {
          report: 'payroll_summary',
          format,
          year: query.year,
          month: query.month,
          rowCount: exportRows.length,
        },
        ip: getRequestIp(req),
        device: req.headers['user-agent'] ?? null,
      });

      const baseName = `payroll-summary-${query.year}-${String(query.month).padStart(2, '0')}`;
      if (format === 'csv') {
        await this.exporter.writeCsvResponse({
          res,
          filename: `${baseName}.csv`,
          columns,
          rows: exportRows,
          maxRows,
        });
      } else {
        await this.exporter.writeXlsxResponse({
          res,
          filename: `${baseName}.xlsx`,
          sheetName: 'Payroll Summary',
          columns,
          rows: exportRows,
          maxRows,
        });
      }
      return;
    }

    const base = {
      runId: run.id,
      month: run.month,
      year: run.year,
      periodLabel: formatMonthShortYear(run.year, run.month),
      status: run.status,
      isProvisional: run.status === PayrollRunStatus.DRAFT,
      currency: DEFAULT_CURRENCY,
      headcount: run.items.length,
      totalGrossPaise: toSafePaise(totalGross),
      totalDeductionsPaise: toSafePaise(totalDed),
      totalReimbursementsAddedPaise: toSafePaise(totalReimb),
      totalNetPayablePaise: toSafePaise(totalNet),
      paidNetPaise: toSafePaise(paidNet),
      unpaidNetPaise: toSafePaise(unpaidNet),
      byDepartment,
    };

    // OQ-05 / Section 2.1: Admin receives aggregates ONLY; zero per-employee data.
    if (actor.role === Role.ADMIN) {
      return {
        ...base,
        scope: 'AGGREGATES_ONLY',
      };
    }

    return {
      ...base,
      scope: 'FULL',
      items: run.items.map((it) => ({
        id: it.id,
        userId: it.userId,
        employeeCode: it.user.employeeCode,
        employeeName: it.user.name,
        departmentName: it.user.department?.name ?? 'Unassigned',
        paidDays: dayUnitsToDecimalStr(decimalToDayUnits(it.paidDays)),
        lopDays: dayUnitsToDecimalStr(decimalToDayUnits(it.lopDays)),
        grossPaise: toSafePaise(it.gross),
        totalDeductionsPaise: toSafePaise(it.totalDeductions),
        reimbursementsAddedPaise: toSafePaise(it.reimbursementsAdded),
        netPayPaise: toSafePaise(it.netPay),
        paymentStatus: it.paymentStatus,
      })),
    };
  }
}
