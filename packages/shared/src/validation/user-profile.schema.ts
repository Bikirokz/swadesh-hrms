import { z } from 'zod';
import { Role, WeekDay } from '../enums/index.js';

export const EMPLOYEE_CODE_REGEX = /^[A-Z0-9][A-Z0-9_-]{2,19}$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const E164_PHONE_REGEX = /^\+[1-9]\d{6,14}$/;
export const INDIAN_10_DIGIT_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes phone input to E.164. A 10-digit Indian mobile number gets +91.
 */
export function normalizePhoneToE164(raw: string): string {
  const cleaned = raw.trim().replace(/[\s()-]/g, '');
  if (INDIAN_10_DIGIT_MOBILE_REGEX.test(cleaned)) {
    return `+91${cleaned}`;
  }
  return cleaned;
}

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : (v ?? null)));

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhoneToE164)
  .refine((v) => E164_PHONE_REGEX.test(v), {
    message: 'Phone must be a valid E.164 number or 10-digit Indian mobile',
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Invalid email address')
  .max(255);

export const isoDateSchema = z
  .string()
  .trim()
  .regex(ISO_DATE_REGEX, 'Date must be in YYYY-MM-DD format');

export const employeeCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    EMPLOYEE_CODE_REGEX,
    'Employee code must be 3-20 uppercase alphanumeric characters, hyphens or underscores, starting with alphanumeric',
  );

export const emergencyContactSchema = z.object({
  emergency_contact_name: optionalTrimmedString(100),
  emergency_contact_phone: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : (v ?? null)))
    .refine((v) => v === null || E164_PHONE_REGEX.test(normalizePhoneToE164(v)), {
      message: 'Emergency contact phone must be valid E.164 or 10-digit Indian mobile',
    })
    .transform((v) => (v === null ? null : normalizePhoneToE164(v))),
  emergency_contact_relation: optionalTrimmedString(50),
});

export const createUserProfileSchema = z
  .object({
    employee_code: employeeCodeSchema,
    name: z.string().trim().min(1, 'Name is required').max(100),
    email: emailSchema.optional().nullable().or(z.literal('').transform(() => null)),
    phone: phoneSchema.optional().nullable().or(z.literal('').transform(() => null)),
    role: z.nativeEnum(Role),
    manager_id: z.string().uuid().optional().nullable(),
    department_id: z.string().uuid(),
    designation: optionalTrimmedString(100),
    primary_location_id: z.string().uuid(),
    date_of_joining: isoDateSchema,
    date_of_exit: isoDateSchema.optional().nullable(),
    default_weekly_off_day: z.nativeEnum(WeekDay).optional().nullable(),
    emergency_contact_name: emergencyContactSchema.shape.emergency_contact_name,
    emergency_contact_phone: emergencyContactSchema.shape.emergency_contact_phone,
    emergency_contact_relation: emergencyContactSchema.shape.emergency_contact_relation,
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['email'],
        message: 'At least one of email or phone is required',
      });
    }
    if (data.date_of_exit && data.date_of_exit < data.date_of_joining) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['date_of_exit'],
        message: 'date_of_exit must be on or after date_of_joining',
      });
    }
  });

export type CreateUserProfileInput = z.infer<typeof createUserProfileSchema>;
export type EmergencyContactInput = z.infer<typeof emergencyContactSchema>;
