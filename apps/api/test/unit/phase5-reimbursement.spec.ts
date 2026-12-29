import { ReimbursementStatus } from '@prisma/client';
import {
  classifyPaymentRoute,
  formatClaimNo,
  paiseToExactDecimal,
  toSafePaise,
  validateReductionAmount,
} from '../../src/reimbursement/reimbursement.util.js';

describe('Phase 5 unit: reimbursement paise math & guards', () => {
  it('converts safe integer paise and rejects overflow', () => {
    expect(toSafePaise(0n)).toBe(0);
    expect(toSafePaise(125050n)).toBe(125050);
    expect(toSafePaise(null)).toBe(0);
    expect(() => toSafePaise(BigInt(Number.MAX_SAFE_INTEGER) + 1n)).toThrow();
  });

  it('formats claim numbers and exact decimal rupees without floats', () => {
    expect(formatClaimNo('202612', 1)).toBe('RB-202612-0001');
    expect(formatClaimNo('202612', 42)).toBe('RB-202612-0042');
    expect(paiseToExactDecimal(12345678n)).toBe('123456.78');
    expect(paiseToExactDecimal(5n)).toBe('0.05');
    expect(paiseToExactDecimal(0n)).toBe('0.00');
  });

  it('classifies payment routes strictly (never marks unpaid as manual)', () => {
    expect(classifyPaymentRoute(ReimbursementStatus.DRAFT, null)).toBe('unpaid');
    expect(classifyPaymentRoute(ReimbursementStatus.SUBMITTED, null)).toBe('unpaid');
    expect(classifyPaymentRoute(ReimbursementStatus.APPROVED, null)).toBe('unpaid');
    expect(classifyPaymentRoute(ReimbursementStatus.PAID, null)).toBe('manual');
    expect(classifyPaymentRoute(ReimbursementStatus.APPROVED, 'pi-1')).toBe('payroll');
    expect(classifyPaymentRoute(ReimbursementStatus.PAID, 'pi-1')).toBe('payroll');
  });

  it('validates approved-amount reduction remarks and bounds', () => {
    expect(validateReductionAmount(10000n, 10000n, undefined)).toBeNull();
    expect(validateReductionAmount(10000n, 10001n, 'over')).not.toBeNull();
    expect(validateReductionAmount(10000n, -1n, 'neg')).not.toBeNull();
    expect(validateReductionAmount(10000n, 8000n, '')).not.toBeNull();
    expect(validateReductionAmount(10000n, 8000n, 'Partial bill')).toBeNull();
  });
});
