import type { Role, UserStatus, WeekDay } from '@prisma/client';
import { decryptAesGcm, maskBankAccount } from '../common/crypto/crypto.util.js';

export interface UserWithRelations {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: Role;
  managerId: string | null;
  departmentId: string;
  designation: string | null;
  primaryLocationId: string;
  dateOfJoining: Date;
  dateOfExit: Date | null;
  exitReason: string | null;
  defaultWeeklyOffDay: WeekDay | null;
  status: UserStatus;
  mustChangePassword: boolean;
  bankAccountNoEnc: string | null;
  bankIfsc: string | null;
  bankAccountName: string | null;
  bankDetailsUpdatedAt: Date | null;
  locationConsentAt: Date | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelation: string | null;
  createdAt: Date;
  updatedAt: Date;
  department?: { id: string; name: string } | null;
  primaryLocation?: { id: string; name: string } | null;
  manager?: { id: string; employeeCode: string; name: string } | null;
}

function formatDateOnly(d: Date | null | undefined): string | null {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

function maskedBank(enc: string | null, encryptionKey: string): string | null {
  if (!enc) return null;
  try {
    return maskBankAccount(decryptAesGcm(enc, encryptionKey));
  } catch {
    return '****';
  }
}

export function serializeManagerDirectReport(u: UserWithRelations) {
  return {
    id: u.id,
    employeeCode: u.employeeCode,
    name: u.name,
    department: u.department ? { id: u.department.id, name: u.department.name } : null,
    designation: u.designation,
    email: u.email,
    phone: u.phone,
    dateOfJoining: formatDateOnly(u.dateOfJoining),
    status: u.status,
  };
}

export function serializeSelfProfile(u: UserWithRelations, encryptionKey: string) {
  return {
    id: u.id,
    employeeCode: u.employeeCode,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    managerId: u.managerId,
    manager: u.manager
      ? { id: u.manager.id, employeeCode: u.manager.employeeCode, name: u.manager.name }
      : null,
    departmentId: u.departmentId,
    department: u.department ? { id: u.department.id, name: u.department.name } : null,
    designation: u.designation,
    primaryLocationId: u.primaryLocationId,
    primaryLocation: u.primaryLocation
      ? { id: u.primaryLocation.id, name: u.primaryLocation.name }
      : null,
    dateOfJoining: formatDateOnly(u.dateOfJoining),
    dateOfExit: formatDateOnly(u.dateOfExit),
    defaultWeeklyOffDay: u.defaultWeeklyOffDay,
    status: u.status,
    mustChangePassword: u.mustChangePassword,
    firstLoginPending: u.mustChangePassword,
    locationConsentRequired: !u.locationConsentAt,
    locationConsentAt: u.locationConsentAt ? u.locationConsentAt.toISOString() : null,
    bankAccountNoMasked: maskedBank(u.bankAccountNoEnc, encryptionKey),
    bankIfsc: u.bankIfsc,
    bankAccountName: u.bankAccountName,
    bankDetailsUpdatedAt: u.bankDetailsUpdatedAt
      ? u.bankDetailsUpdatedAt.toISOString()
      : null,
    emergencyContactName: u.emergencyContactName,
    emergencyContactPhone: u.emergencyContactPhone,
    emergencyContactRelation: u.emergencyContactRelation,
  };
}

export function serializeAdminHrUser(u: UserWithRelations, encryptionKey: string) {
  return {
    ...serializeSelfProfile(u, encryptionKey),
    exitReason: u.exitReason,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  };
}
