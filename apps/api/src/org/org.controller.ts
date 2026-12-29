import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  CreateDepartmentDto,
  CreateLocationDto,
  DepartmentResponseDto,
  LocationResponseDto,
  UpdateDepartmentDto,
  UpdateLocationDto,
} from './dto/org.dto.js';
import { OrgService } from './org.service.js';

export class LocationListResponseDto {
  @ApiProperty({ type: [LocationResponseDto] })
  items: LocationResponseDto[];
}

export class DepartmentListResponseDto {
  @ApiProperty({ type: [DepartmentResponseDto] })
  items: DepartmentResponseDto[];
}

@ApiTags('org')
@ApiBearerAuth()
@Controller()
export class OrgController {
  constructor(@Inject(OrgService) private readonly orgService: OrgService) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get('locations')
  @ApiOperation({ summary: 'List office locations' })
  @ApiOkResponse({ type: LocationListResponseDto })
  async listLocations(): Promise<LocationListResponseDto> {
    return this.orgService.listLocations();
  }

  @Post('locations')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create office location (Admin only)' })
  @ApiBody({ type: CreateLocationDto })
  @ApiCreatedResponse({ type: LocationResponseDto })
  async createLocation(
    @Body() dto: CreateLocationDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<LocationResponseDto> {
    return this.orgService.createLocation(dto, this.meta(user, req));
  }

  @Patch('locations/:id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update office location (Admin only)' })
  @ApiBody({ type: UpdateLocationDto })
  @ApiOkResponse({ type: LocationResponseDto })
  async updateLocation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLocationDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<LocationResponseDto> {
    return this.orgService.updateLocation(id, dto, this.meta(user, req));
  }

  @Delete('locations/:id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete office location (Admin only)' })
  async deleteLocation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.orgService.deleteLocation(id, this.meta(user, req));
  }

  @Get('departments')
  @ApiOperation({ summary: 'List departments' })
  @ApiOkResponse({ type: DepartmentListResponseDto })
  async listDepartments(): Promise<DepartmentListResponseDto> {
    return this.orgService.listDepartments();
  }

  @Post('departments')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create department (Admin only)' })
  @ApiBody({ type: CreateDepartmentDto })
  @ApiCreatedResponse({ type: DepartmentResponseDto })
  async createDepartment(
    @Body() dto: CreateDepartmentDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<DepartmentResponseDto> {
    return this.orgService.createDepartment(dto, this.meta(user, req));
  }

  @Patch('departments/:id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update department (Admin only)' })
  @ApiBody({ type: UpdateDepartmentDto })
  @ApiOkResponse({ type: DepartmentResponseDto })
  async updateDepartment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDepartmentDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<DepartmentResponseDto> {
    return this.orgService.updateDepartment(id, dto, this.meta(user, req));
  }

  @Delete('departments/:id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete department (Admin only)' })
  async deleteDepartment(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.orgService.deleteDepartment(id, this.meta(user, req));
  }
}
