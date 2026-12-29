import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { Roles } from '../common/auth/decorators.js';
import { AuditService } from './audit.service.js';

export class AuditLogQueryDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  actor_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  entity_type?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  entity_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ type: Number, default: 25 })
  @IsOptional()
  @Type(() => Number)
  page_size?: number;
}

export class AuditLogListResponseDto {
  @ApiProperty({ type: [Object] })
  items: Record<string, unknown>[];

  @ApiProperty({ type: Number })
  total: number;

  @ApiProperty({ type: Number })
  page: number;

  @ApiProperty({ type: Number })
  pageSize: number;
}

@ApiTags('audit-logs')
@ApiBearerAuth()
@Controller('audit-logs')
@Roles(Role.ADMIN)
export class AuditController {
  constructor(@Inject(AuditService) private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List append-only audit logs (Admin only)' })
  @ApiOkResponse({ type: AuditLogListResponseDto })
  async list(@Query() query: AuditLogQueryDto): Promise<AuditLogListResponseDto> {
    return this.auditService.list(query);
  }
}
