import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service.js';

const SENSITIVE_AUDIT_KEYS = new Set([
  'password',
  'old_password',
  'new_password',
  'passwordhash',
  'password_hash',
  'temporarypassword',
  'temporary_password',
  'otp',
  'otphash',
  'otp_hash',
  'token',
  'resettoken',
  'reset_token',
  'resettokenhash',
  'reset_token_hash',
  'accesstoken',
  'access_token',
  'refreshtoken',
  'refresh_token',
  'tokenhash',
  'token_hash',
  'authorization',
  'cookie',
  'bankaccountno',
  'bank_account_no',
  'bankaccountnoenc',
  'bank_account_no_enc',
  'signedurl',
  'signed_url',
  'url',
  'buffer',
  'content',
  'filebytes',
]);

function sanitizeAuditValue(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (input instanceof Date) return input.toISOString();
  if (typeof input === 'bigint') return input.toString();
  if (Buffer.isBuffer(input)) return '[REDACTED_BINARY]';
  if (Array.isArray(input)) return input.map((item) => sanitizeAuditValue(item));
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_AUDIT_KEYS.has(k.toLowerCase())) {
        continue;
      }
      out[k] = sanitizeAuditValue(v);
    }
    return out;
  }
  return input;
}

export interface AuditLogInput {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  correlationId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ip?: string | null;
  device?: string | null;
}

export interface AuditLogQuery {
  actor_id?: string;
  action?: string;
  entity_type?: string;
  entity_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}

@Injectable()
export class AuditService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async log(
    input: AuditLogInput,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const client = tx ?? this.prisma;
    const before =
      input.before !== undefined && input.before !== null
        ? (sanitizeAuditValue(input.before) as Prisma.InputJsonValue)
        : Prisma.JsonNull;
    const after =
      input.after !== undefined && input.after !== null
        ? (sanitizeAuditValue(input.after) as Prisma.InputJsonValue)
        : Prisma.JsonNull;

    await client.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        correlationId: input.correlationId ?? null,
        before,
        after,
        ip: input.ip ?? null,
        device: input.device ? input.device.slice(0, 250) : null,
      },
    });
  }

  async list(query: AuditLogQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.page_size) || 25));
    const where: Prisma.AuditLogWhereInput = {};

    if (query.actor_id) where.actorId = query.actor_id;
    if (query.action) where.action = query.action;
    if (query.entity_type) where.entityType = query.entity_type;
    if (query.entity_id) where.entityId = query.entity_id;
    if (query.from || query.to) {
      where.createdAt = {};
      if (query.from) where.createdAt.gte = new Date(query.from);
      if (query.to) where.createdAt.lte = new Date(query.to);
    }

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          actor: {
            select: {
              id: true,
              employeeCode: true,
              name: true,
              role: true,
            },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      items: items.map((row) => ({
        id: row.id,
        actorId: row.actorId,
        actor: row.actor,
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId,
        correlationId: row.correlationId,
        before: row.before,
        after: row.after,
        ip: row.ip,
        device: row.device,
        createdAt: row.createdAt.toISOString(),
      })),
      total,
      page,
      pageSize,
    };
  }
}
