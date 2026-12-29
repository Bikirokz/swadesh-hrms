import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EmployeeDocumentCategory, FilePurpose } from '@prisma/client';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { AuditService } from '../../audit/audit.service.js';
import { SettingsService } from '../../settings/settings.service.js';
import { S3StorageService } from '../../files/s3-storage.service.js';
import {
  VIRUS_SCANNER,
  type VirusScanner,
} from '../../files/virus-scanner.interface.js';
import {
  detectAllowedDocumentMime,
  sanitizeFilename,
  sha256Hex,
} from '../../common/crypto/crypto.util.js';
import type { UserAuditMeta } from '../users.service.js';

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(S3StorageService) private readonly storage: S3StorageService,
    @Inject(VIRUS_SCANNER) private readonly virusScanner: VirusScanner,
  ) {}

  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Employee not found',
        details: {},
      });
    }
  }

  private serialize(doc: {
    id: string;
    userId: string;
    category: EmployeeDocumentCategory;
    documentName: string;
    description: string | null;
    fileId: string;
    uploadedBy: string;
    createdAt: Date;
    updatedAt: Date;
    file: {
      originalFilename: string | null;
      mime: string;
      size: number;
      sha256: string;
    };
    uploader?: { id: string; employeeCode: string; name: string } | null;
  }) {
    return {
      id: doc.id,
      userId: doc.userId,
      category: doc.category,
      documentName: doc.documentName,
      description: doc.description,
      fileId: doc.fileId,
      originalFilename: doc.file.originalFilename,
      mime: doc.file.mime,
      size: doc.file.size,
      uploadedBy: doc.uploader ?? { id: doc.uploadedBy },
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  async list(userId: string, meta: UserAuditMeta) {
    await this.ensureUserExists(userId);
    const docs = await this.prisma.employeeDocument.findMany({
      where: { userId, deletedAt: null },
      include: {
        file: {
          select: {
            originalFilename: true,
            mime: true,
            size: true,
            sha256: true,
          },
        },
        uploader: { select: { id: true, employeeCode: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.DOCUMENT_LISTED,
      entityType: 'employee_document',
      entityId: userId,
      correlationId: meta.correlationId,
      after: { targetUserId: userId, count: docs.length },
      ip: meta.ip,
      device: meta.device,
    });

    return { items: docs.map((d) => this.serialize(d)) };
  }

  async upload(
    userId: string,
    file: Express.Multer.File | undefined,
    payload: { category?: string; document_name?: string; description?: string },
    meta: UserAuditMeta,
  ) {
    await this.ensureUserExists(userId);

    if (!file || !file.buffer) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Document file is required',
        details: {},
      });
    }

    const categoryRaw = (payload.category ?? '').trim().toUpperCase();
    if (
      !categoryRaw ||
      !Object.values(EmployeeDocumentCategory).includes(
        categoryRaw as EmployeeDocumentCategory,
      )
    ) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Valid document category is required',
        details: { field: 'category' },
      });
    }

    const documentName = (payload.document_name ?? '').trim();
    if (!documentName || documentName.length > 150) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'document_name is required (max 150 characters)',
        details: { field: 'document_name' },
      });
    }

    // Strict size check BEFORE any S3 upload.
    const maxMb = await this.settings.getNumber(
      SETTING_KEYS.EMPLOYEE_DOCUMENT_MAX_MB,
      5,
    );
    if (file.size > maxMb * 1024 * 1024 || file.buffer.length > maxMb * 1024 * 1024) {
      throw new PayloadTooLargeException({
        code: ERROR_CODES.DOCUMENT_TOO_LARGE,
        message: `Document exceeds maximum size of ${maxMb} MB`,
        details: { maxMb },
      });
    }

    // Strict magic-byte check (never trusts extension or client MIME header).
    const detectedMime = detectAllowedDocumentMime(file.buffer);
    const allowedMimes = await this.settings.getStringArray(
      SETTING_KEYS.EMPLOYEE_DOCUMENT_ALLOWED_MIME,
      ['application/pdf', 'image/jpeg', 'image/png'],
    );
    if (!detectedMime || !allowedMimes.includes(detectedMime)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.DOCUMENT_TYPE_NOT_ALLOWED,
        message: 'Only PDF, JPEG, and PNG documents are allowed',
        details: {},
      });
    }

    const scan = await this.virusScanner.scan(file.buffer, file.originalname);
    if (!scan.clean) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.DOCUMENT_TYPE_NOT_ALLOWED,
        message: scan.reason ?? 'Document failed security scan',
        details: {},
      });
    }

    const originalFilename = sanitizeFilename(file.originalname || 'document');
    const sha256 = sha256Hex(file.buffer);
    const storageKey = `employee-documents/${userId}/${randomUUID()}`;

    await this.storage.putPrivateObject({
      key: storageKey,
      body: file.buffer,
      contentType: detectedMime,
    });

    const doc = await this.prisma.$transaction(async (tx) => {
      const fileObj = await tx.fileObject.create({
        data: {
          ownerId: userId,
          storageKey,
          originalFilename,
          mime: detectedMime,
          size: file.buffer.length,
          sha256,
          purpose: FilePurpose.EMPLOYEE_DOCUMENT,
        },
      });
      const created = await tx.employeeDocument.create({
        data: {
          userId,
          category: categoryRaw as EmployeeDocumentCategory,
          documentName,
          description: payload.description?.trim() || null,
          fileId: fileObj.id,
          uploadedBy: meta.actorId,
        },
        include: {
          file: {
            select: {
              originalFilename: true,
              mime: true,
              size: true,
              sha256: true,
            },
          },
          uploader: { select: { id: true, employeeCode: true, name: true } },
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DOCUMENT_UPLOADED,
          entityType: 'employee_document',
          entityId: created.id,
          correlationId: meta.correlationId,
          after: {
            targetUserId: userId,
            category: created.category,
            documentName: created.documentName,
            originalFilename,
            mime: detectedMime,
            size: file.buffer.length,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return created;
    });

    return this.serialize(doc);
  }

  async updateMetadata(
    userId: string,
    docId: string,
    payload: {
      category?: EmployeeDocumentCategory;
      document_name?: string;
      description?: string | null;
    },
    meta: UserAuditMeta,
  ) {
    const existing = await this.prisma.employeeDocument.findFirst({
      where: { id: docId, userId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Document not found',
        details: {},
      });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.employeeDocument.update({
        where: { id: docId },
        data: {
          ...(payload.category !== undefined ? { category: payload.category } : {}),
          ...(payload.document_name !== undefined
            ? { documentName: payload.document_name.trim() }
            : {}),
          ...(payload.description !== undefined
            ? { description: payload.description?.trim() || null }
            : {}),
        },
        include: {
          file: {
            select: {
              originalFilename: true,
              mime: true,
              size: true,
              sha256: true,
            },
          },
          uploader: { select: { id: true, employeeCode: true, name: true } },
        },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DOCUMENT_UPDATED,
          entityType: 'employee_document',
          entityId: docId,
          correlationId: meta.correlationId,
          before: {
            category: existing.category,
            documentName: existing.documentName,
            description: existing.description,
          },
          after: {
            category: saved.category,
            documentName: saved.documentName,
            description: saved.description,
          },
          ip: meta.ip,
          device: meta.device,
        },
        tx,
      );
      return saved;
    });

    return this.serialize(updated);
  }

  async softDelete(userId: string, docId: string, meta: UserAuditMeta) {
    const existing = await this.prisma.employeeDocument.findFirst({
      where: { id: docId, userId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Document not found',
        details: {},
      });
    }

    // Soft delete only; S3 object retained per OQ-11 default.
    await this.prisma.$transaction(async (tx) => {
      await tx.employeeDocument.update({
        where: { id: docId },
        data: { deletedAt: new Date() },
      });
      await tx.fileObject.update({
        where: { id: existing.fileId },
        data: { deletedAt: new Date() },
      });
      await this.audit.log(
        {
          actorId: meta.actorId,
          action: AUDIT_ACTIONS.DOCUMENT_DELETED,
          entityType: 'employee_document',
          entityId: docId,
          correlationId: meta.correlationId,
          before: {
            targetUserId: userId,
            category: existing.category,
            documentName: existing.documentName,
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

  async download(
    userId: string,
    docId: string,
    disposition: 'inline' | 'attachment',
    meta: UserAuditMeta,
  ) {
    const doc = await this.prisma.employeeDocument.findFirst({
      where: { id: docId, userId, deletedAt: null },
      include: { file: true },
    });
    if (!doc) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Document not found',
        details: {},
      });
    }

    // Audit strictly BEFORE issuing signed URL, and never log the signed URL.
    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.DOCUMENT_ACCESSED,
      entityType: 'employee_document',
      entityId: docId,
      correlationId: meta.correlationId,
      after: {
        targetUserId: userId,
        category: doc.category,
        documentName: doc.documentName,
        disposition,
      },
      ip: meta.ip,
      device: meta.device,
    });

    const ttlSetting = await this.settings.getNumber(
      SETTING_KEYS.SIGNED_URL_TTL_SECONDS,
      300,
    );
    const signed = await this.storage.getSignedDownloadUrl({
      key: doc.file.storageKey,
      expiresInSeconds: Math.min(300, ttlSetting),
      disposition,
      filename: doc.file.originalFilename ?? doc.documentName,
    });

    return {
      url: signed.url,
      expiresIn: signed.expiresIn,
      disposition,
      mime: doc.file.mime,
      originalFilename: doc.file.originalFilename,
    };
  }
}
