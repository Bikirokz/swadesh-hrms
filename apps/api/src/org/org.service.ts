import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type {
  CreateDepartmentDto,
  CreateLocationDto,
  UpdateDepartmentDto,
  UpdateLocationDto,
} from './dto/org.dto.js';

export interface OrgAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

@Injectable()
export class OrgService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private serializeLocation(loc: {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    radiusM: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: loc.id,
      name: loc.name,
      latitude: loc.latitude,
      longitude: loc.longitude,
      radiusM: loc.radiusM,
      isActive: loc.isActive,
      createdAt: loc.createdAt.toISOString(),
      updatedAt: loc.updatedAt.toISOString(),
    };
  }

  private serializeDepartment(dept: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: dept.id,
      name: dept.name,
      createdAt: dept.createdAt.toISOString(),
      updatedAt: dept.updatedAt.toISOString(),
    };
  }

  async listLocations() {
    const rows = await this.prisma.location.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });
    return { items: rows.map((r) => this.serializeLocation(r)) };
  }

  async createLocation(dto: CreateLocationDto, meta: OrgAuditMeta) {
    const name = dto.name.trim();
    const loc = await this.prisma.$transaction(async (tx) => {
      const created = await tx.location.create({
        data: {
          name,
          latitude: dto.latitude,
          longitude: dto.longitude,
          radiusM: dto.radius_m ?? 100,
          isActive: dto.is_active ?? true,
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LOCATION_CREATED,
          entityType: 'location',
          entityId: created.id,
          correlationId: meta.correlationId,
          after: {
            name: created.name,
            latitude: created.latitude,
            longitude: created.longitude,
            radiusM: created.radiusM,
            isActive: created.isActive,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return created;
    });
    return this.serializeLocation(loc);
  }

  async updateLocation(id: string, dto: UpdateLocationDto, meta: OrgAuditMeta) {
    const existing = await this.prisma.location.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Location not found',
        details: {},
      });
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.location.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
          ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          ...(dto.radius_m !== undefined ? { radiusM: dto.radius_m } : {}),
          ...(dto.is_active !== undefined ? { isActive: dto.is_active } : {}),
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LOCATION_UPDATED,
          entityType: 'location',
          entityId: saved.id,
          correlationId: meta.correlationId,
          before: {
            name: existing.name,
            latitude: existing.latitude,
            longitude: existing.longitude,
            radiusM: existing.radiusM,
            isActive: existing.isActive,
          },
          after: {
            name: saved.name,
            latitude: saved.latitude,
            longitude: saved.longitude,
            radiusM: saved.radiusM,
            isActive: saved.isActive,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });
    return this.serializeLocation(updated);
  }

  async deleteLocation(id: string, meta: OrgAuditMeta) {
    const existing = await this.prisma.location.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Location not found',
        details: {},
      });
    }
    const activeCount = await this.prisma.user.count({
      where: {
        primaryLocationId: id,
        deletedAt: null,
        status: UserStatus.ACTIVE,
      },
    });
    if (activeCount > 0) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Cannot delete a location assigned to active employees',
        details: { activeUsers: activeCount },
      });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.location.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.LOCATION_DELETED,
          entityType: 'location',
          entityId: id,
          correlationId: meta.correlationId,
          before: { name: existing.name, isActive: existing.isActive },
          after: { deletedAt: new Date().toISOString() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { ok: true };
  }

  async listDepartments() {
    const rows = await this.prisma.department.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });
    return { items: rows.map((r) => this.serializeDepartment(r)) };
  }

  async createDepartment(dto: CreateDepartmentDto, meta: OrgAuditMeta) {
    const name = dto.name.trim();
    const existing = await this.prisma.department.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    });
    if (existing && !existing.deletedAt) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Department with this name already exists',
        details: {},
      });
    }

    const dept = await this.prisma.$transaction(async (tx) => {
      const created = existing
        ? await tx.department.update({
            where: { id: existing.id },
            data: { name, deletedAt: null },
          })
        : await tx.department.create({ data: { name } });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DEPARTMENT_CREATED,
          entityType: 'department',
          entityId: created.id,
          correlationId: meta.correlationId,
          after: { name: created.name },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return created;
    });
    return this.serializeDepartment(dept);
  }

  async updateDepartment(id: string, dto: UpdateDepartmentDto, meta: OrgAuditMeta) {
    const existing = await this.prisma.department.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Department not found',
        details: {},
      });
    }
    const name = dto.name.trim();
    const dup = await this.prisma.department.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        id: { not: id },
        deletedAt: null,
      },
    });
    if (dup) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Department with this name already exists',
        details: {},
      });
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.department.update({
        where: { id },
        data: { name },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DEPARTMENT_UPDATED,
          entityType: 'department',
          entityId: saved.id,
          correlationId: meta.correlationId,
          before: { name: existing.name },
          after: { name: saved.name },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });
    return this.serializeDepartment(updated);
  }

  async deleteDepartment(id: string, meta: OrgAuditMeta) {
    const existing = await this.prisma.department.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Department not found',
        details: {},
      });
    }
    const activeCount = await this.prisma.user.count({
      where: {
        departmentId: id,
        deletedAt: null,
        status: UserStatus.ACTIVE,
      },
    });
    if (activeCount > 0) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'Cannot delete a department assigned to active employees',
        details: { activeUsers: activeCount },
      });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.department.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DEPARTMENT_DELETED,
          entityType: 'department',
          entityId: id,
          correlationId: meta.correlationId,
          before: { name: existing.name },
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
