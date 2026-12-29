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
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { ApprovalEntityType, Role } from '@prisma/client';
import {
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { ApprovalsService } from './approvals.service.js';

export class ApprovalDecisionDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}

export class ReassignApprovalDto {
  @ApiProperty({ type: String })
  @IsUUID()
  assignee_id: string;

  @ApiProperty({ type: String, example: 'Previous manager on leave' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class OverviewQueryDto {
  @ApiPropertyOptional({ type: String, enum: ApprovalEntityType })
  @IsOptional()
  @IsEnum(ApprovalEntityType)
  entity_type?: ApprovalEntityType;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  requester_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  approver_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['NORMAL', 'AGEING', 'OVERDUE'] })
  @IsOptional()
  @IsIn(['NORMAL', 'AGEING', 'OVERDUE'])
  ageing_band?: 'NORMAL' | 'AGEING' | 'OVERDUE';

  @ApiPropertyOptional({ type: String, enum: ['true', 'false'] })
  @IsOptional()
  @IsIn(['true', 'false'])
  unassigned?: string;
}

@ApiTags('approvals')
@ApiBearerAuth()
@Controller('approvals')
export class ApprovalsController {
  constructor(
    @Inject(ApprovalsService)
    private readonly approvalsService: ApprovalsService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get('pending')
  @ApiOperation({ summary: 'List caller actionable pending approvals with age' })
  async listPending(@CurrentUser() user: AuthUser) {
    return this.approvalsService.listPending(user);
  }

  @Get('overview')
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'Read-only overview of all pending approvals (HR/Admin)' })
  async listOverview(@Query() query: OverviewQueryDto) {
    return this.approvalsService.listOverview(query);
  }

  @Get('unassigned')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List unassigned pending approvals (Admin only)' })
  async listUnassigned() {
    return this.approvalsService.listUnassigned();
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get approval steps and audit-derived history' })
  async getDetail(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.approvalsService.getDetail(id, user);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Approve current step (row-locked, no self-approval)' })
  @ApiBody({ type: ApprovalDecisionDto })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApprovalDecisionDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.approvalsService.decide(
      id,
      'APPROVED',
      dto?.comment,
      user,
      this.meta(user, req),
    );
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Reject current step (comment mandatory)' })
  @ApiBody({ type: ApprovalDecisionDto })
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApprovalDecisionDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.approvalsService.decide(
      id,
      'REJECTED',
      dto?.comment,
      user,
      this.meta(user, req),
    );
  }

  @Post(':id/reassign')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Reassign pending approval step (Admin only)' })
  @ApiBody({ type: ReassignApprovalDto })
  async reassign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReassignApprovalDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.approvalsService.reassign(
      id,
      dto.assignee_id,
      dto.reason,
      user,
      this.meta(user, req),
    );
  }
}
