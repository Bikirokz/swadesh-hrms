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
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiProperty,
  ApiPropertyOptional,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import {
  AttendanceSource,
  AttendanceStatus,
  HalfDaySession,
  LeaveStatus,
  PayrollRunStatus,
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

const XLSX_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export class BaseDetailReportQueryDto {
  @ApiProperty({ type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31', description: 'Inclusive end date (YYYY-MM-DD)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Filter by department ID' })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Filter by employee user ID (Managers remain scoped to direct reports)' })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json', description: 'Output format' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

export class AttendanceDetailQueryDto extends BaseDetailReportQueryDto {
  @ApiPropertyOptional({ enum: AttendanceStatus, description: 'Filter by attendance status' })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  attendance_status?: AttendanceStatus;
}

export class NonWorkingDayPunchesQueryDto extends BaseDetailReportQueryDto {}

export class LeaveDetailQueryDto extends BaseDetailReportQueryDto {
  @ApiPropertyOptional({ enum: LeaveStatus, description: 'Filter by leave request status' })
  @IsOptional()
  @IsEnum(LeaveStatus)
  status?: LeaveStatus;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Filter by leave type ID' })
  @IsOptional()
  @IsUUID()
  leave_type_id?: string;
}

export class ReimbursementsDetailQueryDto extends BaseDetailReportQueryDto {
  @ApiPropertyOptional({ enum: ReimbursementStatus, description: 'Filter by reimbursement claim status' })
  @IsOptional()
  @IsEnum(ReimbursementStatus)
  status?: ReimbursementStatus;
}

export class HrDashboardQueryDto {
  @ApiPropertyOptional({ type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD); defaults to 1st of current company-local month' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-29', description: 'Inclusive end date (YYYY-MM-DD); defaults to today (company-local)' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Optional department ID filter' })
  @IsOptional()
  @IsUUID()
  department_id?: string;
}

export class ReportErrorResponseDto {
  @ApiProperty({ type: String, example: 'VALIDATION_ERROR' })
  code: string;

  @ApiProperty({ type: String, example: 'Date range cannot exceed 366 days' })
  message: string;

  @ApiProperty({ type: Object, additionalProperties: true, example: {} })
  details: Record<string, unknown>;
}

export class HrDashboardFiltersDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-29' })
  to: string;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  departmentId: string | null;
}

export class HrDashboardDeptCountDto {
  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  departmentId: string | null;

  @ApiProperty({ type: String, example: 'Engineering' })
  departmentName: string;

  @ApiProperty({ type: Number, example: 12 })
  activeCount: number;
}

export class HrDashboardTrendPointDto {
  @ApiProperty({ type: String, example: '2026-12' })
  month: string;

  @ApiProperty({ type: Number, example: 92.5 })
  attendancePct: number;
}

export class HrDashboardPendingApprovalsDto {
  @ApiProperty({ type: Number, example: 4 })
  total: number;

  @ApiProperty({
    type: Object,
    additionalProperties: { type: 'number' },
    example: { LEAVE: 2, WEEKOFF: 1, REIMBURSEMENT: 1, ATTENDANCE_CORRECTION: 0 },
  })
  byEntityType: Record<string, number>;

  @ApiProperty({
    type: Object,
    additionalProperties: { type: 'number' },
    example: { NORMAL: 3, AGEING: 1, OVERDUE: 0 },
  })
  byAgeingBand: Record<string, number>;
}

export class HrDashboardPayrollSummaryDto {
  @ApiProperty({ type: String, format: 'uuid' })
  runId: string;

  @ApiProperty({ type: Number, example: 2026 })
  year: number;

  @ApiProperty({ type: Number, example: 12 })
  month: number;

  @ApiProperty({ type: String, example: 'Dec-2026' })
  periodLabel: string;

  @ApiProperty({ enum: PayrollRunStatus })
  status: PayrollRunStatus;

  @ApiProperty({ type: Boolean })
  isProvisional: boolean;

  @ApiProperty({ type: String, enum: ['AGGREGATES_ONLY', 'FULL'] })
  scope: 'AGGREGATES_ONLY' | 'FULL';

  @ApiProperty({ type: String, example: 'INR' })
  currency: string;

  @ApiProperty({ type: Number, example: 25 })
  headcount: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalGrossPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalDeductionsPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalReimbursementsAddedPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalNetPayablePaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  paidNetPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  unpaidNetPaise: number;
}

export class HrDashboardReimbursementSummaryDto {
  @ApiProperty({ type: String, example: '2026-12' })
  month: string;

  @ApiProperty({ type: Number })
  submittedCount: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalOriginalPaise: number;

  @ApiProperty({ type: Number })
  approvedCount: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  totalApprovedPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  paidAmountPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  approvedUnpaidPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  awaitingApprovalPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  manualPaidPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  payrollPaidPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  payrollAttachedUnpaidPaise: number;
}

export class HrDashboardTilesDto {
  @ApiProperty({ type: Number })
  totalEmployees: number;

  @ApiProperty({ type: Number })
  activeEmployees: number;

  @ApiProperty({ type: Number })
  inactiveEmployees: number;

  @ApiProperty({ type: Number })
  todayPresent: number;

  @ApiProperty({ type: Number })
  todayAbsent: number;

  @ApiProperty({ type: String, example: 'not checked in' })
  todayAbsentLabel: string;

  @ApiProperty({ type: Number })
  employeesOnLeaveToday: number;

  @ApiProperty({ type: Number })
  notWorkingToday: number;

  @ApiProperty({ type: Number })
  employedActiveToday: number;

  @ApiProperty({ type: Boolean, example: true })
  isTodayProvisional: boolean;

  @ApiProperty({ type: Number, example: 94.2 })
  attendancePct: number;

  @ApiProperty({ type: () => [HrDashboardDeptCountDto] })
  departmentDistribution: HrDashboardDeptCountDto[];

  @ApiProperty({ type: () => [HrDashboardTrendPointDto] })
  monthlyAttendanceTrend: HrDashboardTrendPointDto[];

  @ApiProperty({ type: () => HrDashboardPendingApprovalsDto })
  pendingApprovals: HrDashboardPendingApprovalsDto;

  @ApiPropertyOptional({ type: () => HrDashboardPayrollSummaryDto, nullable: true })
  monthlyPayrollSummary: HrDashboardPayrollSummaryDto | null;

  @ApiProperty({ type: () => HrDashboardReimbursementSummaryDto })
  monthlyReimbursementSummary: HrDashboardReimbursementSummaryDto;
}

export class HrDashboardResponseDto {
  @ApiProperty({ type: () => HrDashboardFiltersDto })
  filters: HrDashboardFiltersDto;

  @ApiProperty({ type: String, example: '2026-12-29' })
  asOf: string;

  @ApiProperty({ type: String, format: 'date-time' })
  computedAt: string;

  @ApiProperty({ type: String, example: 'INR' })
  currency: string;

  @ApiProperty({ type: () => HrDashboardTilesDto })
  tiles: HrDashboardTilesDto;
}

export class AttendanceDetailRowDto {
  @ApiProperty({ type: String, example: '2026-12-15' })
  date: string;

  @ApiProperty({ type: String, example: 'EMP001' })
  employeeCode: string;

  @ApiProperty({ type: String, example: 'Asha Sen' })
  employeeName: string;

  @ApiProperty({ type: String, example: 'Engineering' })
  departmentName: string;

  @ApiProperty({ enum: AttendanceStatus })
  status: AttendanceStatus;

  @ApiProperty({ type: String, example: '2026-12-15T04:00:00.000Z' })
  checkInAt: string;

  @ApiProperty({ type: String, example: '2026-12-15T12:30:00.000Z' })
  checkOutAt: string;

  @ApiProperty({ type: Number, example: 510 })
  workedMinutes: number;

  @ApiProperty({ type: Boolean })
  missedCheckOut: boolean;

  @ApiProperty({ type: Boolean })
  workedOnNonWorkingDay: boolean;

  @ApiProperty({ enum: AttendanceSource })
  source: AttendanceSource;
}

export class AttendanceDetailReportResponseDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  to: string;

  @ApiProperty({ type: () => [AttendanceDetailRowDto] })
  items: AttendanceDetailRowDto[];
}

export class NonWorkingDayPunchRowDto {
  @ApiProperty({ type: String, example: '2026-12-25' })
  date: string;

  @ApiProperty({ type: String, example: 'EMP001' })
  employeeCode: string;

  @ApiProperty({ type: String, example: 'Asha Sen' })
  employeeName: string;

  @ApiProperty({ type: String, example: 'Engineering' })
  departmentName: string;

  @ApiProperty({ enum: AttendanceStatus })
  classification: AttendanceStatus;

  @ApiProperty({ type: String })
  checkInAt: string;

  @ApiProperty({ type: String })
  checkOutAt: string;

  @ApiProperty({ type: Number })
  workedMinutes: number;

  @ApiProperty({ enum: AttendanceSource })
  source: AttendanceSource;
}

export class NonWorkingDayPunchesReportResponseDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  to: string;

  @ApiProperty({ type: () => [NonWorkingDayPunchRowDto] })
  items: NonWorkingDayPunchRowDto[];
}

