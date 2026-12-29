import { InternalServerErrorException } from '@nestjs/common';
import { ReimbursementStatus } from '@prisma/client';

const MIN_SAFE_BIGINT = BigInt(Number.MIN_SAFE_INTEGER);
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * Safely converts integer paise (BigInt | number | string) to a JS safe integer.
 * Throws rather than silently losing floating-point precision.
 */
export function toSafePaise(
  val: bigint | number | string | null | undefined,
): number {
  if (val === null || val === undefined) return 0;
  const b = typeof val === 'bigint' ? val : BigInt(val);
  if (b < MIN_SAFE_BIGINT || b > MAX_SAFE_BIGINT) {
    throw new InternalServerErrorException(
      'Monetary value exceeds JavaScript safe integer range',
    );
  }
  const n = Number(b);
  if (!Number.isSafeInteger(n)) {
    throw new InternalServerErrorException(
      'Monetary value is not a safe integer',
    );
  }
  return n;
}

export function formatClaimNo(yearMonth: string, seq: number): string {
  return `RB-${yearMonth}-${String(seq).padStart(4, '0')}`;
}

export type PaymentRouteValue = 'manual' | 'payroll' | 'unpaid';

/**
 * Strict payment-route classification:
 * - 'payroll': attached to a payroll item (payroll_item_id IS NOT NULL)
 * - 'manual': manually marked PAID (status === PAID && payroll_item_id IS NULL)
 * - 'unpaid': not yet paid and not attached to payroll
 */
export function classifyPaymentRoute(
  status: ReimbursementStatus,
  payrollItemId: string | null,
): PaymentRouteValue {
  if (payrollItemId !== null) return 'payroll';
  if (status === ReimbursementStatus.PAID) return 'manual';
  return 'unpaid';
}

/**
 * Formats integer paise exactly as Indian Rupee decimal string (e.g., 12345678 -> "123456.78")
 * without floating-point arithmetic.
 */
export function paiseToExactDecimal(paise: bigint | number): string {
  const b = typeof paise === 'bigint' ? paise : BigInt(paise);
  const sign = b < 0n ? '-' : '';
  const abs = b < 0n ? -b : b;
  const rupees = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${sign}${rupees.toString()}.${frac}`;
}

export function validateReductionAmount(
  originalAmount: bigint,
  approvedAmount: bigint,
  remark: string | undefined,
): string | null {
  if (approvedAmount < 0n || approvedAmount > originalAmount) {
    return 'approved_amount must be between 0 and original_amount';
  }
  if (approvedAmount < originalAmount && (!remark || !remark.trim())) {
    return 'approval_remark is mandatory when reducing approved_amount';
  }
  return null;
}
