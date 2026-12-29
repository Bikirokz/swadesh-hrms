import { Module } from '@nestjs/common';
import { PayslipController } from './payslip.controller.js';
import { PayslipPdfService } from './payslip-pdf.service.js';
import { PayslipService } from './payslip.service.js';

@Module({
  controllers: [PayslipController],
  providers: [PayslipPdfService, PayslipService],
  exports: [PayslipService, PayslipPdfService],
})
export class PayslipModule {}
