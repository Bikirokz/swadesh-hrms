import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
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
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request, Response } from 'express';
import { ERROR_CODES } from '@hrms/shared';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  AdminResetPasswordDto,
  CreateUserDto,
  DeactivateUserDto,
  ListUsersQueryDto,
  UpdateBankDetailsDto,
  UpdateUserDto,
  UpdateUserLocationsDto,
} from './dto/users.dto.js';
import { UsersService } from './users.service.js';
import { UsersImportService } from './users-import.service.js';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(UsersImportService)
    private readonly importService: UsersImportService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get('import/template')
  @Roles(Role.ADMIN)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="employee-import-template.csv"')
  @ApiOperation({ summary: 'Download employee CSV import template (Admin only)' })
  getImportTemplate(): string {
    return this.importService.getTemplateCsv();
  }

  @Post('import')
  @Roles(Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 + 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Bulk import employees from CSV (Admin only)' })
  async importUsers(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Query('dry_run') dryRun: string | undefined,
    @Query('format') format: string | undefined,
    @Query('send_credentials') sendCredentials: string | undefined,
    @Query('return_credentials') returnCredentials: string | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'CSV file is required (field name: file)',
        details: {},
      });
    }
    const fmt = format === 'csv' ? 'csv' : 'json';
    const result = await this.importService.importUsers(
      file.buffer,
      {
        dryRun: dryRun === 'true',
        format: fmt,
        sendCredentials: sendCredentials === 'true',
        returnCredentials: returnCredentials === 'true',
      },
      this.meta(user, req),
    );
    if (result.dryRun && fmt === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="import-errors.csv"',
      );
      return result.errorCsv ?? '';
    }
    return result;
  }

  @Get('direct-reports')
  @Roles(Role.MANAGER, Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'List direct reports with basic fields only' })
  async listDirectReports(@CurrentUser() user: AuthUser) {
    return this.usersService.listDirectReports(user.id);
  }

  @Get()
  @Roles(Role.ADMIN, Role.HR)
  @ApiOperation({ summary: 'List employees with filters (Admin/HR only)' })
  async list(@Query() query: ListUsersQueryDto) {
    return this.usersService.listUsers(query);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new employee (Admin only)' })
  @ApiBody({ type: CreateUserDto })
  async create(
    @Body() dto: CreateUserDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.createUser(dto, this.meta(user, req));
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({
    summary:
      'Get employee profile (Admin/HR full; Manager direct report basic only)',
  })
  async getById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.getUserById(id, user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({
    summary: 'Update employee profile fields (Admin only; rejects status)',
  })
  @ApiBody({ type: UpdateUserDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.updateUser(id, dto, this.meta(user, req));
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Deactivate employee and revoke sessions (Admin only)' })
  @ApiBody({ type: DeactivateUserDto })
  async deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeactivateUserDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.deactivateUser(id, dto, this.meta(user, req));
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Reactivate employee (Admin only)' })
  async activate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.activateUser(id, this.meta(user, req));
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Soft-delete employee (Admin only)' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.deleteUser(id, this.meta(user, req));
  }

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Admin reset of employee password (returns temp once)' })
  @ApiBody({ type: AdminResetPasswordDto })
  async resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminResetPasswordDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.resetUserPassword(
      id,
      Boolean(dto?.send_credentials),
      this.meta(user, req),
    );
  }

  @Patch(':id/bank-details')
  @Roles(Role.ADMIN, Role.HR)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update encrypted employee bank details (HR/Admin only)' })
  @ApiBody({ type: UpdateBankDetailsDto })
  async updateBankDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBankDetailsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.updateBankDetails(id, dto, this.meta(user, req));
  }

  @Get(':id/locations')
  @Roles(Role.ADMIN, Role.HR)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get employee primary and extra punch locations (HR/Admin)' })
  async getUserLocations(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.getUserLocations(id);
  }

  @Put(':id/locations')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Replace extra allowed punch locations (Admin only)' })
  @ApiBody({ type: UpdateUserLocationsDto })
  async updateUserLocations(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserLocationsDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.usersService.updateUserLocations(
      id,
      dto.location_ids,
      this.meta(user, req),
    );
  }
}
