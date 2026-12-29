import {
  Body,
  Controller,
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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { AttendanceService } from './attendance.service.js';
import {
  AttendanceMonthQueryDto,
  AttendanceRangeQueryDto,
  AttendanceRecordDto,
  AttendanceSummaryDto,
  CorrectAttendanceDto,
  PunchDto,
  TeamAttendanceQueryDto,
} from './dto/attendance.dto.js';

@ApiTags('attendance')
@ApiBearerAuth()
@Controller('attendance')
export class AttendanceController {
  constructor(
    @Inject(AttendanceService)
    private readonly attendanceService: AttendanceService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Post('check-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Geofenced, server-time check-in' })
  @ApiBody({ type: PunchDto })
  @ApiOkResponse({ type: AttendanceRecordDto })
  async checkIn(
    @Body() dto: PunchDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.attendanceService.checkIn(user.id, dto, this.meta(user, req));
  }

  @Post('check-out')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Geofenced, server-time check-out' })
  @ApiBody({ type: PunchDto })
  @ApiOkResponse({ type: AttendanceRecordDto })
  async checkOut(
    @Body() dto: PunchDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.attendanceService.checkOut(user.id, dto, this.meta(user, req));
  }

  @Get('today')
  @ApiOperation({ summary: 'Get own today attendance status and allowed locations' })
  async getToday(@CurrentUser() user: AuthUser) {
    return this.attendanceService.getToday(user.id);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get own monthly attendance summary' })
  @ApiOkResponse({ type: AttendanceSummaryDto })
  async getSummary(
    @Query() query: AttendanceMonthQueryDto,
    @CurrentUser() user: AuthUser,
  ): Promise<AttendanceSummaryDto> {
    return this.attendanceService.getOwnSummary(user.id, query.month);
  }

  @Get('team')
  @Roles(Role.MANAGER, Role.HR, Role.ADMIN)
  @ApiOperation({
    summary: 'List team attendance (Manager direct reports only; HR/Admin all)',
  })
  async listTeam(
    @Query() query: TeamAttendanceQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendanceService.listTeam(user, query);
  }

  @Get()
  @ApiOperation({ summary: 'List own attendance records for a date range' })
  async listOwn(
    @Query() query: AttendanceRangeQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendanceService.listOwn(user.id, query.from, query.to);
  }

  @Patch(':id/correct')
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'HR/Admin direct attendance correction (reason mandatory)' })
  @ApiBody({ type: CorrectAttendanceDto })
  async correct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CorrectAttendanceDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.attendanceService.correctAttendance(
      id,
      dto,
      this.meta(user, req),
    );
  }
}
