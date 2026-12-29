import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  AUDIT_ACTIONS,
  DEFAULT_TIME_ZONE,
  ERROR_CODES,
  SETTING_KEYS,
} from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';

export interface SettingAuditMeta {
  actorId: string;
  correlationId?: string | null;
  ip?: string | null;
  device?: string | null;
}

const VALID_SETTING_KEYS = new Set<string>(Object.values(SETTING_KEYS));

@Injectable()
export class SettingsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async getValue<T>(key: string, fallback: T): Promise<T> {
    const row = await this.prisma.setting.findFirst({
      where: { key, deletedAt: null },
      select: { value: true },
    });
    if (!row || row.value === null || row.value === undefined) return fallback;
    return row.value as T;
  }

  async getNumber(key: string, fallback: number): Promise<number> {
    const val = await this.getValue<unknown>(key, fallback);
    const num = Number(val);
    return Number.isFinite(num) ? num : fallback;
  }

  async getString(key: string, fallback: string): Promise<string> {
    const val = await this.getValue<unknown>(key, fallback);
    return typeof val === 'string' && val.trim() ? val : fallback;
  }

  async getStringArray(key: string, fallback: string[]): Promise<string[]> {
    const val = await this.getValue<unknown>(key, fallback);
    return Array.isArray(val) && val.every((x) => typeof x === 'string')
      ? (val as string[])
      : fallback;
  }

  async getCompanyTimeZone(): Promise<string> {
    return this.getString(SETTING_KEYS.COMPANY_TIME_ZONE, DEFAULT_TIME_ZONE);
  }

  async listAll() {
    const rows = await this.prisma.setting.findMany({
      where: { deletedAt: null },
      orderBy: { key: 'asc' },
    });
    return {
      items: rows.map((r) => ({
        key: r.key,
        value: r.value,
        updatedAt: r.updatedAt.toISOString(),
      })),
    };
  }

  async updateMany(updates: Record<string, unknown>, meta: SettingAuditMeta) {
    const entries = Object.entries(updates);
    if (entries.length === 0) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'No settings provided to update',
        details: {},
      });
    }

    for (const [key, value] of entries) {
      if (!VALID_SETTING_KEYS.has(key)) {
        throw new BadRequestException({
          code: ERROR_CODES.VALIDATION_ERROR,
          message: `Unknown setting key: ${key}`,
          details: { key },
        });
      }
      if (key === SETTING_KEYS.SIGNED_URL_TTL_SECONDS) {
        const ttl = Number(value);
        if (!Number.isFinite(ttl) || ttl <= 0 || ttl > 300) {
          throw new BadRequestException({
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'signed_url_ttl_seconds must be between 1 and 300',
            details: { key },
          });
        }
      }
      if (key === SETTING_KEYS.USER_IMPORT_MAX_ROWS) {
        const rows = Number(value);
        if (!Number.isFinite(rows) || rows <= 0 || rows > 5000) {
          throw new BadRequestException({
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'user_import_max_rows must be between 1 and 5000',
            details: { key },
          });
        }
      }
      if (key === SETTING_KEYS.EMPLOYEE_DOCUMENT_MAX_MB) {
        const mb = Number(value);
        if (!Number.isFinite(mb) || mb <= 0 || mb > 50) {
          throw new BadRequestException({
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'employee_document_max_mb must be between 1 and 50',
            details: { key },
          });
        }
      }
    }

    await this.prisma.$transaction(async (tx) => {
      for (const [key, value] of entries) {
        const existing = await tx.setting.findUnique({ where: { key } });
        const jsonVal = value as Prisma.InputJsonValue;
        const saved = await tx.setting.upsert({
          where: { key },
          create: { key, value: jsonVal },
          update: { value: jsonVal, deletedAt: null },
        });
        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.SETTING_UPDATED,
            entityType: 'setting',
            entityId: saved.id,
            correlationId: meta.correlationId,
            before: existing ? { key, value: existing.value } : null,
            after: { key, value: saved.value },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      }
    });

    return this.listAll();
  }
}
