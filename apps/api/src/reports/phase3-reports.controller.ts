import {
  Controller,
  Get,
  Inject,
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
import { CorrectionStatus, Prisma, Role } from '@prisma/client';
import { IsIn, IsInt, IsOptional, IsUUID, Matches, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import type { Request, Response } from 'express';
import { AUDIT_ACTIONS } from '@hrms/shared';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  computeAvailableBalance,
  computeUtilisationPct,
} from '../leave/leave-calc.util.js';
import { getMonthDateRange, toDateOnlyUtc } from '../attendance/geofence.util.js';
import {
  ReportExporterService,
  type ReportColumn,
} from './report-exporter.service.js';
import { ReportsService } from './reports.service.js';

export class CorrectionsSummaryQueryDto {
  @ApiProperty({ type: String, example: '2026-10' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'from_month must be YYYY-MM' })
  from_month: string;

  @ApiProperty({ type: String, example: '2026-12' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'to_month must be YYYY-MM' })
  to_month: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

export class LeaveUtilisationQueryDto {
  @ApiProperty({ type: Number, example: 2026 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  leave_type_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

interface CorrectionsSummaryRow extends Record<string, unknown> {
  month: string;
  submitted: number;
  approved: number;
  rejected: number;
  cancelled: number;
  stillPending: number;
  directHrAdminCorrections: number;
}

interface LeaveUtilisationRow extends Record<string, unknown> {
  userId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeCode: string;
  leaveTypeName: string;
  year: number;
  opening: number;
  accrued: number;
  adjusted: number;
  used: number;
  pending: number;
  available: number;
  utilisationPct: number;
}

const CORRECTIONS_COLUMNS: ReportColumn<CorrectionsSummaryRow>[] = [
  { key: 'month', header: 'Month', width: 12 },
  { key: 'submitted', header: 'Submitted', width: 12 },
  { key: 'approved', header: 'Approved', width: 12 },
  { key: 'rejected', header: 'Rejected', width: 12 },
  { key: 'cancelled', header: 'Cancelled', width: 12 },
  { key: 'stillPending', header: 'Still Pending', width: 14 },
  { key: 'directHrAdminCorrections', header: 'Direct HR/Admin Corrections', width: 26 },
];

const UTILISATION_COLUMNS: ReportColumn<LeaveUtilisationRow>[] = [
  { key: 'employeeCode', header: 'Employee Code', width: 16 },
  { key: 'employeeName', header: 'Employee Name', width: 24 },
  { key: 'departmentName', header: 'Department', width: 20 },
  { key: 'leaveTypeCode', header: 'Type', width: 10 },
  { key: 'leaveTypeName', header: 'Leave Type', width: 20 },
  { key: 'year', header: 'Year', width: 8 },
  { key: 'opening', header: 'Opening', width: 10 },
  { key: 'accrued', header: 'Accrued', width: 10 },
  { key: 'adjusted', header: 'Adjusted', width: 10 },
  { key: 'used', header: 'Used', width: 10 },
  { key: 'pending', header: 'Pending', width: 10 },
  { key: 'available', header: 'Available', width: 10 },
  { key: 'utilisationPct', header: 'Utilisation %', width: 14 },
];

function enumerateMonths(fromMonth: string, toMonth: string): string[] {
  const out: string[] = [];
  let [y, m] = fromMonth.split('-').map(Number);
  const [ey, em] = toMonth.split('-').map(Number);
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 36) {
    guard++;
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class Phase3ReportsController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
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

  @Get('attendance/corrections-summary')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary: 'Monthly attendance regularisation summary (JSON/CSV/XLSX)',
  })
  async correctionsSummary(
    @Query() query: CorrectionsSummaryQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const months =
      query.to_month >= query.from_month
        ? enumerateMonths(query.from_month, query.to_month)
        : [];
    const fromRange = getMonthDateRange(query.from_month).from;
    const toRange = getMonthDateRange(query.to_month).to;

    const userWhere: Prisma.UserWhereInput = { deletedAt: null };
    if (user.role === Role.MANAGER) {
      userWhere.managerId = user.id;
    }
    if (query.department_id) {
      userWhere.departmentId = query.department_id;
    }

    const users = await this.prisma.user.findMany({
      where: userWhere,
      select: { id: true },
    });
    const userIds = users.map((u) => u.id);

    const [corrections, directAuditLogs] =
      userIds.length > 0 && months.length > 0
        ? await Promise.all([
            this.prisma.attendanceCorrection.findMany({
              where: {
                deletedAt: null,
                userId: { in: userIds },
                date: {
                  gte: toDateOnlyUtc(fromRange),
                  lte: toDateOnlyUtc(toRange),
                },
              },
              select: { date: true, status: true },
            }),
            this.prisma.auditLog.findMany({
              where: {
                action: AUDIT_ACTIONS.ATTENDANCE_CORRECTED,
                entityType: 'attendance',
              },
              select: { createdAt: true, after: true, entityId: true },
            }),
          ])
        : [[], []];

    // Map scoped attendance ids for manager/department filtering of direct corrections
    let scopedAttendanceIds: Set<string> | null = null;
    if (
      (user.role === Role.MANAGER || query.department_id) &&
      directAuditLogs.length > 0
    ) {
      const entityIds = directAuditLogs
        .map((l) => l.entityId)
        .filter((x): x is string => Boolean(x));
      const matched = await this.prisma.attendance.findMany({
        where: { id: { in: entityIds }, userId: { in: userIds } },
        select: { id: true },
      });
      scopedAttendanceIds = new Set(matched.map((m) => m.id));
    }

    const buckets = new Map<string, CorrectionsSummaryRow>();
    for (const m of months) {
      buckets.set(m, {
        month: m,
        submitted: 0,
        approved: 0,
        rejected: 0,
        cancelled: 0,
        stillPending: 0,
        directHrAdminCorrections: 0,
      });
    }

    for (const c of corrections) {
      const m = c.date.toISOString().slice(0, 7);
      const b = buckets.get(m);
      if (!b) continue;
      b.submitted++;
      if (c.status === CorrectionStatus.APPROVED) b.approved++;
      else if (c.status === CorrectionStatus.REJECTED) b.rejected++;
      else if (c.status === CorrectionStatus.CANCELLED) b.cancelled++;
      else b.stillPending++;
    }

    for (const log of directAuditLogs) {
      if (scopedAttendanceIds && (!log.entityId || !scopedAttendanceIds.has(log.entityId))) {
        continue;
      }
      const afterDate = (log.after as Record<string, unknown> | null)?.date;
      const m =
        typeof afterDate === 'string' && /^\d{4}-\d{2}/.test(afterDate)
          ? afterDate.slice(0, 7)
          : log.createdAt.toISOString().slice(0, 7);
      const b = buckets.get(m);
      if (b) b.directHrAdminCorrections++;
    }

    const items = Array.from(buckets.values());
    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json({ fromMonth: query.from_month, toMonth: query.to_month, items });
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(items.length, maxRows);
    await this.reportsService.logExport(
      'attendance_corrections_summary',
      fmt,
      { from_month: query.from_month, to_month: query.to_month, department_id: query.department_id ?? null },
      items.length,
      this.meta(user, req),
    );
    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `corrections-summary-${query.from_month}-to-${query.to_month}.csv`,
        columns: CORRECTIONS_COLUMNS,
        rows: items,
        maxRows,
      });
      return;
    }
    await this.exporter.writeXlsxResponse({
      res,
      filename: `corrections-summary-${query.from_month}-to-${query.to_month}.xlsx`,
      sheetName: 'Corrections Summary',
      columns: CORRECTIONS_COLUMNS,
      rows: items,
      maxRows,
    });
  }

  @Get('leave/utilisation')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary: 'Leave utilisation report per employee/type/year (JSON/CSV/XLSX)',
  })
  async leaveUtilisation(
    @Query() query: LeaveUtilisationQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const userWhere: Prisma.UserWhereInput = { deletedAt: null };
    if (user.role === Role.MANAGER) {
      userWhere.managerId = user.id;
    }
    if (query.department_id) {
      userWhere.departmentId = query.department_id;
    }
    if (query.user_id) {
      userWhere.id = query.user_id;
    }

    const balances = await this.prisma.leaveBalance.findMany({
      where: {
        year: query.year,
        deletedAt: null,
        ...(query.leave_type_id ? { leaveTypeId: query.leave_type_id } : {}),
        user: userWhere,
        leaveType: { deletedAt: null },
      },
      include: {
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
        leaveType: { select: { code: true, name: true } },
      },
      orderBy: [{ user: { employeeCode: 'asc' } }, { leaveType: { code: 'asc' } }],
    });

    const items: LeaveUtilisationRow[] = balances.map((b) => {
      const opening = Number(b.opening);
      const accrued = Number(b.accrued);
      const adjusted = Number(b.adjusted);
      const used = Number(b.used);
      const pending = Number(b.pending);
      return {
        userId: b.userId,
        employeeCode: b.user.employeeCode,
        employeeName: b.user.name,
        departmentName: b.user.department?.name ?? 'Unassigned',
        leaveTypeCode: b.leaveType.code,
        leaveTypeName: b.leaveType.name,
        year: b.year,
        opening,
        accrued,
        adjusted,
        used,
        pending,
        available: computeAvailableBalance({ opening, accrued, adjusted, used, pending }),
        utilisationPct: computeUtilisationPct({ opening, accrued, adjusted, used }),
      };
    });

    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json({ year: query.year, items });
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(items.length, maxRows);
    await this.reportsService.logExport(
      'leave_utilisation',
      fmt,
      {
        year: query.year,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
        leave_type_id: query.leave_type_id ?? null,
      },
      items.length,
      this.meta(user, req),
    );
    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `leave-utilisation-${query.year}.csv`,
        columns: UTILISATION_COLUMNS,
        rows: items,
        maxRows,
      });
      return;
    }
    await this.exporter.writeXlsxResponse({
      res,
      filename: `leave-utilisation-${query.year}.xlsx`,
      sheetName: `Leave ${query.year}`,
      columns: UTILISATION_COLUMNS,
      rows: items,
      maxRows,
    });
  }
}
