import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { AUDIT_ACTIONS, ERROR_CODES } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { AuditService } from '../audit/audit.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  MESSAGE_GATEWAY,
  type MessageGateway,
} from '../messaging/message-gateway.interface.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import {
  decryptAesGcm,
  encryptAesGcm,
  generateTempPassword,
  getCompanyLocalDate,
  maskBankAccount,
} from '../common/crypto/crypto.util.js';
import { ApprovalReassignmentHook } from './approval-reassignment.hook.js';
import {
  serializeAdminHrUser,
  serializeManagerDirectReport,
  serializeSelfProfile,
} from './user-serializer.js';
import type {
  CreateUserDto,
  DeactivateUserDto,
  ListUsersQueryDto,
  UpdateBankDetailsDto,
  UpdateDeviceTokenDto,
  UpdateEmergencyContactDto,
  UpdateUserDto,
} from './dto/users.dto.js';

export interface UserAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

export function normalizeIndianPhone(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (/^\+[1-9]\d{6,14}$/.test(cleaned)) return cleaned;
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
  if (/^91\d{10}$/.test(cleaned)) return `+${cleaned}`;
  throw new BadRequestException({
    code: ERROR_CODES.VALIDATION_ERROR,
    message: 'Phone number must be valid E.164 format or 10-digit Indian mobile number',
    details: { field: 'phone' },
  });
}

const USER_INCLUDE = {
  department: { select: { id: true, name: true } },
  primaryLocation: { select: { id: true, name: true } },
  manager: { select: { id: true, employeeCode: true, name: true } },
} satisfies Prisma.UserInclude;

