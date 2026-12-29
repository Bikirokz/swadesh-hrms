import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { EmployeeDocumentCategory, Role } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { AUDIT_ACTIONS, ERROR_CODES } from '@hrms/shared';
import { CurrentUser } from '../../common/auth/decorators.js';
import type { AuthUser } from '../../common/auth/auth-user.interface.js';
import { AuditService } from '../../audit/audit.service.js';
import { getCorrelationId, getRequestIp } from '../../common/crypto/crypto.util.js';
import { DocumentsService } from './documents.service.js';

export class UpdateDocumentMetadataDto {
  @ApiPropertyOptional({ type: String, enum: EmployeeDocumentCategory })
  @IsOptional()
  @IsEnum(EmployeeDocumentCategory)
  category?: EmployeeDocumentCategory;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  document_name?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;
}

@ApiTags('employee-documents')
@ApiBearerAuth()
@Controller('users/:id/documents')
export class DocumentsController {
  constructor(
    @Inject(DocumentsService) private readonly documentsService: DocumentsService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  private async assertHrOrAdmin(
    user: AuthUser,
    targetUserId: string,
    req: Request,
    action: string,
    docId?: string,
  ): Promise<void> {
    if (user.role === Role.HR || user.role === Role.ADMIN) return;
    await this.audit.log({
      actorId: user.id,
      action: AUDIT_ACTIONS.DOCUMENT_ACCESS_DENIED,
      entityType: 'employee_document',
      entityId: docId ?? targetUserId,
      correlationId: getCorrelationId(req),
      after: { targetUserId, attemptedAction: action, role: user.role },
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    });
    throw new ForbiddenException({
      code: ERROR_CODES.FORBIDDEN,
      message: 'Only HR and Admin may access employee documents',
      details: {},
    });
  }

  @Get()
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'List employee documents (HR/Admin only)' })
  async list(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    await this.assertHrOrAdmin(user, id, req, 'list');
    return this.documentsService.list(id, this.meta(user, req));
  }

  @Post()
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 15 * 1024 * 1024 }, // allow service to return 413 DOCUMENT_TOO_LARGE
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload employee document (HR/Admin only)' })
  async upload(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    await this.assertHrOrAdmin(user, id, req, 'upload');
    const body = (req.body ?? {}) as Record<string, string | undefined>;
    return this.documentsService.upload(
      id,
      file,
      {
        category: body.category,
        document_name: body.document_name,
        description: body.description,
      },
      this.meta(user, req),
    );
  }

  @Patch(':docId')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'docId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update employee document metadata (HR/Admin only)' })
  @ApiBody({ type: UpdateDocumentMetadataDto })
  async updateMetadata(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('docId', ParseUUIDPipe) docId: string,
    @Body() dto: UpdateDocumentMetadataDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    await this.assertHrOrAdmin(user, id, req, 'update', docId);
    return this.documentsService.updateMetadata(
      id,
      docId,
      dto,
      this.meta(user, req),
    );
  }

  @Delete(':docId')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'docId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete employee document (HR/Admin only)' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('docId', ParseUUIDPipe) docId: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    await this.assertHrOrAdmin(user, id, req, 'delete', docId);
    return this.documentsService.softDelete(id, docId, this.meta(user, req));
  }

  @Get(':docId/download')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'docId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get short-lived signed download URL (HR/Admin only)' })
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('docId', ParseUUIDPipe) docId: string,
    @Query('disposition') disposition: string | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    await this.assertHrOrAdmin(user, id, req, 'download', docId);
    const disp = disposition === 'inline' ? 'inline' : 'attachment';
    return this.documentsService.download(
      id,
      docId,
      disp,
      this.meta(user, req),
    );
  }
}
