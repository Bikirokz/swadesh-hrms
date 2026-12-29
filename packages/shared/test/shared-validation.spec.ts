import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createUserProfileSchema,
  emergencyContactSchema,
  normalizePhoneToE164,
  Role,
  FilePurpose,
  EmployeeDocumentCategory,
  AgeingBand,
} from '../src/index.js';

const validBase = {
  employee_code: ' emp001 ',
  name: 'Aarav Sen',
  email: 'AARAV.SEN@Example.COM',
  phone: '9876543210',
  role: Role.EMPLOYEE,
  department_id: '11111111-1111-4111-8111-111111111111',
  primary_location_id: '22222222-2222-4222-8222-222222222222',
  date_of_joining: '2026-01-15',
};

test('normalizes employee_code, email and 10-digit Indian phone to E.164', () => {
  const parsed = createUserProfileSchema.parse(validBase);
  assert.equal(parsed.employee_code, 'EMP001');
  assert.equal(parsed.email, 'aarav.sen@example.com');
  assert.equal(parsed.phone, '+919876543210');
});

test('rejects when both email and phone are missing', () => {
  const res = createUserProfileSchema.safeParse({
    ...validBase,
    email: null,
    phone: null,
  });
  assert.equal(res.success, false);
});

test('rejects date_of_exit earlier than date_of_joining', () => {
  const res = createUserProfileSchema.safeParse({
    ...validBase,
    date_of_exit: '2026-01-14',
  });
  assert.equal(res.success, false);
});

test('accepts date_of_exit equal to date_of_joining', () => {
  const res = createUserProfileSchema.safeParse({
    ...validBase,
    date_of_exit: '2026-01-15',
  });
  assert.equal(res.success, true);
});

test('normalizes emergency contact phone and validates enum values', () => {
  const ec = emergencyContactSchema.parse({
    emergency_contact_name: 'Riya Sen',
    emergency_contact_phone: '9123456789',
    emergency_contact_relation: 'Spouse',
  });
  assert.equal(ec.emergency_contact_phone, '+919123456789');
  assert.equal(normalizePhoneToE164('+91 98765-43210'), '+919876543210');
  assert.equal(FilePurpose.EMPLOYEE_DOCUMENT, 'EMPLOYEE_DOCUMENT');
  assert.equal(EmployeeDocumentCategory.EMPLOYMENT_AGREEMENT, 'EMPLOYMENT_AGREEMENT');
  assert.equal(AgeingBand.OVERDUE, 'OVERDUE');
});