@Injectable()
export class UsersService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(ApprovalReassignmentHook)
    private readonly approvalHook: ApprovalReassignmentHook,
    @Inject(MESSAGE_GATEWAY) private readonly messageGateway: MessageGateway,
  ) {}

  private async ensureNoManagerCycle(
    userId: string,
    managerId: string | null,
  ): Promise<void> {
    if (!managerId) return;
    if (managerId === userId) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'A user cannot be their own manager',
        details: { field: 'manager_id' },
      });
    }
    const visited = new Set<string>([userId]);
    let current: string | null = managerId;
    while (current) {
      if (visited.has(current)) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Manager assignment would create a reporting cycle',
          details: { field: 'manager_id' },
        });
      }
      visited.add(current);
      const next: { managerId: string | null } | null =
        await this.prisma.user.findFirst({
          where: { id: current, deletedAt: null },
          select: { managerId: true },
        });
      current = next?.managerId ?? null;
    }
  }

  private async assertCanDeactivateOrDelete(
    targetUserId: string,
    actorId: string,
    targetRole: Role,
  ): Promise<void> {
    if (targetUserId === actorId) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: 'You cannot deactivate or delete your own account',
        details: {},
      });
    }
    if (targetRole === Role.ADMIN) {
      const otherActiveAdmins = await this.prisma.user.count({
        where: {
          role: Role.ADMIN,
          status: UserStatus.ACTIVE,
          deletedAt: null,
          id: { not: targetUserId },
        },
      });
      if (otherActiveAdmins === 0) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Cannot deactivate or delete the last active Admin',
          details: {},
        });
      }
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      include: USER_INCLUDE,
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }
    return serializeSelfProfile(user, this.config.bankEncryptionKey);
  }

  async updateMyProfile(
    userId: string,
    dto: UpdateEmergencyContactDto,
    meta: UserAuditMeta,
  ) {
    const existing = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }
    const phone =
      dto.emergency_contact_phone !== undefined
        ? normalizeIndianPhone(dto.emergency_contact_phone)
        : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.user.update({
        where: { id: userId },
        data: {
          ...(dto.emergency_contact_name !== undefined
            ? { emergencyContactName: dto.emergency_contact_name?.trim() || null }
            : {}),
          ...(phone !== undefined ? { emergencyContactPhone: phone } : {}),
          ...(dto.emergency_contact_relation !== undefined
            ? {
                emergencyContactRelation:
                  dto.emergency_contact_relation?.trim() || null,
              }
            : {}),
        },
        include: USER_INCLUDE,
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_EMERGENCY_CONTACT_UPDATED,
          entityType: 'user',
          entityId: userId,
          correlationId: meta.correlationId,
          before: {
            emergencyContactName: existing.emergencyContactName,
            emergencyContactPhone: existing.emergencyContactPhone,
            emergencyContactRelation: existing.emergencyContactRelation,
          },
          after: {
            emergencyContactName: saved.emergencyContactName,
            emergencyContactPhone: saved.emergencyContactPhone,
            emergencyContactRelation: saved.emergencyContactRelation,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    return serializeSelfProfile(updated, this.config.bankEncryptionKey);
  }

  async updateDeviceToken(userId: string, dto: UpdateDeviceTokenDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { fcmDeviceToken: dto.fcm_device_token.trim() },
    });
    return { ok: true };
  }

  async listDirectReports(managerId: string) {
    const rows = await this.prisma.user.findMany({
      where: { managerId, deletedAt: null },
      include: { department: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });
    return {
      items: rows.map((u) => serializeManagerDirectReport(u)),
    };
  }

  async listUsers(query: ListUsersQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.page_size) || 25));
    const where: Prisma.UserWhereInput = { deletedAt: null };

    if (query.status) where.status = query.status;
    if (query.department_id) where.departmentId = query.department_id;
    if (query.manager_id) where.managerId = query.manager_id;
    if (query.location_id) where.primaryLocationId = query.location_id;
    if (query.q && query.q.trim()) {
      const term = query.q.trim();
      where.OR = [
        { employeeCode: { contains: term, mode: 'insensitive' } },
        { name: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
        { designation: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: USER_INCLUDE,
        orderBy: [{ employeeCode: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items: items.map((u) =>
        serializeAdminHrUser(u, this.config.bankEncryptionKey),
      ),
      total,
      page,
      pageSize,
    };
  }

  async getUserById(id: string, actor: AuthUser) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: USER_INCLUDE,
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    if (actor.role === Role.ADMIN || actor.role === Role.HR) {
      return serializeAdminHrUser(user, this.config.bankEncryptionKey);
    }
    if (actor.role === Role.MANAGER && user.managerId === actor.id) {
      return serializeManagerDirectReport(user);
    }
    throw new ForbiddenException({
      code: ERROR_CODES.FORBIDDEN,
      message: 'You do not have permission to view this employee',
      details: {},
    });
  }

  async createUser(dto: CreateUserDto, meta: UserAuditMeta) {
    const employeeCode = dto.employee_code.trim().toUpperCase();
    const email = dto.email?.trim().toLowerCase() || null;
    const phone = normalizeIndianPhone(dto.phone);
    const emergencyPhone = normalizeIndianPhone(dto.emergency_contact_phone);

    const existingCode = await this.prisma.user.findUnique({
      where: { employeeCode },
      select: { id: true },
    });
    if (existingCode) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT,
        message: `Employee code ${employeeCode} already exists`,
        details: { field: 'employee_code' },
      });
    }

    if (email) {
      const existingEmail = await this.prisma.user.findFirst({
        where: { email: { equals: email, mode: 'insensitive' }, deletedAt: null },
        select: { id: true },
      });
      if (existingEmail) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Email address is already in use',
          details: { field: 'email' },
        });
      }
    }

    const [dept, loc] = await Promise.all([
      this.prisma.department.findFirst({
        where: { id: dto.department_id, deletedAt: null },
        select: { id: true },
      }),
      this.prisma.location.findFirst({
        where: { id: dto.primary_location_id, deletedAt: null, isActive: true },
        select: { id: true },
      }),
    ]);
    if (!dept) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Selected department does not exist or is inactive',
        details: { field: 'department_id' },
      });
    }
    if (!loc) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Selected primary location does not exist or is inactive',
        details: { field: 'primary_location_id' },
      });
    }

    if (dto.manager_id) {
      const manager = await this.prisma.user.findFirst({
        where: { id: dto.manager_id, deletedAt: null, status: UserStatus.ACTIVE },
        select: { id: true },
      });
      if (!manager) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Selected manager does not exist or is inactive',
          details: { field: 'manager_id' },
        });
      }
    }

    const dateOfJoining = new Date(dto.date_of_joining);
    const dateOfExit = dto.date_of_exit ? new Date(dto.date_of_exit) : null;
    if (dateOfExit && dateOfExit < dateOfJoining) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'date_of_exit cannot be earlier than date_of_joining',
        details: { field: 'date_of_exit' },
      });
    }

    const temporaryPassword = generateTempPassword(12);
    const passwordHash = await argon2.hash(temporaryPassword, {
      type: argon2.argon2id,
    });

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          employeeCode,
          name: dto.name.trim(),
          email,
          phone,
          passwordHash,
          role: dto.role,
          managerId: dto.manager_id ?? null,
          departmentId: dto.department_id,
          designation: dto.designation?.trim() || null,
          primaryLocationId: dto.primary_location_id,
          dateOfJoining,
          dateOfExit,
          defaultWeeklyOffDay: dto.default_weekly_off_day ?? null,
          status: UserStatus.ACTIVE,
          mustChangePassword: true,
          emergencyContactName: dto.emergency_contact_name?.trim() || null,
          emergencyContactPhone: emergencyPhone,
          emergencyContactRelation:
            dto.emergency_contact_relation?.trim() || null,
        },
        include: USER_INCLUDE,
      });

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_CREATED,
          entityType: 'user',
          entityId: user.id,
          correlationId: meta.correlationId,
          after: {
            employeeCode: user.employeeCode,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            departmentId: user.departmentId,
            primaryLocationId: user.primaryLocationId,
            managerId: user.managerId,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return user;
    });

    let credentialDeliveryFailed = false;
    if (dto.send_credentials && (created.email || created.phone)) {
      try {
        if (created.email) {
          await this.messageGateway.sendEmail({
            to: created.email,
            subject: 'Welcome to Swadesh HRMS — Your Login Credentials',
            text: `Hello ${created.name},\n\nEmployee Code: ${created.employeeCode}\nTemporary Password: ${temporaryPassword}\n\nYou will be required to change your password on first login.`,
          });
        } else if (created.phone) {
          await this.messageGateway.sendSms({
            to: created.phone,
            body: `Swadesh HRMS login: Code ${created.employeeCode}, Temp Password ${temporaryPassword}. Change on first login.`,
          });
        }
      } catch {
        credentialDeliveryFailed = true;
      }
    }

    return {
      user: serializeAdminHrUser(created, this.config.bankEncryptionKey),
      temporaryPassword,
      credentialDeliveryFailed,
    };
  }

  async updateUser(id: string, dto: UpdateUserDto, meta: UserAuditMeta) {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const email =
      dto.email !== undefined
        ? dto.email?.trim().toLowerCase() || null
        : undefined;
    if (email) {
      const dup = await this.prisma.user.findFirst({
        where: {
          email: { equals: email, mode: 'insensitive' },
          id: { not: id },
          deletedAt: null,
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT,
          message: 'Email address is already in use',
          details: { field: 'email' },
        });
      }
    }

    const phone =
      dto.phone !== undefined ? normalizeIndianPhone(dto.phone) : undefined;
    const emergencyPhone =
      dto.emergency_contact_phone !== undefined
        ? normalizeIndianPhone(dto.emergency_contact_phone)
        : undefined;

    if (dto.department_id) {
      const dept = await this.prisma.department.findFirst({
        where: { id: dto.department_id, deletedAt: null },
        select: { id: true },
      });
      if (!dept) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Department not found',
          details: { field: 'department_id' },
        });
      }
    }

    if (dto.primary_location_id) {
      const loc = await this.prisma.location.findFirst({
        where: { id: dto.primary_location_id, deletedAt: null, isActive: true },
        select: { id: true },
      });
      if (!loc) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Location not found or inactive',
          details: { field: 'primary_location_id' },
        });
      }
    }

    if (dto.manager_id !== undefined && dto.manager_id !== null) {
      const mgr = await this.prisma.user.findFirst({
        where: { id: dto.manager_id, deletedAt: null, status: UserStatus.ACTIVE },
        select: { id: true },
      });
      if (!mgr) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Manager not found or inactive',
          details: { field: 'manager_id' },
        });
      }
      await this.ensureNoManagerCycle(id, dto.manager_id);
    }

    const nextJoining = dto.date_of_joining
      ? new Date(dto.date_of_joining)
      : existing.dateOfJoining;
    const nextExit =
      dto.date_of_exit !== undefined
        ? dto.date_of_exit
          ? new Date(dto.date_of_exit)
          : null
        : existing.dateOfExit;
    if (nextExit && nextExit < nextJoining) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'date_of_exit cannot be earlier than date_of_joining',
        details: { field: 'date_of_exit' },
      });
    }

    const managerChanged =
      dto.manager_id !== undefined && dto.manager_id !== existing.managerId;
    const emailChanged = email !== undefined && email !== existing.email;
    const phoneChanged = phone !== undefined && phone !== existing.phone;

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.user.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(email !== undefined ? { email } : {}),
          ...(phone !== undefined ? { phone } : {}),
          ...(dto.role !== undefined ? { role: dto.role } : {}),
          ...(dto.manager_id !== undefined ? { managerId: dto.manager_id } : {}),
          ...(dto.department_id !== undefined
            ? { departmentId: dto.department_id }
            : {}),
          ...(dto.designation !== undefined
            ? { designation: dto.designation?.trim() || null }
            : {}),
          ...(dto.primary_location_id !== undefined
            ? { primaryLocationId: dto.primary_location_id }
            : {}),
          ...(dto.date_of_joining !== undefined
            ? { dateOfJoining: nextJoining }
            : {}),
          ...(dto.date_of_exit !== undefined ? { dateOfExit: nextExit } : {}),
          ...(dto.exit_reason !== undefined
            ? { exitReason: dto.exit_reason?.trim() || null }
            : {}),
          ...(dto.default_weekly_off_day !== undefined
            ? { defaultWeeklyOffDay: dto.default_weekly_off_day }
            : {}),
          ...(dto.emergency_contact_name !== undefined
            ? {
                emergencyContactName:
                  dto.emergency_contact_name?.trim() || null,
              }
            : {}),
          ...(emergencyPhone !== undefined
            ? { emergencyContactPhone: emergencyPhone }
            : {}),
          ...(dto.emergency_contact_relation !== undefined
            ? {
                emergencyContactRelation:
                  dto.emergency_contact_relation?.trim() || null,
              }
            : {}),
        },
        include: USER_INCLUDE,
      });

      if (managerChanged) {
        await this.approvalHook.repointManagerSteps(
          id,
          dto.manager_id ?? null,
          tx,
          meta.actorId,
        );
      }

      if (emailChanged || phoneChanged) {
        await this.notifications.create(
          {
            userId: id,
            title: 'Profile contact updated',
            body: 'Your email or phone number was updated by an administrator.',
            entityType: 'user',
            entityId: id,
          },
          tx,
        );
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_UPDATED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            name: existing.name,
            email: existing.email,
            phone: existing.phone,
            role: existing.role,
            managerId: existing.managerId,
            departmentId: existing.departmentId,
            designation: existing.designation,
            primaryLocationId: existing.primaryLocationId,
          },
          after: {
            name: saved.name,
            email: saved.email,
            phone: saved.phone,
            role: saved.role,
            managerId: saved.managerId,
            departmentId: saved.departmentId,
            designation: saved.designation,
            primaryLocationId: saved.primaryLocationId,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return saved;
    });

    return serializeAdminHrUser(updated, this.config.bankEncryptionKey);
  }

  async deactivateUser(id: string, dto: DeactivateUserDto, meta: UserAuditMeta) {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    await this.assertCanDeactivateOrDelete(id, meta.actorId, existing.role);

    const tz = await this.settings.getCompanyTimeZone();
    const exitDateStr = dto.date_of_exit
      ? dto.date_of_exit.slice(0, 10)
      : existing.dateOfExit
        ? existing.dateOfExit.toISOString().slice(0, 10)
        : getCompanyLocalDate(tz);

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.user.update({
        where: { id },
        data: {
          status: UserStatus.INACTIVE,
          dateOfExit: new Date(exitDateStr),
          exitReason: dto.exit_reason?.trim() || existing.exitReason,
          fcmDeviceToken: null,
        },
        include: USER_INCLUDE,
      });
      await tx.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.approvalHook.unassignApprover(id, tx, meta.actorId);
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_DEACTIVATED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: { status: existing.status, dateOfExit: existing.dateOfExit },
          after: {
            status: saved.status,
            dateOfExit: saved.dateOfExit,
            exitReason: saved.exitReason,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    return serializeAdminHrUser(updated, this.config.bankEncryptionKey);
  }

  async activateUser(id: string, meta: UserAuditMeta) {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const tz = await this.settings.getCompanyTimeZone();
    const today = getCompanyLocalDate(tz);
    if (existing.dateOfExit && existing.dateOfExit.toISOString().slice(0, 10) < today) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Cannot activate an employee whose exit date is in the past',
        details: { dateOfExit: existing.dateOfExit.toISOString().slice(0, 10) },
      });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.user.update({
        where: { id },
        data: {
          status: UserStatus.ACTIVE,
        },
        include: USER_INCLUDE,
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_ACTIVATED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: { status: existing.status },
          after: { status: saved.status },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    return serializeAdminHrUser(updated, this.config.bankEncryptionKey);
  }

  async deleteUser(id: string, meta: UserAuditMeta) {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    await this.assertCanDeactivateOrDelete(id, meta.actorId, existing.role);

    const tz = await this.settings.getCompanyTimeZone();
    const exitDate = existing.dateOfExit ?? new Date(getCompanyLocalDate(tz));

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          status: UserStatus.INACTIVE,
          dateOfExit: exitDate,
          fcmDeviceToken: null,
          deletedAt: new Date(),
        },
      });
      await tx.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.approvalHook.unassignApprover(id, tx, meta.actorId);
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_DELETED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: { employeeCode: existing.employeeCode, status: existing.status },
          after: { status: UserStatus.INACTIVE, deletedAt: new Date().toISOString() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return { ok: true };
  }

  async resetUserPassword(
    id: string,
    sendCredentials: boolean,
    meta: UserAuditMeta,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, employeeCode: true, name: true, email: true, phone: true },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const temporaryPassword = generateTempPassword(12);
    const passwordHash = await argon2.hash(temporaryPassword, {
      type: argon2.argon2id,
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          passwordHash,
          mustChangePassword: true,
          failedAttempts: 0,
          lockedUntil: null,
        },
      });
      await tx.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_PASSWORD_RESET_BY_ADMIN,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          after: { employeeCode: user.employeeCode, mustChangePassword: true },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    let credentialDeliveryFailed = false;
    if (sendCredentials && (user.email || user.phone)) {
      try {
        if (user.email) {
          await this.messageGateway.sendEmail({
            to: user.email,
            subject: 'Swadesh HRMS — Password Reset by Administrator',
            text: `Hello ${user.name},\n\nYour temporary password is: ${temporaryPassword}\n\nYou will be required to change it on your next login.`,
          });
        } else if (user.phone) {
          await this.messageGateway.sendSms({
            to: user.phone,
            body: `Swadesh HRMS temp password: ${temporaryPassword}. Change on next login.`,
          });
        }
      } catch {
        credentialDeliveryFailed = true;
      }
    }

    return {
      temporaryPassword,
      credentialDeliveryFailed,
    };
  }

  async updateBankDetails(
    id: string,
    dto: UpdateBankDetailsDto,
    meta: UserAuditMeta,
  ) {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const oldMasked = existing.bankAccountNoEnc
      ? maskBankAccount(
          decryptAesGcm(existing.bankAccountNoEnc, this.config.bankEncryptionKey),
        )
      : null;
    const newEnc = encryptAesGcm(
      dto.bank_account_no.trim(),
      this.config.bankEncryptionKey,
    );
    const newMasked = maskBankAccount(dto.bank_account_no.trim());
    const now = new Date();

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.user.update({
        where: { id },
        data: {
          bankAccountNoEnc: newEnc,
          bankIfsc: dto.bank_ifsc.trim().toUpperCase(),
          bankAccountName: dto.bank_account_name.trim(),
          bankDetailsUpdatedAt: now,
        },
        include: USER_INCLUDE,
      });

      await this.notifications.create(
        {
          userId: id,
          title: 'Bank details updated',
          body: `Your bank account ending in ${newMasked?.slice(-4) ?? '****'} was updated by HR/Admin.`,
          entityType: 'user',
          entityId: id,
        },
        tx,
      );

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_BANK_DETAILS_UPDATED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: {
            bankAccountMasked: oldMasked,
            bankIfsc: existing.bankIfsc,
            bankAccountName: existing.bankAccountName,
          },
          after: {
            bankAccountMasked: newMasked,
            bankIfsc: saved.bankIfsc,
            bankAccountName: saved.bankAccountName,
            bankDetailsUpdatedAt: now.toISOString(),
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );

      return saved;
    });

    return serializeAdminHrUser(updated, this.config.bankEncryptionKey);
  }

  async getUserLocations(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        primaryLocation: {
          select: {
            id: true,
            name: true,
            latitude: true,
            longitude: true,
            radiusM: true,
            isActive: true,
          },
        },
        extraLocations: {
          where: { deletedAt: null },
          select: {
            location: {
              select: {
                id: true,
                name: true,
                latitude: true,
                longitude: true,
                radiusM: true,
                isActive: true,
              },
            },
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }
    return {
      primaryLocation: user.primaryLocation,
      extraLocations: user.extraLocations.map((e) => e.location),
    };
  }

  async updateUserLocations(
    id: string,
    locationIds: string[],
    meta: UserAuditMeta,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, primaryLocationId: true },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'User not found',
        details: {},
      });
    }

    const uniqueIds = Array.from(
      new Set(locationIds.filter((lid) => lid !== user.primaryLocationId)),
    );

    if (uniqueIds.length > 0) {
      const activeLocs = await this.prisma.location.findMany({
        where: { id: { in: uniqueIds }, isActive: true, deletedAt: null },
        select: { id: true },
      });
      if (activeLocs.length !== uniqueIds.length) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'One or more selected locations do not exist or are inactive',
          details: {},
        });
      }
    }

    await this.prisma.$transaction(async (tx) => {
      const prev = await tx.userLocation.findMany({
        where: { userId: id, deletedAt: null },
        select: { locationId: true },
      });
      const prevIds = prev.map((p) => p.locationId);

      // Soft-delete removed links
      await tx.userLocation.updateMany({
        where: {
          userId: id,
          deletedAt: null,
          ...(uniqueIds.length > 0 ? { locationId: { notIn: uniqueIds } } : {}),
        },
        data: { deletedAt: new Date() },
      });

      // Upsert active links
      for (const locationId of uniqueIds) {
        await tx.userLocation.upsert({
          where: { userId_locationId: { userId: id, locationId } },
          create: { userId: id, locationId },
          update: { deletedAt: null },
        });
      }

      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.USER_LOCATIONS_UPDATED,
          entityType: 'user',
          entityId: id,
          correlationId: meta.correlationId,
          before: { extraLocationIds: prevIds },
          after: { extraLocationIds: uniqueIds },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return this.getUserLocations(id);
  }
}
