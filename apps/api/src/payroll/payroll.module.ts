import { Module } from '@nestjs/common';
import { PayrollController } from './payroll.controller.js';
import { SalaryStructuresController } from './salary-structures.controller.js';
import { PayrollService } from './payroll.service.js';

@Module({
  controllers: [SalaryStructuresController, PayrollController],
  providers: [PayrollService],
  exports: [PayrollService],
})
export class PayrollModule {}
