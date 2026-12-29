import {
  BadRequestException,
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
import {
  AttendanceStatus,
  LeaveStatus,
  Prisma,
  ReimbursementStatus,
  Role,
} from '@prisma/client';
import { IsEnum, IsIn, IsOptional, IsUUID, Matches } from 'class-validator';
import type { Request, Response } from 'express';
import { DEFAULT_CURRENCY, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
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
  diffDaysInclusive,
  toDateOnlyUtc,
} from '../attendance/geofence.util.js';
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
import { HrDashboardService } from './hr-dashboard.service.js';

export class DetailReportQueryDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  attendance_status?: AttendanceStatus;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  leave_type_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

export class HrDashboardQueryDto {
  @ApiPropertyOptional({ type: String, example: '2026-12-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-29' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  department_id?: string;
}

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class Phase7ReportsController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ReportsService) private readonly reportsService: ReportsService,
    @Inject(ReportExporterService) private readonly exporter: ReportExporterService,
    @Inject(HrDashboardService) private readonly dashboardService: HrDashboardService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  private async validateRange(from: string, to: string): Promise<void> {
    if (to < from) {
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
    const span = diffDaysInclusive(from, to);
    if (span > maxRange) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: `Date range cannot exceed ${maxRange} days`,
        details: { maxRangeDays: maxRange, requestedDays: span },
      });
    }
  }

  private async respond<T extends Record<string, unknown>>(params: {
    res: Response;
    req: Request;
    user: AuthUser;
    reportName: string;
    filenameBase: string;
    sheetName: string;
    format: 'json' | 'csv' | 'xlsx';
    filters: Record<string, unknown>;
    columns: ReportColumn<T>[];
    rows: T[];
    jsonMeta?: Record<string, unknown>;
  }): Promise<void> {
    if (params.format === 'json') {
      params.res.json({
        ...(params.jsonMeta ?? {}),
        items: params.rows,
      });
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(params.rows.length, maxRows);
    await this.reportsService.logExport(
      params.reportName,
      params.format,
      params.filters,
      params.rows.length,
      this.meta(params.user, params.req),
    );

    if (params.format === 'csv') {
      await this.exporter.writeCsvResponse({
        res: params.res,
        filename: `${params.filenameBase}.csv`,
        columns: params.columns,
        rows: params.rows,
        maxRows,
      });
      return;
    }

    await this.exporter.writeXlsxResponse({
      res: params.res,
      filename: `${params.filenameBase}.xlsx`,
      sheetName: params.sheetName,
      columns: params.columns,
      rows: params.rows,
      maxRows,
    });
  }

  @Get('hr-dashboard')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: '12-tile HR Dashboard (HR & Admin only; Tile 11 aggregates-only for Admin)',
  })
  hrDashboard(
    @Query() query: HrDashboardQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.dashboardService.getDashboard(user, query);
  }

  @Get('attendance')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary: 'Attendance detail report (HR/Admin all; Manager direct reports only)',
  })
  async attendanceDetail(
    @Query() query: DetailReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const userFilter: Prisma.UserWhereInput = {
      ...(query.department_id ? { departmentId: query.department_id } : {}),
      ...(user.role === Role.MANAGER ? { managerId: user.id } : {}),
      ...(query.user_id ? { id: query.user_id } : {}),
    };

    const records = await this.prisma.attendance.findMany({
      where: {
        date: { gte: toDateOnlyUtc(query.from), lte: toDateOnlyUtc(query.to) },
        deletedAt: null,
        ...(query.attendance_status ? { status: query.attendance_status } : {}),
        user: userFilter,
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
      orderBy: [{ date: 'asc' }, { user: { employeeCode: 'asc' } }],
    });

    const rows = records.map((r) => ({
      date: r.date.toISOString().slice(0, 10),
      employeeCode: r.user.employeeCode,
      employeeName: r.user.name,
      departmentName: r.user.department?.name ?? 'Unassigned',
      status: r.status,
      checkInAt: r.checkInAt?.toISOString() ?? '',
      checkOutAt: r.checkOutAt?.toISOString() ?? '',
      workedMinutes: r.workedMinutes,
      missedCheckOut: r.missedCheckOut,
      workedOnNonWorkingDay: r.workedOnNonWorkingDay,
      source: r.source,
    }));

    const columns: ReportColumn<(typeof rows)[number]>[] = [
      { key: 'date', header: 'Date', width: 12 },
      { key: 'employeeCode', header: 'Employee Code', width: 16 },
      { key: 'employeeName', header: 'Employee Name', width: 22 },
      { key: 'departmentName', header: 'Department', width: 18 },
      { key: 'status', header: 'Status', width: 12 },
      { key: 'checkInAt', header: 'Check-in (UTC)', width: 24 },
      { key: 'checkOutAt', header: 'Check-out (UTC)', width: 24 },
      { key: 'workedMinutes', header: 'Worked Minutes', width: 15 },
      { key: 'missedCheckOut', header: 'Missed Check-out', width: 16 },
      { key: 'workedOnNonWorkingDay', header: 'Non-Working Day', width: 16 },
      { key: 'source', header: 'Source', width: 16 },
    ];

    await this.respond({
      res,
      req,
      user,
      reportName: 'attendance_detail',
      filenameBase: `attendance-detail-${query.from}-to-${query.to}`,
      sheetName: 'Attendance Detail',
      format: query.format ?? 'json',
      filters: {
        from: query.from,
        to: query.to,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
        attendance_status: query.attendance_status ?? null,
      },
      columns,
      rows,
      jsonMeta: { from: query.from, to: query.to },
    });
  }

  @Get('non-working-day-punches')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary: 'Non-working-day punches report (HR/Admin all; Manager direct reports only)',
  })
  async nonWorkingDayPunches(
    @Query() query: DetailReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const userFilter: Prisma.UserWhereInput = {
      ...(query.department_id ? { departmentId: query.department_id } : {}),
      ...(user.role === Role.MANAGER ? { managerId: user.id } : {}),
      ...(query.user_id ? { id: query.user_id } : {}),
    };

    const records = await this.prisma.attendance.findMany({
      where: {
        date: { gte: toDateOnlyUtc(query.from), lte: toDateOnlyUtc(query.to) },
        workedOnNonWorkingDay: true,
        deletedAt: null,
        user: userFilter,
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
      orderBy: [{ date: 'asc' }, { user: { employeeCode: 'asc' } }],
    });

    const rows = records.map((r) => ({
      date: r.date.toISOString().slice(0, 10),
      employeeCode: r.user.employeeCode,
      employeeName: r.user.name,
      departmentName: r.user.department?.name ?? 'Unassigned',
      classification: r.status,
      checkInAt: r.checkInAt?.toISOString() ?? '',
      checkOutAt: r.checkOutAt?.toISOString() ?? '',
      workedMinutes: r.workedMinutes,
      source: r.source,
    }));

    const columns: ReportColumn<(typeof rows)[number]>[] = [
      { key: 'date', header: 'Date', width: 12 },
      { key: 'employeeCode', header: 'Employee Code', width: 16 },
      { key: 'employeeName', header: 'Employee Name', width: 22 },
      { key: 'departmentName', header: 'Department', width: 18 },
      { key: 'classification', header: 'Day Classification', width: 18 },
      { key: 'checkInAt', header: 'Check-in (UTC)', width: 24 },
      { key: 'checkOutAt', header: 'Check-out (UTC)', width: 24 },
      { key: 'workedMinutes', header: 'Worked Minutes', width: 15 },
      { key: 'source', header: 'Source', width: 16 },
    ];

    await this.respond({
      res,
      req,
      user,
      reportName: 'non_working_day_punches',
      filenameBase: `non-working-day-punches-${query.from}-to-${query.to}`,
      sheetName: 'NWD Punches',
      format: query.format ?? 'json',
      filters: {
        from: query.from,
        to: query.to,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
      },
      columns,
      rows,
      jsonMeta: { from: query.from, to: query.to },
    });
  }

  @Get('leave')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary:
      'Leave detail report (HR/Admin all; Manager direct reports only; never exposes reasons or attachments)',
  })
  async leaveDetail(
    @Query() query: DetailReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const statusFilter =
      query.status && Object.values(LeaveStatus).includes(query.status as LeaveStatus)
        ? (query.status as LeaveStatus)
        : undefined;

    const userFilter: Prisma.UserWhereInput = {
      ...(query.department_id ? { departmentId: query.department_id } : {}),
      ...(user.role === Role.MANAGER ? { managerId: user.id } : {}),
      ...(query.user_id ? { id: query.user_id } : {}),
    };

    const records = await this.prisma.leaveRequest.findMany({
      where: {
        fromDate: { lte: toDateOnlyUtc(query.to) },
        toDate: { gte: toDateOnlyUtc(query.from) },
        deletedAt: null,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(query.leave_type_id ? { leaveTypeId: query.leave_type_id } : {}),
        user: userFilter,
      },
      // Privacy: NEVER select reason or attachmentFileId!
      select: {
        id: true,
        fromDate: true,
        toDate: true,
        isHalfDay: true,
        halfDaySession: true,
        days: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
        leaveType: {
          select: { code: true, name: true, isPaid: true },
        },
      },
      orderBy: [{ fromDate: 'asc' }, { createdAt: 'asc' }],
    });

    const rows = records.map((r) => ({
      id: r.id,
      employeeCode: r.user.employeeCode,
      employeeName: r.user.name,
      departmentName: r.user.department?.name ?? 'Unassigned',
      leaveTypeCode: r.leaveType.code,
      leaveTypeName: r.leaveType.name,
      isPaid: r.leaveType.isPaid,
      fromDate: r.fromDate.toISOString().slice(0, 10),
      toDate: r.toDate.toISOString().slice(0, 10),
      isHalfDay: r.isHalfDay,
      halfDaySession: r.halfDaySession ?? '',
      days: r.days.toString(),
      status: r.status,
      submittedAt: r.createdAt.toISOString(),
    }));

    const columns: ReportColumn<(typeof rows)[number]>[] = [
      { key: 'employeeCode', header: 'Employee Code', width: 16 },
      { key: 'employeeName', header: 'Employee Name', width: 22 },
      { key: 'departmentName', header: 'Department', width: 18 },
      { key: 'leaveTypeName', header: 'Leave Type', width: 16 },
      { key: 'isPaid', header: 'Paid', width: 8 },
      { key: 'fromDate', header: 'From', width: 12 },
      { key: 'toDate', header: 'To', width: 12 },
      { key: 'isHalfDay', header: 'Half Day', width: 10 },
      { key: 'days', header: 'Days', width: 8 },
      { key: 'status', header: 'Status', width: 16 },
      { key: 'submittedAt', header: 'Submitted At (UTC)', width: 24 },
    ];

    await this.respond({
      res,
      req,
      user,
      reportName: 'leave_detail',
      filenameBase: `leave-detail-${query.from}-to-${query.to}`,
      sheetName: 'Leave Detail',
      format: query.format ?? 'json',
      filters: {
        from: query.from,
        to: query.to,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
        status: statusFilter ?? null,
        leave_type_id: query.leave_type_id ?? null,
      },
      columns,
      rows,
      jsonMeta: { from: query.from, to: query.to },
    });
  }

  @Get('reimbursements')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: 'Reimbursement detail report (HR & Admin only; never exposes bill URLs or storage keys)',
  })
  async reimbursementsDetail(
    @Query() query: DetailReportQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const companyTz = await this.settings.getCompanyTimeZone();
    const statusFilter =
      query.status &&
      Object.values(ReimbursementStatus).includes(query.status as ReimbursementStatus)
        ? (query.status as ReimbursementStatus)
        : undefined;

    const claims = await this.prisma.reimbursementClaim.findMany({
      where: {
        deletedAt: null,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(query.user_id ? { userId: query.user_id } : {}),
        ...(query.department_id ? { user: { departmentId: query.department_id } } : {}),
      },
      include: {
        user: {
          select: {
            employeeCode: true,
            name: true,
            department: { select: { name: true } },
          },
        },
        _count: { select: { items: true } },
      },
      orderBy: [{ fromDate: 'asc' }, { claimNo: 'asc' }],
    });

    const filtered = claims.filter((c) => {
      const fromStr = c.fromDate.toISOString().slice(0, 10);
      const toStr = c.toDate.toISOString().slice(0, 10);
      const createdLocal = getCompanyLocalDate(companyTz, c.createdAt);
      return (
        (fromStr <= query.to && toStr >= query.from) ||
        (createdLocal >= query.from && createdLocal <= query.to)
      );
    });

    const rows = filtered.map((c) => ({
      claimNo: c.claimNo,
      employeeCode: c.user.employeeCode,
      employeeName: c.user.name,
      departmentName: c.user.department?.name ?? 'Unassigned',
      fromDate: c.fromDate.toISOString().slice(0, 10),
      toDate: c.toDate.toISOString().slice(0, 10),
      itemCount: c._count.items,
      status: c.status,
      paymentRoute: classifyPaymentRoute(c.status, c.payrollItemId),
      originalPaise: toSafePaise(c.totalOriginal),
      approvedPaise: toSafePaise(c.totalApproved),
      paidPaise: toSafePaise(c.paidAmount),
      originalInr: paiseToExactDecimal(c.totalOriginal),
      approvedInr: paiseToExactDecimal(c.totalApproved),
      paidInr: paiseToExactDecimal(c.paidAmount),
      paidAt: c.paidAt?.toISOString() ?? '',
      paymentRef: c.paymentRef ?? '',
    }));

    const columns: ReportColumn<(typeof rows)[number]>[] = [
      { key: 'claimNo', header: 'Claim No', width: 18 },
      { key: 'employeeCode', header: 'Employee Code', width: 16 },
      { key: 'employeeName', header: 'Employee Name', width: 22 },
      { key: 'departmentName', header: 'Department', width: 18 },
      { key: 'fromDate', header: 'From', width: 12 },
      { key: 'toDate', header: 'To', width: 12 },
      { key: 'itemCount', header: 'Items', width: 8 },
      { key: 'status', header: 'Status', width: 16 },
      { key: 'paymentRoute', header: 'Payment Route', width: 14 },
      { key: 'originalInr', header: 'Original (₹)', width: 14 },
      { key: 'approvedInr', header: 'Approved (₹)', width: 14 },
      { key: 'paidInr', header: 'Paid (₹)', width: 14 },
      { key: 'paidAt', header: 'Paid At (UTC)', width: 22 },
      { key: 'paymentRef', header: 'Payment Ref', width: 18 },
    ];

    await this.respond({
      res,
      req,
      user,
      reportName: 'reimbursements_detail',
      filenameBase: `reimbursements-detail-${query.from}-to-${query.to}`,
      sheetName: 'Reimbursements',
      format: query.format ?? 'json',
      filters: {
        from: query.from,
        to: query.to,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
        status: statusFilter ?? null,
      },
      columns,
      rows,
      jsonMeta: { from: query.from, to: query.to, currency: DEFAULT_CURRENCY },
    });
  }
}
