import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request, Response } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  ReportExporterService,
  type ReportColumn,
} from '../reports/report-exporter.service.js';
import { ReportsService } from '../reports/reports.service.js';
import {
  AdjustLeaveBalanceDto,
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  LeaveCalendarQueryDto,
  RevokeLeaveDto,
  UpdateLeaveTypeDto,
} from './dto/leave.dto.js';
import { LeaveService, type LeaveCalendarRow } from './leave.service.js';

const CALENDAR_COLUMNS: ReportColumn<LeaveCalendarRow>[] = [
  { key: 'employeeCode', header: 'Employee Code', width: 16 },
  { key: 'employeeName', header: 'Employee Name', width: 24 },
  { key: 'departmentName', header: 'Department', width: 20 },
  { key: 'leaveTypeCode', header: 'Type', width: 10 },
  { key: 'leaveTypeName', header: 'Leave Type', width: 20 },
  { key: 'fromDate', header: 'From', width: 14 },
  { key: 'toDate', header: 'To', width: 14 },
  { key: 'days', header: 'Days', width: 10 },
  { key: 'status', header: 'Status', width: 18 },
];

@ApiTags('leave')
@ApiBearerAuth()
@Controller()
export class LeaveController {
  constructor(
    @Inject(LeaveService) private readonly leaveService: LeaveService,
    @Inject(ReportExporterService)
    private readonly exporter: ReportExporterService,
    @Inject(ReportsService) private readonly reportsService: ReportsService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  // Leave Types
  @Get('leave/types')
  @ApiOperation({ summary: 'List active leave types' })
  async listTypes() {
    return this.leaveService.listTypes();
  }

  @Post('leave-types')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'Create leave type (HR/Admin only)' })
  @ApiBody({ type: CreateLeaveTypeDto })
  async createType(
    @Body() dto: CreateLeaveTypeDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.createType(dto, this.meta(user, req));
  }

  @Patch('leave-types/:id')
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update leave type (HR/Admin only)' })
  @ApiBody({ type: UpdateLeaveTypeDto })
  async updateType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLeaveTypeDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.updateType(id, dto, this.meta(user, req));
  }

  @Delete('leave-types/:id')
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete leave type (HR/Admin only)' })
  async deleteType(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.deleteType(id, this.meta(user, req));
  }

  // Leave Balances
  @Get('leave/balance')
  @ApiOperation({ summary: 'Get leave balances for self (or user_id for HR/Admin)' })
  async getBalance(
    @CurrentUser() user: AuthUser,
    @Query('year') year?: string,
    @Query('user_id') userId?: string,
  ) {
    return this.leaveService.getBalances(user, year, userId);
  }

  @Post('leave-balances/adjust')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'Manually adjust leave balance (HR/Admin only)' })
  @ApiBody({ type: AdjustLeaveBalanceDto })
  async adjustBalance(
    @Body() dto: AdjustLeaveBalanceDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.adjustBalance(dto, this.meta(user, req));
  }

  // Leave Requests
  @Post('leave/requests')
  @ApiOperation({ summary: 'Apply for leave (cross-year split & balance locked)' })
  @ApiBody({ type: CreateLeaveRequestDto })
  async createRequest(
    @Body() dto: CreateLeaveRequestDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.createRequest(user, dto, this.meta(user, req));
  }

  @Get('leave/requests')
  @ApiOperation({ summary: 'List own leave requests with current approver and age' })
  async listMine(@CurrentUser() user: AuthUser) {
    return this.leaveService.listMine(user.id);
  }

  @Get('leave/approvals')
  @Roles(Role.MANAGER, Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'List pending leave approvals for caller' })
  async listApprovals(@CurrentUser() user: AuthUser) {
    return this.leaveService.listApprovalsForActor(user);
  }

  @Post('leave/requests/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Cancel own pending leave request' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.cancel(user, id, this.meta(user, req));
  }

  @Post('leave/requests/:id/revoke')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Revoke approved future leave (HR/Admin only)' })
  @ApiBody({ type: RevokeLeaveDto })
  async revoke(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RevokeLeaveDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.leaveService.revoke(id, dto.reason, this.meta(user, req));
  }

  // Leave Calendar
  @Get('leave/calendar')
  @Roles(Role.MANAGER, Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: 'Leave calendar (HR/Admin all; Manager team; no reasons/attachments)',
  })
  async calendar(
    @Query() query: LeaveCalendarQueryDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const data = await this.leaveService.getCalendar(user, query);
    const fmt = query.format ?? 'json';
    if (fmt === 'json') {
      res.json(data);
      return;
    }

    const maxRows = await this.reportsService.getExportMaxRows();
    this.exporter.assertRowCap(data.items.length, maxRows);
    await this.reportsService.logExport(
      'leave_calendar',
      fmt,
      { from: query.from, to: query.to, department_id: query.department_id ?? null },
      data.items.length,
      this.meta(user, req),
    );

    if (fmt === 'csv') {
      await this.exporter.writeCsvResponse({
        res,
        filename: `leave-calendar-${query.from}-to-${query.to}.csv`,
        columns: CALENDAR_COLUMNS,
        rows: data.items,
        maxRows,
      });
      return;
    }

    await this.exporter.writeXlsxResponse({
      res,
      filename: `leave-calendar-${query.from}-to-${query.to}.xlsx`,
      sheetName: 'Leave Calendar',
      columns: CALENDAR_COLUMNS,
      rows: data.items,
      maxRows,
    });
  }
}
