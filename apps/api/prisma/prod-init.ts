import { PrismaClient, Role, UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { seedBaselineConfig, validateSeedPassword } from './seed.js';

async function runProductionInit(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    throw new Error('prod-init.ts requires NODE_ENV=production');
  }

  if (!process.argv.includes('--confirm-production-init')) {
    throw new Error(
      'Production initialization requires explicit --confirm-production-init authorization flag',
    );
  }

  const locName = process.env.PROD_INIT_LOCATION_NAME?.trim();
  const lat = Number(process.env.PROD_INIT_LOCATION_LAT);
  const lng = Number(process.env.PROD_INIT_LOCATION_LNG);
  const radiusM = Number(process.env.PROD_INIT_LOCATION_RADIUS_M ?? '100');

  if (
    !locName ||
    locName.toUpperCase().includes('DEV_ONLY') ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    (lat === 0 && lng === 0) ||
    !Number.isInteger(radiusM) ||
    radiusM <= 0
  ) {
    throw new Error(
      'Valid owner-approved PROD_INIT_LOCATION_NAME, non-zero LAT/LNG, and positive RADIUS_M are required in production',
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

    const existingLoc = await prisma.location.findFirst({
      where: { name: locName, deletedAt: null },
    });
    const location =
      existingLoc ??
      (await prisma.location.create({
        data: {
          name: locName,
          latitude: lat,
          longitude: lng,
          radiusM,
          isActive: true,
        },
      }));

    const existingAdmin = await prisma.user.findUnique({
      where: { employeeCode: 'ADMIN001' },
    });
    if (!existingAdmin) {
      const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
      await prisma.user.create({
        data: {
          employeeCode: 'ADMIN001',
          name: 'System Administrator',
          email: process.env.PROD_INIT_ADMIN_EMAIL?.trim().toLowerCase() ?? null,
          passwordHash,
          role: Role.ADMIN,
          departmentId: department.id,
          primaryLocationId: location.id,
          dateOfJoining: new Date(),
          status: UserStatus.ACTIVE,
          mustChangePassword: true,
        },
      });
    }

    process.stdout.write('Production bootstrap completed.\n');
  } finally {
    await prisma.$disconnect();
  }
}

runProductionInit().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`Production init aborted: ${message}\n`);
  process.exit(1);
});
