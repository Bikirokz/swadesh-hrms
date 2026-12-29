import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module.js';
import { ReimbursementController } from './reimbursement.controller.js';
import { ReimbursementService } from './reimbursement.service.js';

@Module({
  imports: [FilesModule],
  controllers: [ReimbursementController],
  providers: [ReimbursementService],
  exports: [ReimbursementService],
})
export class ReimbursementModule {}
