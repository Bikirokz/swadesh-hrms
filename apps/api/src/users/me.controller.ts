import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Put,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  UpdateDeviceTokenDto,
  UpdateEmergencyContactDto,
} from './dto/users.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('me')
@ApiBearerAuth()
@Controller('me')
export class MeController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated employee profile (masked bank)' })
  @ApiOkResponse({ description: 'Current employee profile' })
  async getMe(@CurrentUser() user: AuthUser) {
    return this.usersService.getMe(user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update own emergency contact fields only' })
  @ApiBody({ type: UpdateEmergencyContactDto })
  async updateProfile(
    @Body() dto: UpdateEmergencyContactDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.updateMyProfile(user.id, dto, {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    });
  }

  @Put('device-token')
  @ApiOperation({ summary: 'Register/update FCM push device token' })
  @ApiBody({ type: UpdateDeviceTokenDto })
  async updateDeviceToken(
    @Body() dto: UpdateDeviceTokenDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.updateDeviceToken(user.id, dto);
  }
}
