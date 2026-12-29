import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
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
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import {
  CreatePayrollAdjustmentDto,
  CreatePayrollRunDto,
  DeletePayrollAdjustmentDto,
  GeneratePayoutSheetDto,
  ListPayrollAdjustmentsQueryDto,
  ListPayrollRunsQueryDto,
  LockPayrollRunDto,
  MarkPayrollPaidDto,
  UpdatePayrollAdjustmentDto,
  UpdatePayrollItemDto,
} from './dto/payroll.dto.js';
import { PayrollService } from './payroll.service.js';

@ApiTags('payroll')
@ApiBearerAuth()
@Roles(Role.HR)
@Controller('payroll')
export class PayrollController {
  constructor(
    @Inject(PayrollService) private readonly service: PayrollService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Get('runs')
  @ApiOperation({ summary: 'List payroll runs (HR only)' })
  listRuns(@Query() query: ListPayrollRunsQueryDto) {
    return this.service.listRuns(query);
  }

  @Post('runs')
  @ApiOperation({ summary: 'Create DRAFT payroll run for month/year (HR only)' })
  @ApiBody({ type: CreatePayrollRunDto })
  createRun(
    @Body() dto: CreatePayrollRunDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.createRun(dto, this.meta(user, req));
  }

  @Get('runs/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get payroll run and items (HR only)' })
  getRun(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getRun(id);
  }

  @Post('runs/:id/recalculate')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Recalculate DRAFT payroll run (HR only)' })
  recalculateRun(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.recalculateRun(id, this.meta(user, req));
  }

  @Get('runs/:id/checks')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Run pre-lock validation checks (HR only)' })
  getRunChecks(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getRunChecks(id);
  }

  @Patch('items/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update DRAFT payroll item deductions (HR only)' })
  @ApiBody({ type: UpdatePayrollItemDto })
  updateItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePayrollItemDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.updateDraftItem(id, dto, this.meta(user, req));
  }

  @Get('adjustments')
  @ApiOperation({ summary: 'List payroll adjustments and unresolved markers (HR only)' })
  listAdjustments(@Query() query: ListPayrollAdjustmentsQueryDto) {
    return this.service.listAdjustments(query);
  }

  @Post('adjustments')
  @ApiOperation({ summary: 'Create EARNING, DEDUCTION, or PAID_DAYS adjustment (HR only, OQ-12 Option A)' })
  @ApiBody({ type: CreatePayrollAdjustmentDto })
  createAdjustment(
    @Body() dto: CreatePayrollAdjustmentDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.createAdjustment(dto, this.meta(user, req));
  }

  @Patch('adjustments/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Update unapplied adjustment or resolve 0-delta marker (HR only)' })
  @ApiBody({ type: UpdatePayrollAdjustmentDto })
  updateAdjustment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePayrollAdjustmentDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.updateAdjustment(id, dto, this.meta(user, req));
  }

  @Delete('adjustments/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Dismiss/soft-delete unapplied adjustment with reason (HR only)' })
  @ApiBody({ type: DeletePayrollAdjustmentDto })
  deleteAdjustment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeletePayrollAdjustmentDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.deleteAdjustment(id, dto, this.meta(user, req));
  }

  @Post('runs/:id/lock')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Atomically lock payroll run with snapshots and adjustments (HR only)' })
  @ApiBody({ type: LockPayrollRunDto })
  lockRun(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: LockPayrollRunDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.lockRun(id, dto, this.meta(user, req));
  }

  @Post('runs/:id/payout-sheet')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Generate validated bank payout CSV export (HR only)' })
  @ApiBody({ type: GeneratePayoutSheetDto })
  generatePayoutSheet(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GeneratePayoutSheetDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.generatePayoutSheet(id, dto, this.meta(user, req));
  }

  @Get('runs/:id/payout-exports')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'List payout exports for run (HR only)' })
  listPayoutExports(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.listPayoutExports(id);
  }

  @Get('runs/:id/payout-exports/:exportId/download')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'exportId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get signed download URL for payout export (HR only)' })
  downloadPayoutExport(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('exportId', ParseUUIDPipe) exportId: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.getPayoutExportDownloadUrl(id, exportId, this.meta(user, req));
  }

  @Post('runs/:id/mark-paid')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Mark eligible positive-net payroll items PAID and cascade reimbursements (HR only)' })
  @ApiBody({ type: MarkPayrollPaidDto })
  markPaid(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MarkPayrollPaidDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.markPaid(id, dto, this.meta(user, req));
  }
}