export class LeaveDetailRowDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @ApiProperty({ type: String, example: 'EMP001' })
  employeeCode: string;

  @ApiProperty({ type: String, example: 'Asha Sen' })
  employeeName: string;

  @ApiProperty({ type: String, example: 'Engineering' })
  departmentName: string;

  @ApiProperty({ type: String, example: 'CL' })
  leaveTypeCode: string;

  @ApiProperty({ type: String, example: 'Casual Leave' })
  leaveTypeName: string;

  @ApiProperty({ type: Boolean })
  isPaid: boolean;

  @ApiProperty({ type: String, example: '2026-12-10' })
  fromDate: string;

  @ApiProperty({ type: String, example: '2026-12-11' })
  toDate: string;

  @ApiProperty({ type: Boolean })
  isHalfDay: boolean;

  @ApiProperty({ type: String, enum: [...Object.values(HalfDaySession), ''] })
  halfDaySession: string;

  @ApiProperty({ type: String, example: '2' })
  days: string;

  @ApiProperty({ enum: LeaveStatus })
  status: LeaveStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  submittedAt: string;
}

export class LeaveDetailReportResponseDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  to: string;

  @ApiProperty({ type: () => [LeaveDetailRowDto] })
  items: LeaveDetailRowDto[];
}

export class ReimbursementDetailRowDto {
  @ApiProperty({ type: String, example: 'RB-202612-0001' })
  claimNo: string;

