import { Controller, Get, Inject, Query, Req, Res } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { Prisma, ReimbursementStatus, Role } from '@prisma/client';
import { IsIn, IsOptional, IsUUID, Matches } from 'class-validator';
import type { Request, Response } from 'express';
import { DEFAULT_CURRENCY } from '@hrms/shared';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  getCompanyLocalDate,
  getCorrelationId,
  getRequestIp,
} from '../common/crypto/crypto.util.js';
import {
  classifyPaymentRoute,
  paiseToExactDecimal,
  toSafePaise,
} from '../reimbursement/reimbursement.util.js';
import {
  ReportExporterService,
  type ReportColumn,
} from './report-exporter.service.js';
import { ReportsService } from './reports.service.js';

export class ReimbursementReportQueryDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

const INCLUDED_STATUSES: ReimbursementStatus[] = [
  ReimbursementStatus.SUBMITTED,
  ReimbursementStatus.MANAGER_APPROVED,
  ReimbursementStatus.APPROVED,
  ReimbursementStatus.PAID,
];

interface CategoryExportRow extends Record<string, unknown> {
  category: string;
  itemCount: number;
  originalInr: string;
  approvedInr: string;
  originalPaise: number;
  approvedPaise: number;
}

interface ApprovedVsPaidExportRow extends Record<string, unknown> {
  claimNo: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  submittedDate: string;
  status: string;
  paymentRoute: string;
  originalInr: string;
  approvedInr: string;
  paidInr: string;
  originalPaise: number;
  approvedPaise: number;
  paidPaise: number;
}

const CATEGORY_COLUMNS: ReportColumn<CategoryExportRow>[] = [
  { key: 'category', header: 'Category', width: 20 },
  { key: 'itemCount', header: 'Items', width: 10 },
  { key: 'originalInr', header: 'Original (INR)', width: 16 },
  { key: 'approvedInr', header: 'Approved (INR)', width: 16 },
  { key: 'originalPaise', header: 'Original (Paise)', width: 16 },
  { key: 'approvedPaise', header: 'Approved (Paise)', width: 16 },
];

