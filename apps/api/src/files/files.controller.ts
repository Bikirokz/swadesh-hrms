import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  PayloadTooLargeException,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FilePurpose, Role } from '@prisma/client';
import type { Request } from 'express';
import { AUDIT_ACTIONS, ERROR_CODES, SETTING_KEYS } from '@hrms/shared';
import { CurrentUser } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  detectAllowedDocumentMime,
  getCorrelationId,
  getRequestIp,
  sanitizeFilename,
  sha256Hex,
} from '../common/crypto/crypto.util.js';
import { S3StorageService } from './s3-storage.service.js';
import { VIRUS_SCANNER, type VirusScanner } from './virus-scanner.interface.js';

@ApiTags('files')
@ApiBearerAuth()
@Controller('files')
export class FilesController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(S3StorageService) private readonly storage: S3StorageService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(VIRUS_SCANNER) private readonly virusScanner: VirusScanner,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload general file (EMPLOYEE_DOCUMENT must use /users/:id/documents)',
  })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: Request,
    @CurrentUser() user: AuthUser,
  ) {
    const purposeRaw = String(
      (req.body as Record<string, unknown> | undefined)?.purpose ?? '',
    ).toUpperCase();
    if (!purposeRaw || !Object.values(FilePurpose).includes(purposeRaw as FilePurpose)) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Valid file purpose is required',
        details: {},
      });
    }
    if (purposeRaw === FilePurpose.EMPLOYEE_DOCUMENT) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Employee documents must be uploaded via /users/:id/documents',
        details: {},
      });
    }
    if (!file || !file.buffer) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'File is required',
        details: {},
      });
    }

    const maxMb = await this.settings.getNumber(
      SETTING_KEYS.EMPLOYEE_DOCUMENT_MAX_MB,
      5,
    );
    if (file.size > maxMb * 1024 * 1024) {
      throw new PayloadTooLargeException({
        code: ERROR_CODES.DOCUMENT_TOO_LARGE,
        message: `File exceeds maximum size of ${maxMb} MB`,
        details: {},
      });
    }

    const mime = detectAllowedDocumentMime(file.buffer);
    if (!mime) {
      throw new BadRequestException({
        code: ERROR_CODES.DOCUMENT_TYPE_NOT_ALLOWED,
        message: 'Only PDF, JPEG, and PNG files are allowed',
        details: {},
      });
    }

    const scan = await this.virusScanner.scan(file.buffer, file.originalname);
    if (!scan.clean) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: scan.reason ?? 'File failed security scan',
        details: {},
      });
    }

    const originalFilename = sanitizeFilename(file.originalname || 'file');
    const sha256 = sha256Hex(file.buffer);
    const storageKey = `${purposeRaw.toLowerCase()}/${user.id}/${randomUUID()}`;

    await this.storage.putPrivateObject({
      key: storageKey,
      body: file.buffer,
      contentType: mime,
    });

    const saved = await this.prisma.fileObject.create({
      data: {
        ownerId: user.id,
        storageKey,
        originalFilename,
        mime,
        size: file.size,
        sha256,
        purpose: purposeRaw as FilePurpose,
      },
    });

    return {
      id: saved.id,
      purpose: saved.purpose,
      mime: saved.mime,
      size: saved.size,
      originalFilename: saved.originalFilename,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  @Get(':id/url')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({
    summary:
      'Get short-lived signed URL for non-document files (always 403 for EMPLOYEE_DOCUMENT)',
  })
  async getFileUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('disposition') disposition: string | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    const file = await this.prisma.fileObject.findFirst({
      where: { id, deletedAt: null },
    });
    if (!file) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'File not found',
        details: {},
      });
    }

    if (file.purpose === FilePurpose.EMPLOYEE_DOCUMENT) {
      await this.audit.log({
        actorId: user.id,
        action: AUDIT_ACTIONS.DOCUMENT_ACCESS_DENIED,
        entityType: 'file',
        entityId: file.id,
        correlationId: getCorrelationId(req),
        after: { reason: 'generic_files_endpoint_blocked' },
        ip: getRequestIp(req),
        device: req.headers['user-agent'] ?? null,
      });
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Employee documents cannot be accessed through /files/:id/url',
        details: {},
      });
    }

    if (
      file.purpose === FilePurpose.PAYSLIP ||
      file.purpose === FilePurpose.PAYOUT_EXPORT
    ) {
      await this.audit.log({
        actorId: user.id,
        action: AUDIT_ACTIONS.PAYSLIP_ACCESS_DENIED,
        entityType: 'file',
        entityId: file.id,
        correlationId: getCorrelationId(req),
        after: { purpose: file.purpose, reason: 'generic_files_endpoint_blocked' },
        ip: getRequestIp(req),
        device: req.headers['user-agent'] ?? null,
      });
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Payslips and payout exports cannot be accessed through /files/:id/url',
        details: {},
      });
    }

    const isPrivileged = user.role === Role.ADMIN || user.role === Role.HR;
    if (file.ownerId !== user.id && !isPrivileged) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You do not have permission to access this file',
        details: {},
      });
    }

    const ttlSetting = await this.settings.getNumber(
      SETTING_KEYS.SIGNED_URL_TTL_SECONDS,
      300,
    );
    const disp = disposition === 'inline' ? 'inline' : 'attachment';
    return this.storage.getSignedDownloadUrl({
      key: file.storageKey,
      expiresInSeconds: Math.min(300, ttlSetting),
      disposition: disp,
      filename: file.originalFilename ?? 'file',
    });
  }
}
