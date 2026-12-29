import { Module } from '@nestjs/common';
import { OrgController } from './org.controller.js';
import { OrgService } from './org.service.js';
import { HolidaysController, HolidaysService } from './holidays.controller.js';

@Module({
  controllers: [OrgController, HolidaysController],
  providers: [OrgService, HolidaysService],
  exports: [OrgService, HolidaysService],
})
export class OrgModule {}
