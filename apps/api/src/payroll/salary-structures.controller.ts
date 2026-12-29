import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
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
  CreateSalaryStructureDto,
  ListSalaryStructuresQueryDto,
} from './dto/payroll.dto.js';
import { PayrollService } from './payroll.service.js';

@ApiTags('salary-structures')
@ApiBearerAuth()
@Roles(Role.HR)
@Controller('salary-structures')
export class SalaryStructuresController {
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

  @Get()
  @ApiOperation({ summary: 'List versioned salary structures (HR only)' })
  list(@Query() query: ListSalaryStructuresQueryDto) {
    return this.service.listSalaryStructures(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Get salary structure by ID (HR only)' })
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getSalaryStructure(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new effective-dated salary structure version (HR only)' })
  @ApiBody({ type: CreateSalaryStructureDto })
  create(
    @Body() dto: CreateSalaryStructureDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ) {
    return this.service.createSalaryStructure(dto, this.meta(user, req));
  }
}
