import {
  BadRequestException,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Role, UserStatus, WeekDay } from '@prisma/client';
import * as argon2 from 'argon2';
import { parse } from 'csv-parse/sync';
import {
  AUDIT_ACTIONS,
  ERROR_CODES,
  IMPORT_ERROR_CODES,
  SETTING_KEYS,
  USER_IMPORT_COLUMNS,
} from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import {
  MESSAGE_GATEWAY,
  type MessageGateway,
} from '../messaging/message-gateway.interface.js';
import {
  generateTempPassword,
  neutralizeCsvCell,
} from '../common/crypto/crypto.util.js';
import type { UserAuditMeta } from './users.service.js';

export interface ImportRowError {
  row: number;
  column: string;
  code: string;
  message: string;
}

export interface ImportOptions {
  dryRun: boolean;
  format: 'json' | 'csv';
  sendCredentials: boolean;
  returnCredentials: boolean;
}

const VALID_COLUMNS = new Set<string>(USER_IMPORT_COLUMNS);
const EMP_CODE_RE = /^[A-Z0-9][A-Z0-9_-]{2,19}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_ROLES = new Set<string>([Role.EMPLOYEE, Role.MANAGER, Role.HR]);
const VALID_WEEK_DAYS = new Set<string>(Object.values(WeekDay));

function normalizePhoneOrNull(raw: string): { value: string | null; ok: boolean } {
  const s = raw.trim();
  if (!s) return { value: null, ok: true };
  const cleaned = s.replace(/[\s\-()]/g, '');
  if (/^\+[1-9]\d{6,14}$/.test(cleaned)) return { value: cleaned, ok: true };
  if (/^\d{10}$/.test(cleaned)) return { value: `+91${cleaned}`, ok: true };
  if (/^91\d{10}$/.test(cleaned)) return { value: `+${cleaned}`, ok: true };
  return { value: null, ok: false };
}

