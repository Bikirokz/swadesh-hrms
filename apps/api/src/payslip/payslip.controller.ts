import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser, Roles } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { PayslipService } from './payslip.service.js';

@ApiTags('payslips')
@ApiBearerAuth()
@Controller()
export class PayslipController {
  constructor(
    @Inject(PayslipService) private readonly service: PayslipService,
  ) {}

  private meta(user: AuthUser, req: Request) {
    return {
      actorId: user.id,
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
    };
  }

  @Post('payroll/runs/:id/publish-payslips')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.HR)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Generate and publish payslip PDFs for locked payroll run (HR only)' })
  publishPayslips(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.requestPublishPayslips(id, this.meta(user, req));
  }

  @Get('payslips')
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiOperation({ summary: 'List own published payslips' })
  listOwn(
    @Query('year') year: string | undefined,
    @CurrentUser() user: AuthUser,
  ) {
    const parsedYear = year ? Number(year) : undefined;
    return this.service.listOwnPayslips(
      user,
      parsedYear && Number.isInteger(parsedYear) ? parsedYear : undefined,
    );
  }

  @Get('payslips/:id/download')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiQuery({ name: 'disposition', required: false, enum: ['inline', 'attachment'] })
  @ApiOperation({ summary: 'Get short-lived signed URL for own payslip PDF (or HR)' })
  download(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('disposition') disposition: string | undefined,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.getDownloadUrl(user, id, disposition, this.meta(user, req));
  }
}
