import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { Phase3ReportsController } from './phase3-reports.controller.js';
import { Phase5ReportsController } from './phase5-reports.controller.js';
import { Phase6ReportsController } from './phase6-reports.controller.js';
import { Phase7ReportsController } from './phase7-reports.controller.js';
import { HrDashboardService } from './hr-dashboard.service.js';
import { ReportsService } from './reports.service.js';
import { ReportExporterService } from './report-exporter.service.js';

@Module({
  controllers: [
    ReportsController,
    Phase3ReportsController,
    Phase5ReportsController,
    Phase6ReportsController,
    Phase7ReportsController,
  ],
  providers: [ReportsService, ReportExporterService, HrDashboardService],
  exports: [ReportsService, ReportExporterService, HrDashboardService],
})
export class ReportsModule {}