function isValidIsoDate(raw: string): boolean {
  if (!DATE_RE.test(raw)) return false;
  const d = new Date(`${raw}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === raw;
}

@Injectable()
export class UsersImportService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(MESSAGE_GATEWAY) private readonly messageGateway: MessageGateway,
  ) {}

  getTemplateCsv(): string {
    const header = USER_IMPORT_COLUMNS.join(',');
    const sample = [
      'EMP101',
      'Asha Sharma',
      'asha@company.in',
      '+919876543210',
      'EMPLOYEE',
      '',
      'Administration',
      'Executive',
      'DEV_ONLY_OFFICE',
      '2026-01-15',
      '',
      'SUNDAY',
      'Rohan Sharma',
      '+919876543211',
      'Spouse',
    ].join(',');
    return `${header}\r\n${sample}\r\n`;
  }

  formatErrorsCsv(errors: ImportRowError[]): string {
    const lines = ['row,column,code,message'];
    for (const err of errors) {
      lines.push(
        [
          neutralizeCsvCell(String(err.row)),
          neutralizeCsvCell(err.column),
          neutralizeCsvCell(err.code),
          neutralizeCsvCell(err.message),
        ].join(','),
      );
    }
    return `${lines.join('\r\n')}\r\n`;
  }

  async importUsers(
    buffer: Buffer,
    options: ImportOptions,
    meta: UserAuditMeta,
  ): Promise<{
    dryRun: boolean;
    totalRows: number;
    valid: boolean;
    errors: ImportRowError[];
    errorCsv?: string;
    createdCount?: number;
    credentials?: { employeeCode: string; temporaryPassword: string }[];
    deliveryFailures?: { employeeCode: string; reason: string }[];
  }> {
    if (buffer.length > 2 * 1024 * 1024) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'CSV file must not exceed 2 MB',
        details: {},
      });
    }

    let records: Record<string, string>[] = [];
    let headers: string[] = [];
    try {
      const parsed = parse(buffer, {
        bom: true,
        columns: (headerRow: string[]) => {
          headers = headerRow.map((h) => h.trim().toLowerCase());
          return headers;
        },
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true,
      }) as Record<string, string>[];
      records = parsed;
    } catch {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Malformed CSV file',
        details: {},
      });
    }

    const errors: ImportRowError[] = [];
    for (const col of headers) {
      if (!VALID_COLUMNS.has(col)) {
        errors.push({
          row: 1,
          column: col,
          code: IMPORT_ERROR_CODES.UNKNOWN_COLUMN,
          message: `Unknown column: ${col}`,
        });
      }
    }

    const maxRows = await this.settings.getNumber(
      SETTING_KEYS.USER_IMPORT_MAX_ROWS,
      500,
    );
    if (records.length > maxRows) {
      errors.push({
        row: 0,
        column: '',
        code: IMPORT_ERROR_CODES.TOO_MANY_ROWS,
        message: `File has ${records.length} rows; maximum allowed is ${maxRows}`,
      });
    }

    const [departments, locations, existingUsers] = await Promise.all([
      this.prisma.department.findMany({
        where: { deletedAt: null },
        select: { id: true, name: true },
      }),
      this.prisma.location.findMany({
        where: { deletedAt: null, isActive: true },
        select: { id: true, name: true },
      }),
      this.prisma.user.findMany({
        select: {
          id: true,
          employeeCode: true,
          email: true,
          managerId: true,
          status: true,
          deletedAt: true,
        },
      }),
    ]);

    const deptByName = new Map(
      departments.map((d) => [d.name.trim().toLowerCase(), d.id]),
    );
    const locByName = new Map(
      locations.map((l) => [l.name.trim().toLowerCase(), l.id]),
    );
    const existingByCode = new Map(
      existingUsers.map((u) => [u.employeeCode.toUpperCase(), u]),
    );
    const existingEmails = new Set(
      existingUsers
        .filter((u) => u.deletedAt === null && u.email)
        .map((u) => u.email!.toLowerCase()),
    );
    const existingManagerByCode = new Map<string, string | null>();
    const existingCodeById = new Map(
      existingUsers.map((u) => [u.id, u.employeeCode.toUpperCase()]),
    );
    for (const u of existingUsers) {
      if (u.deletedAt === null) {
        existingManagerByCode.set(
          u.employeeCode.toUpperCase(),
          u.managerId ? existingCodeById.get(u.managerId) ?? null : null,
        );
      }
    }

    const seenCodes = new Map<string, number>();
    const seenEmails = new Map<string, number>();

    interface PreparedRow {
      rowNum: number;
      employeeCode: string;
      name: string;
      email: string | null;
      phone: string | null;
      role: Role;
      managerEmployeeCode: string | null;
      departmentId: string;
      designation: string | null;
      primaryLocationId: string;
      dateOfJoining: Date;
      dateOfExit: Date | null;
      defaultWeeklyOffDay: WeekDay | null;
      emergencyContactName: string | null;
      emergencyContactPhone: string | null;
      emergencyContactRelation: string | null;
    }

    const prepared: PreparedRow[] = [];
    const fileManagerMap = new Map<string, string | null>();

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const rowNum = i + 2; // header is row 1
      let rowHasError = false;
      const pushErr = (column: string, code: string, message: string) => {
        rowHasError = true;
        errors.push({ row: rowNum, column, code, message });
      };

      const rawCode = (r.employee_code ?? '').trim().toUpperCase();
      if (!rawCode) {
        pushErr('employee_code', IMPORT_ERROR_CODES.REQUIRED, 'employee_code is required');
      } else if (!EMP_CODE_RE.test(rawCode)) {
        pushErr(
          'employee_code',
          IMPORT_ERROR_CODES.INVALID_FORMAT,
          'Invalid employee_code format',
        );
      } else if (seenCodes.has(rawCode)) {
        pushErr(
          'employee_code',
          IMPORT_ERROR_CODES.DUPLICATE_IN_FILE,
          `Duplicate employee_code ${rawCode} in file`,
        );
      } else {
        seenCodes.set(rawCode, rowNum);
        if (existingByCode.has(rawCode)) {
          pushErr(
            'employee_code',
            IMPORT_ERROR_CODES.ALREADY_EXISTS,
            `employee_code ${rawCode} already exists`,
          );
        }
      }

      const name = (r.name ?? '').trim();
      if (!name) {
        pushErr('name', IMPORT_ERROR_CODES.REQUIRED, 'name is required');
      } else if (name.length < 2 || name.length > 120) {
        pushErr('name', IMPORT_ERROR_CODES.INVALID_VALUE, 'name must be 2-120 characters');
      }

      const rawEmail = (r.email ?? '').trim().toLowerCase();
      let email: string | null = null;
      if (rawEmail) {
        if (!EMAIL_RE.test(rawEmail)) {
          pushErr('email', IMPORT_ERROR_CODES.INVALID_FORMAT, 'Invalid email format');
        } else if (seenEmails.has(rawEmail)) {
          pushErr(
            'email',
            IMPORT_ERROR_CODES.DUPLICATE_IN_FILE,
            `Duplicate email ${rawEmail} in file`,
          );
        } else {
          seenEmails.set(rawEmail, rowNum);
          if (existingEmails.has(rawEmail)) {
            pushErr(
              'email',
              IMPORT_ERROR_CODES.ALREADY_EXISTS,
              `Email ${rawEmail} already exists`,
            );
          } else {
            email = rawEmail;
          }
        }
      }

      const phoneCheck = normalizePhoneOrNull(r.phone ?? '');
      if (!phoneCheck.ok) {
        pushErr('phone', IMPORT_ERROR_CODES.INVALID_FORMAT, 'Invalid phone number format');
      }

      const rawRole = (r.role ?? '').trim().toUpperCase();
      if (!rawRole) {
        pushErr('role', IMPORT_ERROR_CODES.REQUIRED, 'role is required');
      } else if (!VALID_ROLES.has(rawRole)) {
        pushErr(
          'role',
          IMPORT_ERROR_CODES.INVALID_VALUE,
          'role must be EMPLOYEE, MANAGER, or HR (ADMIN cannot be imported)',
        );
      }

      const rawDept = (r.department ?? '').trim();
      const deptId = rawDept ? deptByName.get(rawDept.toLowerCase()) : undefined;
      if (!rawDept) {
        pushErr('department', IMPORT_ERROR_CODES.REQUIRED, 'department is required');
      } else if (!deptId) {
        pushErr(
          'department',
          IMPORT_ERROR_CODES.UNKNOWN_REFERENCE,
          `Unknown department: ${rawDept}`,
        );
      }

      const rawLoc = (r.primary_location ?? '').trim();
      const locId = rawLoc ? locByName.get(rawLoc.toLowerCase()) : undefined;
      if (!rawLoc) {
        pushErr(
          'primary_location',
          IMPORT_ERROR_CODES.REQUIRED,
          'primary_location is required',
        );
      } else if (!locId) {
        pushErr(
          'primary_location',
          IMPORT_ERROR_CODES.UNKNOWN_REFERENCE,
          `Unknown or inactive location: ${rawLoc}`,
        );
      }

      const rawDoj = (r.date_of_joining ?? '').trim();
      if (!rawDoj) {
        pushErr(
          'date_of_joining',
          IMPORT_ERROR_CODES.REQUIRED,
          'date_of_joining is required',
        );
      } else if (!isValidIsoDate(rawDoj)) {
        pushErr(
          'date_of_joining',
          IMPORT_ERROR_CODES.INVALID_FORMAT,
          'date_of_joining must be YYYY-MM-DD',
        );
      }

      const rawDoe = (r.date_of_exit ?? '').trim();
      if (rawDoe) {
        if (!isValidIsoDate(rawDoe)) {
          pushErr(
            'date_of_exit',
            IMPORT_ERROR_CODES.INVALID_FORMAT,
            'date_of_exit must be YYYY-MM-DD',
          );
        } else if (isValidIsoDate(rawDoj) && rawDoe < rawDoj) {
          pushErr(
            'date_of_exit',
            IMPORT_ERROR_CODES.INVALID_VALUE,
            'date_of_exit cannot be earlier than date_of_joining',
          );
        }
      }

      const rawOff = (r.default_weekly_off_day ?? '').trim().toUpperCase();
      if (rawOff && !VALID_WEEK_DAYS.has(rawOff)) {
        pushErr(
          'default_weekly_off_day',
          IMPORT_ERROR_CODES.INVALID_VALUE,
          'Invalid default_weekly_off_day',
        );
      }

      const ecPhoneCheck = normalizePhoneOrNull(r.emergency_contact_phone ?? '');
      if (!ecPhoneCheck.ok) {
        pushErr(
          'emergency_contact_phone',
          IMPORT_ERROR_CODES.INVALID_FORMAT,
          'Invalid emergency_contact_phone format',
        );
      }

      const designation = (r.designation ?? '').trim();
      if (designation.length > 100) {
        pushErr(
          'designation',
          IMPORT_ERROR_CODES.INVALID_VALUE,
          'designation must be 100 characters or fewer',
        );
      }

      const mgrCode = (r.manager_employee_code ?? '').trim().toUpperCase() || null;
      if (rawCode && !fileManagerMap.has(rawCode)) {
        fileManagerMap.set(rawCode, mgrCode);
      }

      if (!rowHasError && deptId && locId) {
        prepared.push({
          rowNum,
          employeeCode: rawCode,
          name,
          email,
          phone: phoneCheck.value,
          role: rawRole as Role,
          managerEmployeeCode: mgrCode,
          departmentId: deptId,
          designation: designation || null,
          primaryLocationId: locId,
          dateOfJoining: new Date(`${rawDoj}T00:00:00.000Z`),
          dateOfExit: rawDoe ? new Date(`${rawDoe}T00:00:00.000Z`) : null,
          defaultWeeklyOffDay: rawOff ? (rawOff as WeekDay) : null,
          emergencyContactName: (r.emergency_contact_name ?? '').trim() || null,
          emergencyContactPhone: ecPhoneCheck.value,
          emergencyContactRelation:
            (r.emergency_contact_relation ?? '').trim() || null,
        });
      }
    }

    // Second pass: validate manager references and cycles across DB + file.
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const rowNum = i + 2;
      const code = (r.employee_code ?? '').trim().toUpperCase();
      const mgrCode = (r.manager_employee_code ?? '').trim().toUpperCase();
      if (!mgrCode) continue;

      const existsInDb =
        existingByCode.get(mgrCode)?.deletedAt === null &&
        existingByCode.get(mgrCode)?.status === UserStatus.ACTIVE;
      const existsInFile = seenCodes.has(mgrCode);

      if (!existsInDb && !existsInFile) {
        errors.push({
          row: rowNum,
          column: 'manager_employee_code',
          code: IMPORT_ERROR_CODES.UNKNOWN_REFERENCE,
          message: `Unknown or inactive manager: ${mgrCode}`,
        });
        continue;
      }

      if (code) {
        const visited = new Set<string>([code]);
        let current: string | null = mgrCode;
        while (current) {
          if (visited.has(current)) {
            errors.push({
              row: rowNum,
              column: 'manager_employee_code',
              code: IMPORT_ERROR_CODES.MANAGER_CYCLE,
              message: `Manager chain for ${code} forms a cycle involving ${current}`,
            });
            break;
          }
          visited.add(current);
          current = fileManagerMap.has(current)
            ? fileManagerMap.get(current) ?? null
            : existingManagerByCode.get(current) ?? null;
        }
      }
    }

    if (options.dryRun) {
      return {
        dryRun: true,
        totalRows: records.length,
        valid: errors.length === 0,
        errors,
        ...(options.format === 'csv'
          ? { errorCsv: this.formatErrorsCsv(errors) }
          : {}),
      };
    }

    if (errors.length > 0) {
      if (options.format === 'csv') {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.IMPORT_VALIDATION_FAILED,
          message: `Import validation failed with ${errors.length} error(s)`,
          details: { errors, errorCsv: this.formatErrorsCsv(errors) },
        });
      }
      throw new UnprocessableEntityException({
        code: ERROR_CODES.IMPORT_VALIDATION_FAILED,
        message: `Import validation failed with ${errors.length} error(s)`,
        details: { errors, totalRows: records.length },
      });
    }

    // Generate temp passwords and argon2id hashes outside the DB transaction for throughput.
    const credsByCode = new Map<string, { tempPassword: string; hash: string }>();
    for (const row of prepared) {
      const tempPassword = generateTempPassword(12);
      const hash = await argon2.hash(tempPassword, { type: argon2.argon2id });
      credsByCode.set(row.employeeCode, { tempPassword, hash });
    }

    const codeToId = new Map<string, string>();
    for (const u of existingUsers) {
      if (u.deletedAt === null) {
        codeToId.set(u.employeeCode.toUpperCase(), u.id);
      }
    }

    await this.prisma.$transaction(
      async (tx) => {
        // Insert all users first with null managerId so intra-file forward references work.
        for (const row of prepared) {
          const cred = credsByCode.get(row.employeeCode)!;
          const created = await tx.user.create({
            data: {
              employeeCode: row.employeeCode,
              name: row.name,
              email: row.email,
              phone: row.phone,
              passwordHash: cred.hash,
              role: row.role,
              managerId: null,
              departmentId: row.departmentId,
              designation: row.designation,
              primaryLocationId: row.primaryLocationId,
              dateOfJoining: row.dateOfJoining,
              dateOfExit: row.dateOfExit,
              defaultWeeklyOffDay: row.defaultWeeklyOffDay,
              status: UserStatus.ACTIVE,
              mustChangePassword: true,
              emergencyContactName: row.emergencyContactName,
              emergencyContactPhone: row.emergencyContactPhone,
              emergencyContactRelation: row.emergencyContactRelation,
            },
            select: { id: true },
          });
          codeToId.set(row.employeeCode, created.id);
        }

        // Link manager relationships and write per-user audit rows.
        for (const row of prepared) {
          const userId = codeToId.get(row.employeeCode)!;
          const managerId = row.managerEmployeeCode
            ? codeToId.get(row.managerEmployeeCode) ?? null
            : null;
          if (managerId) {
            await tx.user.update({
              where: { id: userId },
              data: { managerId },
            });
          }
          await this.audit.log(
            {
              actorId: meta.actorId,
              action: AUDIT_ACTIONS.USER_CREATED,
              entityType: 'user',
              entityId: userId,
              correlationId: meta.correlationId,
              after: {
                employeeCode: row.employeeCode,
                name: row.name,
                role: row.role,
                departmentId: row.departmentId,
                primaryLocationId: row.primaryLocationId,
                managerId,
                source: 'CSV_IMPORT',
              },
              ip: meta.ip,
              device: meta.device,
            },
            tx,
          );
        }

        await this.audit.log(
          {
            actorId: meta.actorId,
            action: AUDIT_ACTIONS.USER_IMPORT,
            entityType: 'user_import',
            correlationId: meta.correlationId,
            after: {
              totalRows: prepared.length,
              createdCount: prepared.length,
              sendCredentials: options.sendCredentials,
            },
            ip: meta.ip,
            device: meta.device,
          },
          tx,
        );
      },
      { timeout: 60000 },
    );

    const deliveryFailures: { employeeCode: string; reason: string }[] = [];
    if (options.sendCredentials) {
      for (const row of prepared) {
        const tempPassword = credsByCode.get(row.employeeCode)!.tempPassword;
        if (!row.email && !row.phone) {
          deliveryFailures.push({
            employeeCode: row.employeeCode,
            reason: 'No email or phone configured',
          });
          continue;
        }
        try {
          if (row.email) {
            await this.messageGateway.sendEmail({
              to: row.email,
              subject: 'Welcome to Swadesh HRMS — Your Login Credentials',
              text: `Hello ${row.name},\n\nEmployee Code: ${row.employeeCode}\nTemporary Password: ${tempPassword}\n\nYou will be required to change your password on first login.`,
            });
          } else if (row.phone) {
            await this.messageGateway.sendSms({
              to: row.phone,
              body: `Swadesh HRMS login: Code ${row.employeeCode}, Temp Password ${tempPassword}. Change on first login.`,
            });
          }
        } catch {
          deliveryFailures.push({
            employeeCode: row.employeeCode,
            reason: 'Delivery failed',
          });
        }
      }
    }

    return {
      dryRun: false,
      totalRows: records.length,
      valid: true,
      errors: [],
      createdCount: prepared.length,
      ...(options.returnCredentials
        ? {
            credentials: prepared.map((row) => ({
              employeeCode: row.employeeCode,
              temporaryPassword: credsByCode.get(row.employeeCode)!.tempPassword,
            })),
          }
        : {}),
      ...(options.sendCredentials ? { deliveryFailures } : {}),
    };
  }
}
