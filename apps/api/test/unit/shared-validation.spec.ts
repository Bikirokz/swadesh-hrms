import {
  createUserProfileSchema,
  emergencyContactSchema,
  Role,
} from '@hrms/shared';

describe('Shared user profile validation schema (Section 6.1)', () => {
  const base = {
    employee_code: ' emp042 ',
    name: 'Priya Das',
    email: 'PRIYA@Example.COM',
    phone: '9830012345',
    role: Role.EMPLOYEE,
    department_id: '11111111-1111-4111-8111-111111111111',
    primary_location_id: '22222222-2222-4222-8222-222222222222',
    date_of_joining: '2026-02-01',
  };

  it('normalizes employee code, email, and 10-digit Indian phone', () => {
    const parsed = createUserProfileSchema.parse(base);
    expect(parsed.employee_code).toBe('EMP042');
    expect(parsed.email).toBe('priya@example.com');
    expect(parsed.phone).toBe('+919830012345');
  });

  it('rejects missing email and phone together', () => {
    const res = createUserProfileSchema.safeParse({
      ...base,
      email: null,
      phone: null,
    });
    expect(res.success).toBe(false);
  });

  it('rejects exit date before joining date', () => {
    const res = createUserProfileSchema.safeParse({
      ...base,
      date_of_exit: '2026-01-31',
    });
    expect(res.success).toBe(false);
  });

  it('validates emergency contact schema independently', () => {
    const ec = emergencyContactSchema.parse({
      emergency_contact_name: 'Suman Das',
      emergency_contact_phone: '9830098300',
      emergency_contact_relation: 'Father',
    });
    expect(ec.emergency_contact_phone).toBe('+919830098300');
  });
});