const AVP_COLUMNS: ReportColumn<ApprovedVsPaidExportRow>[] = [
  { key: 'claimNo', header: 'Claim No', width: 18 },
  { key: 'employeeCode', header: 'Employee Code', width: 16 },
  { key: 'employeeName', header: 'Employee Name', width: 22 },
  { key: 'departmentName', header: 'Department', width: 18 },
  { key: 'submittedDate', header: 'Submitted Date', width: 14 },
  { key: 'status', header: 'Status', width: 18 },
  { key: 'paymentRoute', header: 'Payment Route', width: 14 },
  { key: 'originalInr', header: 'Original (INR)', width: 14 },
  { key: 'approvedInr', header: 'Approved (INR)', width: 14 },
  { key: 'paidInr', header: 'Paid (INR)', width: 14 },
];

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports/reimbursements')
export class Phase5ReportsController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ReportsService) private readonly reportsService: ReportsService,
    @Inject(ReportExporterService)
    private readonly exporter: ReportExporterService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  private async loadIncludedClaims(query: ReimbursementReportQueryDto) {
    const tz = await this.settings.getCompanyTimeZone();
    const userWhere: Prisma.UserWhereInput = { deletedAt: null };
    if (query.department_id) userWhere.departmentId = query.department_id;
    if (query.user_id) userWhere.id = query.user_id;

    const claims = await this.prisma.reimbursementClaim.findMany({
      where: {
        deletedAt: null,
        status: { in: INCLUDED_STATUSES },
        user: userWhere,
      },
      include: {
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
        items: { where: { deletedAt: null } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const apprIds = claims
      .map((c) => c.approvalId)
      .filter((x): x is string => Boolean(x));
    const approvals =
      apprIds.length > 0
        ? await this.prisma.approval.findMany({
            where: { id: { in: apprIds }, deletedAt: null },
            select: { id: true, createdAt: true },
          })
        : [];
    const submittedByApproval = new Map(
      approvals.map((a) => [a.id, getCompanyLocalDate(tz, a.createdAt)]),
    );

    return claims
      .map((c) => ({
        claim: c,
        submittedDate: c.approvalId
          ? submittedByApproval.get(c.approvalId) ?? getCompanyLocalDate(tz, c.createdAt)
          : getCompanyLocalDate(tz, c.createdAt),
      }))
      .filter((x) => x.submittedDate >= query.from && x.submittedDate <= query.to);
  }

  @Get('by-category')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: 'Category-wise reimbursement report (HR/Admin, integer paise)',
  })
  async byCategory(
    @Query() query: ReimbursementReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const included = await this.loadIncludedClaims(query);
    const buckets = new Map<
      string,
      { itemCount: number; original: bigint; approved: bigint }
    >();
    let grandOriginal = 0n;
    let grandApproved = 0n;

    for (const { claim } of included) {
      for (const item of claim.items) {
        const b = buckets.get(item.category) ?? {
          itemCount: 0,
          original: 0n,
          approved: 0n,
        };
        b.itemCount++;
        b.original += item.originalAmount;
        b.approved += item.approvedAmount ?? item.originalAmount;
        buckets.set(item.category, b);
        grandOriginal += item.originalAmount;
        grandApproved += item.approvedAmount ?? item.originalAmount;
      }
    }

    const items: CategoryExportRow[] = Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([category, b]) => ({
        category,
        itemCount: b.itemCount,
        originalPaise: toSafePaise(b.original),
        approvedPaise: toSafePaise(b.approved),
        originalInr: paiseToExactDecimal(b.original),
        approvedInr: paiseToExactDecimal(b.approved),
      }));

    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json({
        from: query.from,
        to: query.to,
        currency: DEFAULT_CURRENCY,
        totals: {
          originalPaise: toSafePaise(grandOriginal),
          approvedPaise: toSafePaise(grandApproved),
        },
        items,
      });
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(items.length, maxRows);
    await this.reportsService.logExport(
      'reimbursements_by_category',
      fmt,
      { from: query.from, to: query.to, department_id: query.department_id ?? null },
      items.length,
      this.meta(user, req),
    );
    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `reimbursements-by-category-${query.from}-to-${query.to}.csv`,
        columns: CATEGORY_COLUMNS,
        rows: items,
        maxRows,
      });
      return;
    }
    await this.exporter.writeXlsxResponse({
      res,
      filename: `reimbursements-by-category-${query.from}-to-${query.to}.xlsx`,
      sheetName: 'By Category',
      columns: CATEGORY_COLUMNS,
      rows: items,
      maxRows,
    });
  }

  @Get('approved-vs-paid')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: 'Approved vs paid reimbursement summary (HR/Admin, exact payment route)',
  })
  async approvedVsPaid(
    @Query() query: ReimbursementReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const included = await this.loadIncludedClaims(query);

    let totalOriginal = 0n;
    let totalApproved = 0n;
    let totalPaid = 0n;
    let awaitingApproval = 0n;
    let manualPaid = 0n;
    let payrollPaid = 0n;
    let payrollAttachedUnpaid = 0n;
    let approvedCount = 0;

    const rows: ApprovedVsPaidExportRow[] = included.map(({ claim, submittedDate }) => {
      const route = classifyPaymentRoute(claim.status, claim.payrollItemId);
      const isApprovedOrPaid =
        claim.status === ReimbursementStatus.APPROVED ||
        claim.status === ReimbursementStatus.PAID;

      totalOriginal += claim.totalOriginal;
      if (isApprovedOrPaid) {
        approvedCount++;
        totalApproved += claim.totalApproved;
      } else {
        awaitingApproval += claim.totalOriginal;
      }
      if (claim.status === ReimbursementStatus.PAID) {
        totalPaid += claim.paidAmount;
        if (route === 'manual') manualPaid += claim.paidAmount;
        else if (route === 'payroll') payrollPaid += claim.paidAmount;
      } else if (route === 'payroll') {
        payrollAttachedUnpaid += claim.totalApproved;
      }

      return {
        claimNo: claim.claimNo,
        employeeCode: claim.user.employeeCode,
        employeeName: claim.user.name,
        departmentName: claim.user.department?.name ?? 'Unassigned',
        submittedDate,
        status: claim.status,
        paymentRoute: route,
        originalPaise: toSafePaise(claim.totalOriginal),
        approvedPaise: isApprovedOrPaid ? toSafePaise(claim.totalApproved) : 0,
        paidPaise: toSafePaise(claim.paidAmount),
        originalInr: paiseToExactDecimal(claim.totalOriginal),
        approvedInr: isApprovedOrPaid ? paiseToExactDecimal(claim.totalApproved) : '0.00',
        paidInr: paiseToExactDecimal(claim.paidAmount),
      };
    });

    const approvedUnpaid = totalApproved - totalPaid;

    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json({
        from: query.from,
        to: query.to,
        currency: DEFAULT_CURRENCY,
        summary: {
          submittedCount: rows.length,
          totalOriginalPaise: toSafePaise(totalOriginal),
          approvedCount,
          totalApprovedPaise: toSafePaise(totalApproved),
          paidAmountPaise: toSafePaise(totalPaid),
          approvedUnpaidPaise: toSafePaise(approvedUnpaid),
          awaitingApprovalPaise: toSafePaise(awaitingApproval),
          manualPaidPaise: toSafePaise(manualPaid),
          payrollPaidPaise: toSafePaise(payrollPaid),
          payrollAttachedUnpaidPaise: toSafePaise(payrollAttachedUnpaid),
        },
        items: rows,
      });
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(rows.length, maxRows);
    await this.reportsService.logExport(
      'reimbursements_approved_vs_paid',
      fmt,
      { from: query.from, to: query.to, department_id: query.department_id ?? null },
      rows.length,
      this.meta(user, req),
    );
    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `reimbursements-approved-vs-paid-${query.from}-to-${query.to}.csv`,
        columns: AVP_COLUMNS,
        rows,
        maxRows,
      });
      return;
    }
    await this.exporter.writeXlsxResponse({
      res,
      filename: `reimbursements-approved-vs-paid-${query.from}-to-${query.to}.xlsx`,
      sheetName: 'Approved vs Paid',
      columns: AVP_COLUMNS,
      rows,
      maxRows,
    });
  }
}
