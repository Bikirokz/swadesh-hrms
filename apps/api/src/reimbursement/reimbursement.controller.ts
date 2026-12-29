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
  AddReimbursementItemDto,
  CreateReimbursementDto,
  ListReimbursementsQueryDto,
  MarkPaidBulkDto,
  MarkPaidDto,
  UpdateApprovedAmountDto,
} from './dto/reimbursement.dto.js';
import { ReimbursementService } from './reimbursement.service.js';

@ApiTags('reimbursements')
@ApiBearerAuth()
@Controller('reimbursements')
export class ReimbursementController {
  constructor(
    @Inject(ReimbursementService)
    private readonly service: ReimbursementService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create DRAFT reimbursement claim (RB-YYYYMM-####)' })
  @ApiBody({ type: CreateReimbursementDto })
  async createDraft(
    @Body() dto: CreateReimbursementDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.createDraft(user, dto, this.meta(user, req));
  }

  @Post('mark-paid-bulk')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR, Role.ADMIN)
  @ApiOperation({ summary: 'Bulk mark APPROVED claims PAID (HR/Admin, atomic)' })
  @ApiBody({ type: MarkPaidBulkDto })
  async markPaidBulk(
    @Body() dto: MarkPaidBulkDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.markPaidBulk(user, dto, this.meta(user, req));
  }

  @Get()
  @ApiOperation({ summary: 'List claims (mine, team for Manager, all for HR/Admin)' })
  async list(
    @Query() query: ListReimbursementsQueryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.list(user, query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get claim detail with items and duplicate-bill flags' })
  async getDetail(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.getDetail(id, user);
  }

  @Post(':id/items')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Add line item with bill file to DRAFT claim' })
  @ApiBody({ type: AddReimbursementItemDto })
  async addItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddReimbursementItemDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.addItem(user, id, dto, this.meta(user, req));
  }

  @Delete(':id/items/:itemId')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'itemId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Remove line item from DRAFT claim' })
  async removeItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.removeItem(user, id, itemId, this.meta(user, req));
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Submit DRAFT claim for Manager -> Admin approval' })
  async submit(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.submit(user, id, this.meta(user, req));
  }

  @Patch(':id/items/:itemId/approve-amount')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'itemId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Adjust item approved amount (mandatory remark on reduction)' })
  @ApiBody({ type: UpdateApprovedAmountDto })
  async updateApprovedAmount(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateApprovedAmountDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.updateItemApprovedAmount(
      user,
      id,
      itemId,
      dto,
      this.meta(user, req),
    );
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Cancel own DRAFT or pending claim' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.cancel(user, id, this.meta(user, req));
  }

  @Get(':id/items/:itemId/bill-url')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'itemId', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get short-lived signed URL for claim item bill' })
  async getBillUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Query('disposition') disposition: string | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.getBillUrl(
      id,
      itemId,
      disposition,
      user,
      this.meta(user, req),
    );
  }

  @Post(':id/mark-paid')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR, Role.ADMIN)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Mark single APPROVED claim PAID (HR/Admin, not in payroll)' })
  @ApiBody({ type: MarkPaidDto })
  async markPaid(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MarkPaidDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.markPaid(user, id, dto, this.meta(user, req));
  }
}
