import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Inject,
  Injectable,
  NotFoundException,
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
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { Prisma, Role } from '@prisma/client';
import {
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { Request } from 'express';
import { AUDIT_ACTIONS, ERROR_CODES } from '@hrms/shared';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { toDateOnlyUtc } from '../attendance/geofence.util.js';

export class CreateHolidayDto {
  @ApiProperty({ type: String, example: '2026-08-15' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @ApiProperty({ type: String, example: 'Independence Day' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsUUID()
  location_id?: string | null;
}

export class UpdateHolidayDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsUUID()
  location_id?: string | null;
}

@Injectable()
export class HolidaysService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private serialize(h: {
    id: string;
    date: Date;
    name: string;
    locationId: string | null;
    location?: { id: string; name: string } | null;
    createdAt: Date;
  }) {
    return {
      id: h.id,
      date: h.date.toISOString().slice(0, 10),
      name: h.name,
      locationId: h.locationId,
      locationName: h.location?.name ?? null,
      createdAt: h.createdAt.toISOString(),
    };
  }

  async list(year?: string, locationId?: string) {
    const where: Prisma.HolidayWhereInput = { deletedAt: null };
    if (year && /^\d{4}$/.test(year)) {
      where.date = {
        gte: toDateOnlyUtc(`${year}-01-01`),
        lte: toDateOnlyUtc(`${year}-12-31`),
      };
    }
    if (locationId) {
      where.OR = [{ locationId: null }, { locationId }];
    }
    const items = await this.prisma.holiday.findMany({
      where,
      include: { location: { select: { id: true, name: true } } },
      orderBy: [{ date: 'asc' }, { name: 'asc' }],
    });
    return { items: items.map((h) => this.serialize(h)) };
  }

  async create(
    dto: CreateHolidayDto,
    meta: { actorId: string; correlationId?: string | null; ip?: string | null; device?: string | null },
  ) {
    if (dto.location_id) {
      const loc = await this.prisma.location.findFirst({
        where: { id: dto.location_id, deletedAt: null },
        select: { id: true },
      });
      if (!loc) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Location not found',
          details: { field: 'location_id' },
        });
      }
    }

    try {
      const saved = await this.prisma.$transaction(async (tx) => {
        const created = await tx.holiday.create({
          data: {
            date: toDateOnlyUtc(dto.date),
            name: dto.name.trim(),
            locationId: dto.location_id ?? null,
          },
          include: { location: { select: { id: true, name: true } } },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.HOLIDAY_CREATED,
            entityType: 'holiday',
            entityId: created.id,
            correlationId: meta.correlationId,
            after: { date: dto.date, name: created.name, locationId: created.locationId },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return created;
      });
      return this.serialize(saved);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'A holiday already exists for this date and location scope',
          details: {},
        });
      }
      throw err;
    }
  }

  async update(
    id: string,
    dto: UpdateHolidayDto,
    meta: { actorId: string; correlationId?: string | null; ip?: string | null; device?: string | null },
  ) {
    const existing = await this.prisma.holiday.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Holiday not found',
        details: {},
      });
    }
    try {
      const saved = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.holiday.update({
          where: { id },
          data: {
            ...(dto.date !== undefined ? { date: toDateOnlyUtc(dto.date) } : {}),
            ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
            ...(dto.location_id !== undefined ? { locationId: dto.location_id } : {}),
          },
          include: { location: { select: { id: true, name: true } } },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.HOLIDAY_UPDATED,
            entityType: 'holiday',
            entityId: id,
            correlationId: meta.correlationId,
            before: {
              date: existing.date.toISOString().slice(0, 10),
              name: existing.name,
              locationId: existing.locationId,
            },
            after: {
              date: updated.date.toISOString().slice(0, 10),
              name: updated.name,
              locationId: updated.locationId,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return updated;
      });
      return this.serialize(saved);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'A holiday already exists for this date and location scope',
          details: {},
        });
      }
      throw err;
    }
  }

  async remove(
    id: string,
    meta: { actorId: string; correlationId?: string | null; ip?: string | null; device?: string | null },
  ) {
    const existing = await this.prisma.holiday.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Holiday not found',
        details: {},
      });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.holiday.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.HOLIDAY_DELETED,
          entityType: 'holiday',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            date: existing.date.toISOString().slice(0, 10),
            name: existing.name,
            locationId: existing.locationId,
          },
          after: { deletedAt: new Date().toISOString() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }
}

@ApiTags('holidays')
@ApiBearerAuth()
@Controller('holidays')
export class HolidaysController {
  constructor(
    @Inject(HolidaysService) private readonly holidaysService: HolidaysService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get()
  @ApiOperation({ summary: 'List holidays (optional year and location filter)' })
  async list(
    @Query('year') year?: string,
    @Query('location_id') locationId?: string,
  ) {
    return this.holidaysService.list(year, locationId);
  }

  @Post()
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'Create holiday (HR/Admin only)' })
  @ApiBody({ type: CreateHolidayDto })
  async create(
    @Body() dto: CreateHolidayDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.holidaysService.create(dto, this.meta(user, req));
  }

  @Patch(':id')
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update holiday (HR/Admin only)' })
  @ApiBody({ type: UpdateHolidayDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHolidayDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.holidaysService.update(id, dto, this.meta(user, req));
  }

  @Delete(':id')
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete holiday (HR/Admin only)' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.holidaysService.remove(id, this.meta(user, req));
  }
}
