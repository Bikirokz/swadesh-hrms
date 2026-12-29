import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Queue, Worker } from 'bullmq';
import { AppConfigService } from '../config/app-config.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { AppLoggerService } from '../common/logging/app-logger.service.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import { LeaveService } from './leave.service.js';

export const LEAVE_ACCRUAL_QUEUE = 'leave-accrual';

@Injectable()
export class LeaveAccrualService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new AppLoggerService();
  private queue: Queue | null = null;
  private worker: Worker | null = null;

  constructor(
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(LeaveService) private readonly leaveService: LeaveService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.config.nodeEnv === 'test') return;

    try {
      const tz = await this.settings.getCompanyTimeZone();
      const connection = { url: this.config.redisUrl };
      this.queue = new Queue(LEAVE_ACCRUAL_QUEUE, { connection });
      this.worker = new Worker(
        LEAVE_ACCRUAL_QUEUE,
        async (job) => {
          const today = getCompanyLocalDate(tz);
          const [year, month] = today.split('-').map(Number);
          if (job.name === 'annual-rollover' || month === 1) {
            await this.leaveService.runYearRollover(year - 1);
            await this.leaveService.runAnnualAccrual(year);
          }
          return this.leaveService.runMonthlyAccrual(year, month);
        },
        { connection, concurrency: 1 },
      );

      this.worker.on('failed', (job, err) => {
        this.logger.error(
          {
            event: 'LEAVE_ACCRUAL_FAILED',
            jobId: job?.id,
            error: err.message,
          },
          err.stack,
          'LeaveAccrualService',
        );
      });

      // Runs 1st of every month at 00:30 company local time
      await this.queue.upsertJobScheduler(
        'monthly-leave-accrual',
        { pattern: '30 0 1 * *', tz },
        {
          name: 'monthly-accrual',
          opts: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 30_000 },
            removeOnComplete: 24,
            removeOnFail: 100,
          },
        },
      );
    } catch (err) {
      this.logger.warn(
        {
          event: 'LEAVE_ACCRUAL_INIT_DEFERRED',
          error: err instanceof Error ? err.message : String(err),
        },
        'LeaveAccrualService',
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close().catch(() => undefined);
    await this.queue?.close().catch(() => undefined);
  }
}
