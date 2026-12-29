import { Module } from '@nestjs/common';
import { ReportsModule } from '../reports/reports.module.js';
import { LeaveController } from './leave.controller.js';
import { LeaveService } from './leave.service.js';
import { LeaveAccrualService } from './leave-accrual.service.js';

@Module({
  imports: [ReportsModule],
  controllers: [LeaveController],
  providers: [LeaveService, LeaveAccrualService],
  exports: [LeaveService],
})
export class LeaveModule {}
