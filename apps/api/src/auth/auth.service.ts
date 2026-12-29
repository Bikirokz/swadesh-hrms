import { createHmac, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { AUDIT_ACTIONS, ERROR_CODES } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { AuditService } from '../audit/audit.service.js';
import {
  MESSAGE_GATEWAY,
  type MessageGateway,
} from '../messaging/message-gateway.interface.js';
import {
  constantTimeEquals,
  generateOtp6,
  generateRandomHex,
  validatePasswordPolicy,
} from '../common/crypto/crypto.util.js';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  LoginResponseDto,
  ResetPasswordDto,
  VerifyOtpDto,
} from './dto/login.dto.js';

export const REFRESH_COOKIE_NAME = 'hrms_refresh_token';
export const CSRF_COOKIE_NAME = 'hrms_csrf_token';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const OTP_EXPIRY_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 3;
const GENERIC_LOGIN_ERROR = 'Invalid employee code or password';
const GENERIC_FORGOT_MESSAGE =
  'If the employee code is registered, an OTP has been sent.';

export interface RequestMeta {
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
  isWeb: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(MESSAGE_GATEWAY) private readonly messageGateway: MessageGateway,
  ) {}

  private hmac(value: string): string {
    return createHmac('sha256', this.config.jwt.refreshSecret)
      .update(value)
      .digest('hex');
  }

  private async signAccessToken(user: {
    id: string;
    employeeCode: string;
    role: string;
  }): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        employeeCode: user.employeeCode,
        role: user.role,
      },
      {
        secret: this.config.jwt.accessSecret,
        expiresIn: this.config.jwt.accessTtl as JwtSignOptions['expiresIn'],
      },
    );
  }

  private async issueRefreshToken(
    userId: string,
    familyId: string,
    deviceId?: string | null,
  ): Promise<{ raw: string; id: string; expiresAt: Date }> {
    const id = randomUUID();
    const secret = generateRandomHex(32);
    const tokenHash = this.hmac(secret);
    const expiresAt = new Date(
      Date.now() + this.config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000,
    );

    await this.prisma.refreshToken.create({
      data: {
        id,
        userId,
        familyId,
        tokenHash,
        deviceId: deviceId ?? null,
        expiresAt,
      },
    });

    return { raw: `${id}.${secret}`, id, expiresAt };
  }

  private parseCompositeToken(raw: string): { id: string; secret: string } | null {
    const parts = raw.split('.');
    if (parts.length !== 2) return null;
    const [id, secret] = parts;
    if (!id || !secret) return null;
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return null;
    }
    return { id, secret };
  }

  async login(
    dto: LoginDto,
    meta: RequestMeta,
  ): Promise<{ body: LoginResponseDto; rawRefreshToken: string; csrfToken?: string }> {
    const employeeCode = dto.employee_code.trim().toUpperCase();
    const user = await this.prisma.user.findFirst({
      where: {
        employeeCode,
        deletedAt: null,
      },
      select: {
        id: true,
        employeeCode: true,
        name: true,
        role: true,
        status: true,
        passwordHash: true,
        mustChangePassword: true,
        locationConsentAt: true,
        failedAttempts: true,
        lockedUntil: true,
      },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      await this.audit.log({
        actorId: user?.id ?? null,
        action: AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
        entityType: 'auth',
        entityId: user?.id ?? null,
        correlationId: meta.correlationId,
        after: { employeeCode, reason: 'invalid_or_inactive' },
        ip: meta.ip,
        device: meta.device,
      });
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: GENERIC_LOGIN_ERROR,
        details: {},
      });
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      await this.audit.log({
        actorId: user.id,
        action: AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
        entityType: 'auth',
        entityId: user.id,
        correlationId: meta.correlationId,
        after: { employeeCode, reason: 'account_locked' },
        ip: meta.ip,
        device: meta.device,
      });
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: GENERIC_LOGIN_ERROR,
        details: {},
      });
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) {
      const nextAttempts =
        user.lockedUntil && user.lockedUntil.getTime() <= Date.now()
          ? 1
          : user.failedAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      const lockedUntil = shouldLock
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: nextAttempts,
          lockedUntil,
        },
      });

      await this.audit.log({
        actorId: user.id,
        action: shouldLock
          ? AUDIT_ACTIONS.AUTH_LOCKED
          : AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
        entityType: 'auth',
        entityId: user.id,
        correlationId: meta.correlationId,
        after: {
          employeeCode,
          failedAttempts: nextAttempts,
          locked: shouldLock,
        },
        ip: meta.ip,
        device: meta.device,
      });

      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: GENERIC_LOGIN_ERROR,
        details: {},
      });
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    const familyId = randomUUID();
    const [accessToken, refresh] = await Promise.all([
      this.signAccessToken(user),
      this.issueRefreshToken(user.id, familyId, dto.device_id),
    ]);
    const csrfToken = meta.isWeb ? generateRandomHex(24) : undefined;

    await this.audit.log({
      actorId: user.id,
      action: AUDIT_ACTIONS.AUTH_LOGIN,
      entityType: 'auth',
      entityId: user.id,
      correlationId: meta.correlationId,
      after: { client: meta.isWeb ? 'web' : 'mobile', familyId },
      ip: meta.ip,
      device: meta.device,
    });

    const body: LoginResponseDto = {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      ...(meta.isWeb ? { csrfToken } : { refreshToken: refresh.raw }),
      mustChangePassword: user.mustChangePassword,
      locationConsentRequired: !user.locationConsentAt,
      user: {
        id: user.id,
        employeeCode: user.employeeCode,
        name: user.name,
        role: user.role,
      },
    };

    return { body, rawRefreshToken: refresh.raw, csrfToken };
  }

  async refresh(
    rawToken: string | undefined,
    meta: RequestMeta & {
      cookiePresent: boolean;
      csrfCookie?: string;
      csrfHeader?: string;
    },
  ): Promise<{ body: LoginResponseDto; rawRefreshToken: string; csrfToken?: string }> {
    if (meta.cookiePresent) {
      if (
        !meta.csrfCookie ||
        !meta.csrfHeader ||
        !constantTimeEquals(meta.csrfCookie, meta.csrfHeader)
      ) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Invalid CSRF token',
          details: {},
        });
      }
    }

    if (!rawToken) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Refresh token required',
        details: {},
      });
    }

    const parsed = this.parseCompositeToken(rawToken);
    if (!parsed) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid refresh token',
        details: {},
      });
    }

    const existing = await this.prisma.refreshToken.findFirst({
      where: { id: parsed.id, deletedAt: null },
      include: {
        user: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            role: true,
            status: true,
            deletedAt: true,
            mustChangePassword: true,
            locationConsentAt: true,
          },
        },
      },
    });

    if (!existing) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid refresh token',
        details: {},
      });
    }

    const expectedHash = this.hmac(parsed.secret);
    if (!constantTimeEquals(existing.tokenHash, expectedHash)) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid refresh token',
        details: {},
      });
    }

    if (existing.revokedAt !== null) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.audit.log({
        actorId: existing.userId,
        action: AUDIT_ACTIONS.AUTH_TOKEN_REUSE_DETECTED,
        entityType: 'auth',
        entityId: existing.userId,
        correlationId: meta.correlationId,
        after: { familyId: existing.familyId },
        ip: meta.ip,
        device: meta.device,
      });
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Session invalidated due to token reuse',
        details: {},
      });
    }

    if (existing.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Refresh token expired',
        details: {},
      });
    }

    if (
      existing.user.deletedAt !== null ||
      existing.user.status !== UserStatus.ACTIVE
    ) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Account is inactive or unavailable',
        details: {},
      });
    }

    const newId = randomUUID();
    const newSecret = generateRandomHex(32);
    const newHash = this.hmac(newSecret);
    const newExpiresAt = new Date(
      Date.now() + this.config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000,
    );

    const rotated = await this.prisma.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: { id: existing.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count === 0) {
        await tx.refreshToken.updateMany({
          where: { familyId: existing.familyId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await this.audit.log(
          {
            actorId: existing.userId,
            action: AUDIT_ACTIONS.AUTH_TOKEN_REUSE_DETECTED,
            entityType: 'auth',
            entityId: existing.userId,
            correlationId: meta.correlationId,
            after: { familyId: existing.familyId, concurrent: true },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
        return false;
      }

      await tx.refreshToken.create({
        data: {
          id: newId,
          userId: existing.userId,
          familyId: existing.familyId,
          tokenHash: newHash,
          deviceId: existing.deviceId,
          expiresAt: newExpiresAt,
        },
      });
      return true;
    });

    if (!rotated) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Session invalidated due to token reuse',
        details: {},
      });
    }

    const accessToken = await this.signAccessToken(existing.user);
    const csrfToken = meta.isWeb ? generateRandomHex(24) : undefined;
    const rawRefreshToken = `${newId}.${newSecret}`;

    const body: LoginResponseDto = {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      ...(meta.isWeb ? { csrfToken } : { refreshToken: rawRefreshToken }),
      mustChangePassword: existing.user.mustChangePassword,
      locationConsentRequired: !existing.user.locationConsentAt,
      user: {
        id: existing.user.id,
        employeeCode: existing.user.employeeCode,
        name: existing.user.name,
        role: existing.user.role,
      },
    };

    return { body, rawRefreshToken, csrfToken };
  }

  async logout(
    rawToken: string | undefined,
    actorId: string | null,
    meta: RequestMeta & {
      cookiePresent: boolean;
      csrfCookie?: string;
      csrfHeader?: string;
    },
  ): Promise<{ message: string }> {
    if (meta.cookiePresent) {
      if (
        !meta.csrfCookie ||
        !meta.csrfHeader ||
        !constantTimeEquals(meta.csrfCookie, meta.csrfHeader)
      ) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Invalid CSRF token',
          details: {},
        });
      }
    }

    let resolvedActorId = actorId;
    if (rawToken) {
      const parsed = this.parseCompositeToken(rawToken);
      if (parsed) {
        const row = await this.prisma.refreshToken.findFirst({
          where: { id: parsed.id, deletedAt: null },
        });
        if (row && constantTimeEquals(row.tokenHash, this.hmac(parsed.secret))) {
          await this.prisma.refreshToken.updateMany({
            where: { familyId: row.familyId, revokedAt: null },
            data: { revokedAt: new Date() },
          });
          resolvedActorId = resolvedActorId ?? row.userId;
        }
      }
    } else if (actorId) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: actorId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    if (resolvedActorId) {
      await this.audit.log({
        actorId: resolvedActorId,
        action: AUDIT_ACTIONS.AUTH_LOGOUT,
        entityType: 'auth',
        entityId: resolvedActorId,
        correlationId: meta.correlationId,
        ip: meta.ip,
        device: meta.device,
      });
    }

    return { message: 'Logged out successfully' };
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    meta: RequestMeta,
  ): Promise<{ message: string }> {
    if (!validatePasswordPolicy(dto.new_password)) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Password must be at least 8 characters and include a letter and a digit',
        details: { field: 'new_password' },
      });
    }
    if (dto.old_password === dto.new_password) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'New password must be different from current password',
        details: { field: 'new_password' },
      });
    }

    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null, status: UserStatus.ACTIVE },
      select: { id: true, passwordHash: true },
    });
    if (!user) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Account unavailable',
        details: {},
      });
    }

    const ok = await argon2.verify(user.passwordHash, dto.old_password);
    if (!ok) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Current password is incorrect',
        details: {},
      });
    }

    const newHash = await argon2.hash(dto.new_password, { type: argon2.argon2id });
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          passwordHash: newHash,
          mustChangePassword: false,
          failedAttempts: 0,
          lockedUntil: null,
        },
      });
      await tx.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: userId,
          action: AUDIT_ACTIONS.AUTH_PASSWORD_CHANGED,
          entityType: 'auth',
          entityId: userId,
          correlationId: meta.correlationId,
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return { message: 'Password updated successfully. Please sign in again.' };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
    meta: RequestMeta,
  ): Promise<{ message: string }> {
    const employeeCode = dto.employee_code.trim().toUpperCase();
    const user = await this.prisma.user.findFirst({
      where: { employeeCode, deletedAt: null, status: UserStatus.ACTIVE },
      select: { id: true, employeeCode: true, name: true, email: true, phone: true },
    });

    if (user && (user.email || user.phone)) {
      const otp = generateOtp6();
      const otpHash = this.hmac(`${user.id}:${otp}`);
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
      const channel = user.email ? 'EMAIL' : 'SMS';

      await this.prisma.$transaction(async (tx) => {
        await tx.passwordReset.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: new Date() },
        });
        await tx.passwordReset.create({
          data: {
            userId: user.id,
            otpHash,
            expiresAt,
            channel,
          },
        });
        await this.audit.log(
          {
            actorId: user.id,
            action: AUDIT_ACTIONS.AUTH_OTP_REQUESTED,
            entityType: 'auth',
            entityId: user.id,
            correlationId: meta.correlationId,
            after: { channel },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      });

      try {
        if (user.email) {
          await this.messageGateway.sendEmail({
            to: user.email,
            subject: 'Swadesh HRMS Password Reset OTP',
            text: `Hello ${user.name}, your password reset OTP is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`,
          });
        } else if (user.phone) {
          await this.messageGateway.sendSms({
            to: user.phone,
            body: `Swadesh HRMS OTP: ${otp}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
          });
        }
      } catch {
        // Keep response identical regardless of delivery failure to prevent enumeration.
      }
    }

    return { message: GENERIC_FORGOT_MESSAGE };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ resetToken: string }> {
    const employeeCode = dto.employee_code.trim().toUpperCase();
    const user = await this.prisma.user.findFirst({
      where: { employeeCode, deletedAt: null, status: UserStatus.ACTIVE },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid or expired OTP',
        details: {},
      });
    }

    const record = await this.prisma.passwordReset.findFirst({
      where: {
        userId: user.id,
        usedAt: null,
        verifiedAt: null,
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record || record.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid or expired OTP',
        details: {},
      });
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.',
        details: {},
      });
    }

    const expectedHash = this.hmac(`${user.id}:${dto.otp.trim()}`);
    if (!constantTimeEquals(record.otpHash, expectedHash)) {
      await this.prisma.passwordReset.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid or expired OTP',
        details: {},
      });
    }

    const secret = generateRandomHex(32);
    const resetTokenHash = this.hmac(secret);
    await this.prisma.passwordReset.update({
      where: { id: record.id },
      data: {
        verifiedAt: new Date(),
        resetTokenHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    return { resetToken: `${record.id}.${secret}` };
  }

  async resetPassword(
    dto: ResetPasswordDto,
    meta: RequestMeta,
  ): Promise<{ message: string }> {
    if (!validatePasswordPolicy(dto.new_password)) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Password must be at least 8 characters and include a letter and a digit',
        details: { field: 'new_password' },
      });
    }

    const parsed = this.parseCompositeToken(dto.reset_token);
    if (!parsed) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid or expired reset token',
        details: {},
      });
    }

    const record = await this.prisma.passwordReset.findFirst({
      where: {
        id: parsed.id,
        usedAt: null,
        verifiedAt: { not: null },
        deletedAt: null,
      },
    });

    if (
      !record ||
      !record.resetTokenHash ||
      record.expiresAt.getTime() <= Date.now() ||
      !constantTimeEquals(record.resetTokenHash, this.hmac(parsed.secret))
    ) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid or expired reset token',
        details: {},
      });
    }

    const newHash = await argon2.hash(dto.new_password, { type: argon2.argon2id });
    await this.prisma.$transaction(async (tx) => {
      const marked = await tx.passwordReset.updateMany({
        where: { id: record.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (marked.count === 0) {
        throw new UnauthorizedException({
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Reset token already used',
          details: {},
        });
      }
      await tx.user.update({
        where: { id: record.userId },
        data: {
          passwordHash: newHash,
          mustChangePassword: false,
          failedAttempts: 0,
          lockedUntil: null,
        },
      });
      await tx.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: record.userId,
          action: AUDIT_ACTIONS.AUTH_PASSWORD_RESET,
          entityType: 'auth',
          entityId: record.userId,
          correlationId: meta.correlationId,
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });

    return { message: 'Password reset successfully. Please sign in.' };
  }

  async acceptLocationConsent(
    userId: string,
    meta: RequestMeta,
  ): Promise<{ locationConsentAt: string }> {
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { locationConsentAt: now },
      });
      await this.audit.log(
        {
          actorId: userId,
          action: AUDIT_ACTIONS.AUTH_LOCATION_CONSENT_ACCEPTED,
          entityType: 'auth',
          entityId: userId,
          correlationId: meta.correlationId,
          after: { locationConsentAt: now.toISOString() },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
    });
    return { locationConsentAt: now.toISOString() };
  }
}
