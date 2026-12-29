import {
  AccrualFrequency,
  PrismaClient,
  Role,
  UserStatus,
  WeekDay,
} from '@prisma/client';
import * as argon2 from 'argon2';
import { SETTING_KEYS } from '@hrms/shared';

export const DEFAULT_SETTINGS: Array<{ key: string; value: unknown }> = [
  { key: SETTING_KEYS.GEOFENCE_RADIUS_M, value: 100 },
  { key: SETTING_KEYS.MAX_ACCURACY_M, value: 50 },
  { key: SETTING_KEYS.FULL_DAY_MINUTES, value: 480 },
  { key: SETTING_KEYS.HALF_DAY_MINUTES, value: 240 },
  { key: SETTING_KEYS.ALLOW_WEB_ATTENDANCE, value: true },
  { key: SETTING_KEYS.REQUIRE_PLAY_INTEGRITY, value: false },
  { key: SETTING_KEYS.COMPANY_TIME_ZONE, value: 'Asia/Kolkata' },
  { key: SETTING_KEYS.DEFAULT_WEEKLY_OFF_DAY, value: 'SUNDAY' },
  { key: SETTING_KEYS.WEEKLY_OFFS_PER_WEEK, value: 1 },
  { key: SETTING_KEYS.MIN_NOTICE_DAYS, value: 1 },
  { key: SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL, value: false },
  { key: SETTING_KEYS.PAYROLL_DAY_DIVISOR, value: 'CALENDAR_DAYS' },
  { key: SETTING_KEYS.PAYROLL_ROUNDING, value: 'ROUND_HALF_UP_PAISE' },
  { key: SETTING_KEYS.APPROVAL_AGEING_WARN_DAYS, value: 2 },
  { key: SETTING_KEYS.APPROVAL_AGEING_OVERDUE_DAYS, value: 5 },
  { key: SETTING_KEYS.EMPLOYEE_DOCUMENT_MAX_MB, value: 5 },
  {
    key: SETTING_KEYS.EMPLOYEE_DOCUMENT_ALLOWED_MIME,
    value: ['application/pdf', 'image/jpeg', 'image/png'],
  },
  { key: SETTING_KEYS.SIGNED_URL_TTL_SECONDS, value: 300 },
  { key: SETTING_KEYS.USER_IMPORT_MAX_ROWS, value: 500 },
  { key: SETTING_KEYS.REPORT_MAX_RANGE_DAYS, value: 366 },
  { key: SETTING_KEYS.REPORT_EXPORT_MAX_ROWS, value: 50000 },
];

export async function seedBaselineConfig(prisma: PrismaClient): Promise<void> {
  for (const s of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value as never, deletedAt: null },
      create: { key: s.key, value: s.value as never },
    });
  }

  const leaveTypes = [
    {
      code: 'CASUAL',
      name: 'Casual Leave',
      annualQuota: 12,
      accrualFrequency: AccrualFrequency.ANNUAL,
      isPaid: true,
      isQuotaLimited: true,
      carryForwardMax: 0,
      allowHalfDay: true,
    },
    {
      code: 'SICK',
      name: 'Sick Leave',
      annualQuota: 12,
      accrualFrequency: AccrualFrequency.ANNUAL,
      isPaid: true,
      isQuotaLimited: true,
      carryForwardMax: 0,
      allowHalfDay: true,
    },
    {
      code: 'EARNED',
      name: 'Earned Leave',
      annualQuota: 15,
      accrualFrequency: AccrualFrequency.ANNUAL,
      isPaid: true,
      isQuotaLimited: true,
      carryForwardMax: 0,
      allowHalfDay: true,
    },
    {
      code: 'LOP',
      name: 'Loss of Pay',
      annualQuota: 0,
      accrualFrequency: AccrualFrequency.ANNUAL,
      isPaid: false,
      isQuotaLimited: false,
      carryForwardMax: 0,
      allowHalfDay: true,
    },
  ];

  for (const lt of leaveTypes) {
    await prisma.leaveType.upsert({
      where: { code: lt.code },
      update: {
        name: lt.name,
        annualQuota: lt.annualQuota,
        accrualFrequency: lt.accrualFrequency,
        isPaid: lt.isPaid,
        isQuotaLimited: lt.isQuotaLimited,
        carryForwardMax: lt.carryForwardMax,
        allowHalfDay: lt.allowHalfDay,
        deletedAt: null,
      },
      create: lt,
    });
  }

  const existingPolicy = await prisma.weekoffPolicy.findFirst({
    where: { deletedAt: null },
  });
  if (!existingPolicy) {
    await prisma.weekoffPolicy.create({
      data: {
        maxPerWeek: 1,
        minNoticeDays: 1,
        defaultWeeklyOffDay: WeekDay.SUNDAY,
      },
    });
  }
}

export function validateSeedPassword(password: string | undefined): string {
  if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error(
      'SEED_ADMIN_PASSWORD must be set, at least 8 characters, and contain at least 1 letter and 1 digit',
    );
  }
  return password;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Refusing to run dev/CI seed.ts in production. Use manual prod-init.ts --confirm-production-init instead.',
    );
  }

  const password = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
  const prisma = new PrismaClient();

  try {
    await seedBaselineConfig(prisma);

    const department = await prisma.department.upsert({
      where: { name: 'Administration' },
      update: { deletedAt: null },
      create: { name: 'Administration' },
    });

    const devLocationName = 'DEV_ONLY_OFFICE (DO NOT USE IN PROD)';
    const existingLoc = await prisma.location.findFirst({
      where: { name: devLocationName, deletedAt: null },
    });
    const location =
      existingLoc ??
      (await prisma.location.create({
        data: {
          name: devLocationName,
          latitude: 0.0,
          longitude: 0.0,
          radiusM: 100,
          isActive: true,
        },
      }));

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

    await prisma.user.upsert({
      where: { employeeCode: 'ADMIN001' },
      update: {
        name: 'System Administrator',
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        departmentId: department.id,
        primaryLocationId: location.id,
        deletedAt: null,
      },
      create: {
        employeeCode: 'ADMIN001',
        name: 'System Administrator',
        email: 'admin@hrms.local',
        passwordHash,
        role: Role.ADMIN,
        departmentId: department.id,
        primaryLocationId: location.id,
        dateOfJoining: new Date('2026-01-01T00:00:00.000Z'),
        status: UserStatus.ACTIVE,
        mustChangePassword: true,
      },
    });

    process.stdout.write('Dev/CI seed completed idempotently (ADMIN001 + baseline config).\n');
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Seed failed: ${message}\n`);
    process.exit(1);
  });
}
