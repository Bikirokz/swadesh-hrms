import { Body, Controller, Get, Inject, Patch, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsObject } from 'class-validator';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { SettingsService } from './settings.service.js';

export class UpdateSettingsDto {
  @ApiProperty({ type: Object, example: { geofence_radius_m: 150 } })
  @IsObject()
  settings: Record<string, unknown>;
}

export class SettingsItemDto {
  @ApiProperty({ type: String })
  key: string;

  @ApiProperty({ type: Object, nullable: true })
  value: unknown;

  @ApiProperty({ type: String })
  updatedAt: string;
}

export class SettingsListResponseDto {
  @ApiProperty({ type: [SettingsItemDto] })
  items: SettingsItemDto[];
}

@ApiTags('settings')
@ApiBearerAuth()
@Controller('settings')
@Roles(Role.ADMIN)
export class SettingsController {
  constructor(
    @Inject(SettingsService) private readonly settingsService: SettingsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all system settings (Admin only)' })
  @ApiOkResponse({ type: SettingsListResponseDto })
  async list(): Promise<SettingsListResponseDto> {
    return this.settingsService.listAll();
  }

  @Patch()
  @ApiOperation({ summary: 'Update one or more system settings (Admin only)' })
  @ApiBody({ type: UpdateSettingsDto })
  @ApiOkResponse({ type: SettingsListResponseDto })
  async update(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<SettingsListResponseDto> {
    return this.settingsService.updateMany(dto.settings, {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    });
  }
}
