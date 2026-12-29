import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AppConfigService } from './config/app-config.service.js';
import { validateEnv } from './config/env.validation.js';
import { PrismaModule } from './common/prisma/prisma.module.js';
import { RedisModule } from './common/redis/redis.service.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { AuditModule } from './audit/audit.module.js';
import { NotificationsModule } from './notifications/notifications.service.js';
import { SettingsModule } from './settings/settings.module.js';
import { OrgModule } from './org/org.module.js';
import { FilesModule } from './files/files.module.js';
import { HealthModule } from './health/health.module.js';
import { MessagingModule } from './messaging/messaging.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { ApprovalsModule } from './approvals/approvals.module.js';
import { LeaveModule } from './leave/leave.module.js';
import { WeekoffModule } from './weekoff/weekoff.module.js';
import { ReimbursementModule } from './reimbursement/reimbursement.module.js';
import { PayrollModule } from './payroll/payroll.module.js';
import { PayslipModule } from './payslip/payslip.module.js';
import { ReportsModule } from './reports/reports.module.js';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    PrismaModule,
    RedisModule,
    AuditModule,
    NotificationsModule,
    SettingsModule,
    MessagingModule,
    HealthModule,
    AuthModule,
    OrgModule,
    FilesModule,
    UsersModule,
    ApprovalsModule,
    AttendanceModule,
    LeaveModule,
    WeekoffModule,
    ReimbursementModule,
    PayrollModule,
    PayslipModule,
    ReportsModule,
  ],
  providers: [
    AppConfigService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
  exports: [AppConfigService],
})
export class AppModule {}
