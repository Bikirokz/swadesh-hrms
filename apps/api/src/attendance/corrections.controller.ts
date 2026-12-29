import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { CorrectionStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { CorrectionsService } from './corrections.service.js';

export class CreateCorrectionDto {
  @ApiProperty({ type: String, example: '2026-12-20' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2026-12-20T03:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  requested_check_in?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2026-12-20T12:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  requested_check_out?: string | null;

  @ApiProperty({ type: String, example: 'GPS unavailable at client site' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class ListCorrectionsQueryDto {
  @ApiPropertyOptional({ type: String, enum: ['mine', 'team'] })
  @IsOptional()
  @IsIn(['mine', 'team'])
  scope?: string;

  @ApiPropertyOptional({ type: String, enum: CorrectionStatus })
  @IsOptional()
  @IsEnum(CorrectionStatus)
  status?: CorrectionStatus;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;
}

@ApiTags('attendance')
@ApiBearerAuth()
@Controller('attendance/corrections')
export class CorrectionsController {
  constructor(
    @Inject(CorrectionsService)
    private readonly correctionsService: CorrectionsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Submit attendance correction request (Manager -> HR)' })
  @ApiBody({ type: CreateCorrectionDto })
  async submit(
    @Body() dto: CreateCorrectionDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.correctionsService.submit(user, dto, {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    });
  }

  @Get()
  @ApiOperation({
    summary: 'List attendance corrections (own, Manager direct reports, or HR/Admin all)',
  })
  async list(
    @Query() query: ListCorrectionsQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.correctionsService.list(user, query);
  }
}
