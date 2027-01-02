import { Controller, Get, Inject, Query, Req, Res } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { AttendanceStatus, Role } from '@prisma/client';
import { IsEnum, IsIn, IsOptional, IsUUID, Matches } from 'class-validator';
import type { Request, Response } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  ReportExporterService,
  type ReportColumn,
} from './report-exporter.service.js';
import {
  ReportsService,
  type DepartmentWiseRow,
  type MonthlySummaryRow,
} from './reports.service.js';

export class MonthlySummaryQueryDto {
  @ApiPropertyOptional({ type: String, example: '2026-12' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'month must be YYYY-MM' })
  month: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String, enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  attendance_status?: AttendanceStatus;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

export class DepartmentWiseQueryDto {
  @ApiPropertyOptional({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-22' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}

const MONTHLY_COLUMNS: ReportColumn<MonthlySummaryRow>[] = [
  { key: 'employeeCode', header: 'Employee Code', width: 16 },
  { key: 'employeeName', header: 'Employee Name', width: 24 },
  { key: 'departmentName', header: 'Department', width: 20 },
  { key: 'present', header: 'Present', width: 10 },
  { key: 'halfDay', header: 'Half Day', width: 10 },
  { key: 'absent', header: 'Absent', width: 10 },
  { key: 'leave', header: 'Leave', width: 10 },
  { key: 'weekoff', header: 'Week-off', width: 10 },
  { key: 'holiday', header: 'Holiday', width: 10 },
  { key: 'missedCheckOut', header: 'Missed Check-out', width: 16 },
  { key: 'workedOnNonWorkingDay', header: 'Non-Working Day Punches', width: 22 },
  { key: 'totalWorkedHours', header: 'Total Hours', width: 12 },
  { key: 'attendancePct', header: 'Attendance %', width: 14 },
];

const DEPT_COLUMNS: ReportColumn<DepartmentWiseRow>[] = [
  { key: 'departmentName', header: 'Department', width: 24 },
  { key: 'headcount', header: 'Headcount', width: 12 },
  { key: 'present', header: 'Present', width: 10 },
  { key: 'halfDay', header: 'Half Day', width: 10 },
  { key: 'absent', header: 'Absent', width: 10 },
  { key: 'leave', header: 'Leave', width: 10 },
  { key: 'weekoff', header: 'Week-off', width: 10 },
  { key: 'holiday', header: 'Holiday', width: 10 },
  { key: 'missedCheckOut', header: 'Missed Check-out', width: 16 },
  { key: 'workedOnNonWorkingDay', header: 'Non-Working Day Punches', width: 22 },
  { key: 'totalWorkedHours', header: 'Total Hours', width: 12 },
  { key: 'attendancePct', header: 'Attendance %', width: 14 },
];

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports/attendance')
export class ReportsController {
  constructor(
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

  @Get('monthly-summary')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary:
      'Monthly attendance summary (HR/Admin all; Manager direct reports only)',
  })
  async monthlySummary(
    @Query() query: MonthlySummaryQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const data = await this.reportsService.getMonthlyAttendanceSummary(
      user,
      query,
    );
    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json(data);
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(data.items.length, maxRows);
    await this.reportsService.logExport(
      'attendance_monthly_summary',
      fmt,
      {
        month: query.month,
        department_id: query.department_id ?? null,
        user_id: query.user_id ?? null,
        attendance_status: query.attendance_status ?? null,
      },
      data.items.length,
      this.meta(user, req),
    );

    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `attendance-monthly-${query.month}.csv`,
        columns: MONTHLY_COLUMNS,
        rows: data.items,
        maxRows,
      });
      return;
    }

    await this.exporter.writeXlsxResponse({
      res,
      filename: `attendance-monthly-${query.month}.xlsx`,
      sheetName: `Monthly ${query.month}`,
      columns: MONTHLY_COLUMNS,
      rows: data.items,
      maxRows,
    });
  }

  @Get('department-wise')
  @Roles(Role.HR, Role.ADMIN, Role.MANAGER)
  @ApiOperation({
    summary: 'Department-wise attendance report (HR/Admin all; Manager direct reports only)',
  })
  async departmentWise(
    @Query() query: DepartmentWiseQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const data = await this.reportsService.getDepartmentWiseAttendance(user, query);
    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json(data);
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(data.items.length, maxRows);
    await this.reportsService.logExport(
      'attendance_department_wise',
      fmt,
      {
        from: query.from,
        to: query.to,
        department_id: query.department_id ?? null,
      },
      data.items.length,
      this.meta(user, req),
    );

    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `attendance-department-${query.from}-to-${query.to}.csv`,
        columns: DEPT_COLUMNS,
        rows: data.items,
        maxRows,
      });
      return;
    }

    await this.exporter.writeXlsxResponse({
      res,
      filename: `attendance-department-${query.from}-to-${query.to}.xlsx`,
      sheetName: 'Department Wise',
      columns: DEPT_COLUMNS,
      rows: data.items,
      maxRows,
    });
  }
}