  @ApiProperty({ type: String, example: 'EMP001' })
  employeeCode: string;

  @ApiProperty({ type: String, example: 'Asha Sen' })
  employeeName: string;

  @ApiProperty({ type: String, example: 'Engineering' })
  departmentName: string;

  @ApiProperty({ type: String, example: '2026-12-05' })
  fromDate: string;

  @ApiProperty({ type: String, example: '2026-12-06' })
  toDate: string;

  @ApiProperty({ type: Number })
  itemCount: number;

  @ApiProperty({ enum: ReimbursementStatus })
  status: ReimbursementStatus;

  @ApiProperty({ type: String, enum: ['unpaid', 'manual', 'payroll'] })
  paymentRoute: 'unpaid' | 'manual' | 'payroll';

  @ApiProperty({ type: Number, description: 'Integer paise' })
  originalPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  approvedPaise: number;

  @ApiProperty({ type: Number, description: 'Integer paise' })
  paidPaise: number;

  @ApiProperty({ type: String, example: '1500.00' })
  originalInr: string;

  @ApiProperty({ type: String, example: '1400.00' })
  approvedInr: string;

  @ApiProperty({ type: String, example: '1400.00' })
  paidInr: string;

  @ApiProperty({ type: String })
  paidAt: string;

  @ApiProperty({ type: String })
  paymentRef: string;
}

export class ReimbursementDetailReportResponseDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  to: string;

  @ApiProperty({ type: String, example: 'INR' })
  currency: string;

  @ApiProperty({ type: () => [ReimbursementDetailRowDto] })
  items: ReimbursementDetailRowDto[];
}

@ApiTags('reports')
@ApiBearerAuth()
@ApiExtraModels(
  ReportErrorResponseDto,
  HrDashboardResponseDto,
  AttendanceDetailReportResponseDto,
  NonWorkingDayPunchesReportResponseDto,
  LeaveDetailReportResponseDto,
  ReimbursementDetailReportResponseDto,
)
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
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2026-12-29', description: 'Inclusive end date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'department_id', required: false, type: String, format: 'uuid', description: 'Optional department ID filter' })
  @ApiOkResponse({ type: HrDashboardResponseDto, description: '12-tile HR dashboard payload' })
  @ApiBadRequestResponse({ type: ReportErrorResponseDto, description: 'Invalid date range or query parameter' })
  @ApiUnauthorizedResponse({ type: ReportErrorResponseDto, description: 'Missing or invalid access token' })
  @ApiForbiddenResponse({ type: ReportErrorResponseDto, description: 'Restricted to HR and Admin roles' })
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
  @ApiQuery({ name: 'from', required: true, type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: true, type: String, example: '2026-12-31', description: 'Inclusive end date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'department_id', required: false, type: String, format: 'uuid', description: 'Filter by department ID' })
  @ApiQuery({ name: 'user_id', required: false, type: String, format: 'uuid', description: 'Filter by employee user ID (Managers remain scoped to direct reports)' })
  @ApiQuery({ name: 'attendance_status', required: false, enum: AttendanceStatus, description: 'Filter by attendance status' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv', 'xlsx'], description: 'Export format (default: json)' })
  @ApiProduces('application/json', 'text/csv', XLSX_MIME)
  @ApiResponse({
    status: 200,
    description: 'Attendance detail rows in JSON, CSV, or XLSX format',
    content: {
      'application/json': { schema: { $ref: getSchemaPath(AttendanceDetailReportResponseDto) } },
      'text/csv': { schema: { type: 'string' } },
      [XLSX_MIME]: { schema: { type: 'string', format: 'binary' } },
    },
  })
  @ApiBadRequestResponse({ type: ReportErrorResponseDto, description: 'Invalid date range or query parameter' })
  @ApiUnauthorizedResponse({ type: ReportErrorResponseDto, description: 'Missing or invalid access token' })
  @ApiForbiddenResponse({ type: ReportErrorResponseDto, description: 'Restricted to HR, Admin, and Manager roles' })
  @ApiUnprocessableEntityResponse({ type: ReportErrorResponseDto, description: 'Export exceeds report_export_max_rows limit' })
  async attendanceDetail(
    @Query() query: AttendanceDetailQueryDto,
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
  @ApiQuery({ name: 'from', required: true, type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: true, type: String, example: '2026-12-31', description: 'Inclusive end date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'department_id', required: false, type: String, format: 'uuid', description: 'Filter by department ID' })
  @ApiQuery({ name: 'user_id', required: false, type: String, format: 'uuid', description: 'Filter by employee user ID (Managers remain scoped to direct reports)' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv', 'xlsx'], description: 'Export format (default: json)' })
  @ApiProduces('application/json', 'text/csv', XLSX_MIME)
  @ApiResponse({
    status: 200,
    description: 'Non-working-day punches in JSON, CSV, or XLSX format',
    content: {
      'application/json': { schema: { $ref: getSchemaPath(NonWorkingDayPunchesReportResponseDto) } },
      'text/csv': { schema: { type: 'string' } },
      [XLSX_MIME]: { schema: { type: 'string', format: 'binary' } },
    },
  })
  @ApiBadRequestResponse({ type: ReportErrorResponseDto, description: 'Invalid date range or query parameter' })
  @ApiUnauthorizedResponse({ type: ReportErrorResponseDto, description: 'Missing or invalid access token' })
  @ApiForbiddenResponse({ type: ReportErrorResponseDto, description: 'Restricted to HR, Admin, and Manager roles' })
  @ApiUnprocessableEntityResponse({ type: ReportErrorResponseDto, description: 'Export exceeds report_export_max_rows limit' })
  async nonWorkingDayPunches(
    @Query() query: NonWorkingDayPunchesQueryDto,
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
  @ApiQuery({ name: 'from', required: true, type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: true, type: String, example: '2026-12-31', description: 'Inclusive end date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'department_id', required: false, type: String, format: 'uuid', description: 'Filter by department ID' })
  @ApiQuery({ name: 'user_id', required: false, type: String, format: 'uuid', description: 'Filter by employee user ID (Managers remain scoped to direct reports)' })
  @ApiQuery({ name: 'status', required: false, enum: LeaveStatus, description: 'Filter by leave status' })
  @ApiQuery({ name: 'leave_type_id', required: false, type: String, format: 'uuid', description: 'Filter by leave type ID' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv', 'xlsx'], description: 'Export format (default: json)' })
  @ApiProduces('application/json', 'text/csv', XLSX_MIME)
  @ApiResponse({
    status: 200,
    description: 'Privacy-safe leave detail rows in JSON, CSV, or XLSX format (no reasons or attachments)',
    content: {
      'application/json': { schema: { $ref: getSchemaPath(LeaveDetailReportResponseDto) } },
      'text/csv': { schema: { type: 'string' } },
      [XLSX_MIME]: { schema: { type: 'string', format: 'binary' } },
    },
  })
  @ApiBadRequestResponse({ type: ReportErrorResponseDto, description: 'Invalid date range or query parameter' })
  @ApiUnauthorizedResponse({ type: ReportErrorResponseDto, description: 'Missing or invalid access token' })
  @ApiForbiddenResponse({ type: ReportErrorResponseDto, description: 'Restricted to HR, Admin, and Manager roles' })
  @ApiUnprocessableEntityResponse({ type: ReportErrorResponseDto, description: 'Export exceeds report_export_max_rows limit' })
  async leaveDetail(
    @Query() query: LeaveDetailQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const statusFilter =
      query.status && Object.values(LeaveStatus).includes(query.status)
        ? query.status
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
  @ApiQuery({ name: 'from', required: true, type: String, example: '2026-12-01', description: 'Inclusive start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: true, type: String, example: '2026-12-31', description: 'Inclusive end date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'department_id', required: false, type: String, format: 'uuid', description: 'Filter by department ID' })
  @ApiQuery({ name: 'user_id', required: false, type: String, format: 'uuid', description: 'Filter by employee user ID' })
  @ApiQuery({ name: 'status', required: false, enum: ReimbursementStatus, description: 'Filter by reimbursement claim status' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv', 'xlsx'], description: 'Export format (default: json)' })
  @ApiProduces('application/json', 'text/csv', XLSX_MIME)
  @ApiResponse({
    status: 200,
    description: 'Reimbursement detail rows in JSON, CSV, or XLSX format (no bill URLs or storage keys)',
    content: {
      'application/json': { schema: { $ref: getSchemaPath(ReimbursementDetailReportResponseDto) } },
      'text/csv': { schema: { type: 'string' } },
      [XLSX_MIME]: { schema: { type: 'string', format: 'binary' } },
    },
  })
  @ApiBadRequestResponse({ type: ReportErrorResponseDto, description: 'Invalid date range or query parameter' })
  @ApiUnauthorizedResponse({ type: ReportErrorResponseDto, description: 'Missing or invalid access token' })
  @ApiForbiddenResponse({ type: ReportErrorResponseDto, description: 'Restricted to HR and Admin roles' })
  @ApiUnprocessableEntityResponse({ type: ReportErrorResponseDto, description: 'Export exceeds report_export_max_rows limit' })
  async reimbursementsDetail(
    @Query() query: ReimbursementsDetailQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.validateRange(query.from, query.to);
    const companyTz = await this.settings.getCompanyTimeZone();
    const statusFilter =
      query.status &&
      Object.values(ReimbursementStatus).includes(query.status)
        ? query.status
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
