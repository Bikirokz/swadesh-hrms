import { Module } from '@nestjs/common';
import { AttendanceController } from './attendance.controller.js';
import { AttendanceService } from './attendance.service.js';
import { AttendanceNightlyService } from './attendance-nightly.service.js';
import { CorrectionsController } from './corrections.controller.js';
import { CorrectionsService } from './corrections.service.js';
import {
  NoopPlayIntegrityVerifier,
  PLAY_INTEGRITY_VERIFIER,
} from './play-integrity.interface.js';

@Module({
  controllers: [AttendanceController, CorrectionsController],
  providers: [
    AttendanceService,
    AttendanceNightlyService,
    CorrectionsService,
    {
      provide: PLAY_INTEGRITY_VERIFIER,
      useClass: NoopPlayIntegrityVerifier,
    },
  ],
  exports: [AttendanceService, AttendanceNightlyService, CorrectionsService],
})
export class AttendanceModule {}
