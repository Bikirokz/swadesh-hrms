import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { Phase3ReportsController } from './phase3-reports.controller.js';
import { Phase5ReportsController } from './phase5-reports.controller.js';
import { Phase6ReportsController } from './phase6-reports.controller.js';
import { ReportsService } from './reports.service.js';
import { ReportExporterService } from './report-exporter.service.js';

@Module({
  controllers: [
    ReportsController,
    Phase3ReportsController,
    Phase5ReportsController,
    Phase6ReportsController,
  ],
  providers: [ReportsService, ReportExporterService],
  exports: [ReportsService, ReportExporterService],
})
export class ReportsModule {}
