import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  CreateWeekoffRequestDto,
  ListWeekoffQueryDto,
  RevokeWeekoffDto,
} from './dto/weekoff.dto.js';
import { WeekoffService } from './weekoff.service.js';

@ApiTags('weekoff')
@ApiBearerAuth()
@Controller('weekoff')
export class WeekoffController {
  constructor(
    @Inject(WeekoffService) private readonly weekoffService: WeekoffService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get('context')
  @ApiOperation({
    summary: 'Get week-off swap context (baseline off day, notice, day eligibility) for a Mon–Sun week',
  })
  async getContext(
    @CurrentUser() user: AuthUser,
    @Query('week_start') weekStart?: string,
  ) {
    return this.weekoffService.getContext(user, weekStart);
  }

  @Get('requests')
  @ApiOperation({
    summary: 'List own week-off swap requests (HR/Admin may pass scope=all)',
  })
  async list(
    @Query() query: ListWeekoffQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.weekoffService.list(user, query);
  }

  @Post('requests')
  @ApiOperation({
    summary: 'Submit a week-off swap request (single-step HR approval)',
  })
  @ApiBody({ type: CreateWeekoffRequestDto })
  async create(
    @Body() dto: CreateWeekoffRequestDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.weekoffService.create(user, dto, this.meta(user, req));
  }

  @Get('approvals')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'List pending week-off approvals for caller (HR/Admin)' })
  async listApprovals(@CurrentUser() user: AuthUser) {
    return this.weekoffService.listApprovalsForActor(user);
  }

  @Post('requests/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Cancel own pending week-off swap request' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.weekoffService.cancel(user, id, this.meta(user, req));
  }

  @Post('requests/:id/revoke')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Revoke approved week-off swap (HR/Admin only)' })
  @ApiBody({ type: RevokeWeekoffDto })
  async revoke(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RevokeWeekoffDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.weekoffService.revoke(id, dto.reason, this.meta(user, req));
  }
}
