import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import {
  AttendanceSource,
  AttendanceStatus,
  LeaveStatus,
  UserStatus,
  WeekDay,
  WeekoffStatus,
} from '@prisma/client';
import { Queue, Worker } from 'bullmq';
import { SETTING_KEYS } from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { AppLoggerService } from '../common/logging/app-logger.service.js';
import { getCompanyLocalDate } from '../common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  classifyWorkedMinutes,
  computeWorkedMinutes,
  resolveCalendarDayClassification,
  toDateOnlyUtc,
} from './geofence.util.js';

export const ATTENDANCE_NIGHTLY_QUEUE = 'attendance-nightly';

export interface NightlyProcessSummary {
  targetDate: string;
  processed: number;
  created: number;
  missedCheckOut: number;
  finalized: number;
  skippedAdminCorrection: number;
}

@Injectable()
export class AttendanceNightlyService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new AppLoggerService();
  private queue: Queue | null = null;
  private worker: Worker | null = null;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(SettingsService) private readonly settings: SettingsService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.config.nodeEnv === 'test') return;

    try {
      const tz = await this.settings.getCompanyTimeZone();
      const connection = { url: this.config.redisUrl };
      this.queue = new Queue(ATTENDANCE_NIGHTLY_QUEUE, { connection });
      this.worker = new Worker(
        ATTENDANCE_NIGHTLY_QUEUE,
        async (job) => {
          const targetDate =
            typeof job.data?.targetDate === 'string'
              ? job.data.targetDate
              : addDaysToDateStr(getCompanyLocalDate(tz), -1);
          return this.processDate(targetDate);
        },
        { connection, concurrency: 1 },
      );
      this.worker.on('failed', (job, err) => {
        this.logger.error(
          {
            event: 'ATTENDANCE_NIGHTLY_FAILED',
            jobId: job?.id,
            error: err.message,
          },
          err.stack,
          'AttendanceNightlyService',
        );
      });

      await this.queue.upsertJobScheduler(
        'nightly-attendance-mark',
        { pattern: '5 0 * * *', tz },
        {
          name: 'mark-day',
          opts: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 30_000 },
            removeOnComplete: 30,
            removeOnFail: 100,
          },
        },
      );
    } catch (err) {
      this.logger.warn(
        {
          event: 'ATTENDANCE_NIGHTLY_INIT_DEFERRED',
          error: err instanceof Error ? err.message : String(err),
        },
        'AttendanceNightlyService',
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close().catch(() => undefined);
    await this.queue?.close().catch(() => undefined);
  }

  async processDate(targetDateStr: string): Promise<NightlyProcessSummary> {
    const targetDate = toDateOnlyUtc(targetDateStr);
    const [fullDayMinutes, halfDayMinutes, defaultOffRaw] = await Promise.all([
      this.settings.getNumber(SETTING_KEYS.FULL_DAY_MINUTES, 480),
      this.settings.getNumber(SETTING_KEYS.HALF_DAY_MINUTES, 240),
      this.settings.getString(SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY, 'SUNDAY'),
    ]);
    const companyDefaultWeeklyOffDay = (
      Object.values(WeekDay).includes(defaultOffRaw.toUpperCase() as WeekDay)
        ? defaultOffRaw.toUpperCase()
        : WeekDay.SUNDAY
    ) as WeekDay;

    const users = await this.prisma.user.findMany({
      where: {
        deletedAt: null,
        status: UserStatus.ACTIVE,
        dateOfJoining: { lte: targetDate },
        OR: [{ dateOfExit: null }, { dateOfExit: { gte: targetDate } }],
      },
      select: {
        id: true,
        primaryLocationId: true,
        defaultWeeklyOffDay: true,
      },
    });

    const [holidays, swaps, swappedOuts, leaves, existingRows] =
      await Promise.all([
        this.prisma.holiday.findMany({
          where: { date: targetDate, deletedAt: null },
          select: { locationId: true },
        }),
        this.prisma.weekoffAssignment.findMany({
          where: { date: targetDate, deletedAt: null },
          select: { userId: true },
        }),
        this.prisma.weekoffRequest.findMany({
          where: {
            replacesDate: targetDate,
            status: WeekoffStatus.APPROVED,
            deletedAt: null,
          },
          select: { userId: true },
        }),
        this.prisma.leaveRequest.findMany({
          where: {
            status: LeaveStatus.APPROVED,
            isHalfDay: false,
            deletedAt: null,
            fromDate: { lte: targetDate },
            toDate: { gte: targetDate },
          },
          select: { userId: true },
        }),
        this.prisma.attendance.findMany({
          where: { date: targetDate, deletedAt: null },
        }),
      ]);

    const globalHoliday = holidays.some((h) => h.locationId === null);
    const holidayLocIds = new Set(
      holidays.filter((h) => h.locationId !== null).map((h) => h.locationId!),
    );
    const swappedUsers = new Set(swaps.map((s) => s.userId));
    const swappedOutUsers = new Set(swappedOuts.map((s) => s.userId));
    const leaveUsers = new Set(leaves.map((l) => l.userId));
    const existingByUser = new Map(existingRows.map((r) => [r.userId, r]));

    let created = 0;
    let missedCheckOut = 0;
    let finalized = 0;
    let skippedAdminCorrection = 0;

    for (const user of users) {
      const existing = existingByUser.get(user.id);
      if (existing && existing.source === AttendanceSource.ADMIN_CORRECTION) {
        skippedAdminCorrection++;
        continue;
      }

      if (!existing) {
        const calendarStatus = resolveCalendarDayClassification({
          dateStr: targetDateStr,
          isHoliday: globalHoliday || holidayLocIds.has(user.primaryLocationId),
          isSwappedWeekoffDate: swappedUsers.has(user.id),
          isSwappedOutBaselineDate: swappedOutUsers.has(user.id),
          userDefaultWeeklyOffDay: user.defaultWeeklyOffDay,
          companyDefaultWeeklyOffDay,
          isApprovedFullDayLeave: leaveUsers.has(user.id),
        });

        await this.prisma.attendance.upsert({
          where: { userId_date: { userId: user.id, date: targetDate } },
          update: {},
          create: {
            userId: user.id,
            date: targetDate,
            status: calendarStatus ?? AttendanceStatus.ABSENT,
            workedMinutes: 0,
            missedCheckOut: false,
            workedOnNonWorkingDay: false,
            source: AttendanceSource.APP,
          },
        });
        created++;
        continue;
      }

      if (existing.checkInAt && !existing.checkOutAt) {
        await this.prisma.attendance.update({
          where: { id: existing.id },
          data: {
            missedCheckOut: true,
            status: existing.workedOnNonWorkingDay
              ? existing.status
              : AttendanceStatus.HALF_DAY,
          },
        });
        missedCheckOut++;
        continue;
      }

      if (existing.checkInAt && existing.checkOutAt) {
        const workedMinutes = computeWorkedMinutes(
          existing.checkInAt,
          existing.checkOutAt,
        );
        const nextStatus = existing.workedOnNonWorkingDay
          ? existing.status
          : classifyWorkedMinutes(
              workedMinutes,
              fullDayMinutes,
              halfDayMinutes,
            );
        await this.prisma.attendance.update({
          where: { id: existing.id },
          data: {
            workedMinutes,
            missedCheckOut: false,
            status: nextStatus,
          },
        });
        finalized++;
      }
    }

    const summary: NightlyProcessSummary = {
      targetDate: targetDateStr,
      processed: users.length,
      created,
      missedCheckOut,
      finalized,
      skippedAdminCorrection,
    };

    this.logger.log(
      { event: 'ATTENDANCE_NIGHTLY_COMPLETED', ...summary },
      'AttendanceNightlyService',
    );
    return summary;
  }
}
