import { Module } from '@nestjs/common';
import { WeekoffController } from './weekoff.controller.js';
import { WeekoffService } from './weekoff.service.js';

@Module({
  controllers: [WeekoffController],
  providers: [WeekoffService],
  exports: [WeekoffService],
})
export class WeekoffModule {}
