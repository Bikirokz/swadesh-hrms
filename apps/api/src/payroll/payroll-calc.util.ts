import { AttendanceStatus } from '@prisma/client';
import {
  paiseToExactDecimal,
  toSafePaise,
} from '../reimbursement/reimbursement.util.js';

export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export interface AllowanceLine {
  name: string;
  amountPaise: number;
}

export interface DeductionLine {
  name: string;
  amountPaise: number;
}

export interface SalarySnapshot {
  structureId: string;
  effectiveFrom: string;
  basicPaise: number;
  hraPaise: number;
  otherAllowances: AllowanceLine[];
  pfApplicable: boolean;
  esiApplicable: boolean;
  ptApplicable: boolean;
  pfMonthlyPaise: number;
  esiMonthlyPaise: number;
  ptMonthlyPaise: number;
  tdsMonthlyPaise: number;
}

export interface ComputedPayrollEarnings {
  basicPaise: number;
  hraPaise: number;
  otherAllowances: AllowanceLine[];
  earningAdjustmentsPaise: number;
  postLockPaidDaysAdjustmentsPaise: number;
  adjustmentDetails: Array<{
    id: string;
    kind: string;
    sourceRunId: string | null;
    paidDaysDelta: string | null;
    amountPaise: number;
    reason: string;
  }>;
}

export interface ComputedPayrollDeductions {
  pfPaise: number;
  esiPaise: number;
  ptPaise: number;
  tdsPaise: number;
  otherDeductions: DeductionLine[];
  deductionAdjustmentsPaise: number;
}

/**
 * Symmetric round-half-away-from-zero division using exact BigInt arithmetic.
 * Never uses floating-point math.
 */
export function roundHalfUpDiv(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) {
    throw new Error('Denominator must be positive');
  }
  const neg = numerator < 0n;
  const absNum = neg ? -numerator : numerator;
  const quotient = absNum / denominator;
  const remainder = absNum % denominator;
  const rounded = remainder * 2n >= denominator ? quotient + 1n : quotient;
  return neg && rounded !== 0n ? -rounded : rounded;
}

/**
 * Parses a signed decimal day value (at most 2 decimal places) into exact integer hundredths
 * ("day units"): 1.00 -> 100, -0.50 -> -50, 14.5 -> 1450.
 */
export function decimalToDayUnits(
  val: string | number | { toString(): string },
): number {
  const raw = typeof val === 'string' ? val.trim() : val.toString().trim();
  const match = /^([+-]?)(\d+)(?:\.(\d{1,2}))?$/.exec(raw);
  if (!match) {
    throw new Error(`Invalid day fraction (max 2 decimals): ${raw}`);
  }
  const sign = match[1] === '-' ? -1 : 1;
  const whole = Number(match[2]);
  const fracStr = (match[3] ?? '').padEnd(2, '0');
  const frac = Number(fracStr);
  const units = sign * (whole * 100 + frac);
  if (!Number.isSafeInteger(units)) {
    throw new Error(`Day fraction overflow: ${raw}`);
  }
  return units;
}

export function dayUnitsToDecimalStr(units: number): string {
  const sign = units < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(units));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${sign}${whole}.${frac}`;
}

/**
 * Exact Section 7.5 paid-day table in integer hundredths (1.00 = 100, 0.50 = 50, 0 = 0).
 * Never returns > 100. Calendar classification wins over punches.
 */
export function computePaidDayUnitsForDate(params: {
  attendanceStatus: AttendanceStatus | null;
  hasApprovedPaidFullDayLeave: boolean;
  hasApprovedPaidHalfDayLeave: boolean;
}): number {
  const { attendanceStatus, hasApprovedPaidFullDayLeave, hasApprovedPaidHalfDayLeave } = params;
  if (!attendanceStatus || attendanceStatus === AttendanceStatus.ABSENT) {
    return 0;
  }
  if (
    attendanceStatus === AttendanceStatus.PRESENT ||
    attendanceStatus === AttendanceStatus.WEEKOFF ||
    attendanceStatus === AttendanceStatus.HOLIDAY
  ) {
    return 100;
  }
  if (attendanceStatus === AttendanceStatus.LEAVE) {
    return hasApprovedPaidFullDayLeave ? 100 : 0;
  }
  if (attendanceStatus === AttendanceStatus.HALF_DAY) {
    return hasApprovedPaidHalfDayLeave ? 100 : 50;
  }
  return 0;
}

export function getSnapshotMonthlyEarningsPaise(snapshot: SalarySnapshot): bigint {
  let total = BigInt(snapshot.basicPaise) + BigInt(snapshot.hraPaise);
  for (const a of snapshot.otherAllowances ?? []) {
    total += BigInt(a.amountPaise);
  }
  return total;
}

/**
 * Prorates a single monthly earning component in integer paise:
 * round_half_up(monthlyPaise * paidDays / calendarDays)
 */
export function prorateComponentPaise(
  monthlyPaise: bigint,
  paidDayUnits: number,
  calendarDays: number,
): bigint {
  if (calendarDays <= 0) {
    throw new Error('calendarDays must be positive');
  }
  return roundHalfUpDiv(
    monthlyPaise * BigInt(paidDayUnits),
    BigInt(calendarDays) * 100n,
  );
}

/**
 * OQ-12 Option A (DECIDED 2026-12-29):
 * Post-lock PAID_DAYS carry-forward valuation from locked source snapshot & source calendar days.
 * amount = round_half_up((sourceMonthlyEarningsPaise / sourceCalendarDays) * paidDaysDelta)
 */
export function computePostLockPaidDaysAmount(params: {
  sourceMonthlyEarningsPaise: bigint;
  sourceCalendarDays: number;
  paidDaysDeltaUnits: number;
}): bigint {
  if (params.sourceCalendarDays <= 0) {
    throw new Error('sourceCalendarDays must be positive');
  }
  return roundHalfUpDiv(
    params.sourceMonthlyEarningsPaise * BigInt(params.paidDaysDeltaUnits),
    BigInt(params.sourceCalendarDays) * 100n,
  );
}

/**
 * Computes exact payroll item totals per Section 7.5 clarification 2 & Section 15 item 9:
 * net_pay = gross - total_deductions + reimbursements_added
 */
export function computeItemTotals(params: {
  earningsPaise: bigint;
  earningAdjustmentsPaise: bigint;
  postLockPaidDaysAdjustmentsPaise: bigint;
  deductionsPaise: bigint;
  deductionAdjustmentsPaise: bigint;
  reimbursementsAddedPaise: bigint;
}): {
  grossPaise: bigint;
  totalDeductionsPaise: bigint;
  adjustmentsTotalPaise: bigint;
  netPayPaise: bigint;
} {
  const grossPaise =
    params.earningsPaise +
    params.earningAdjustmentsPaise +
    params.postLockPaidDaysAdjustmentsPaise;
  const totalDeductionsPaise =
    params.deductionsPaise + params.deductionAdjustmentsPaise;
  const adjustmentsTotalPaise =
    params.earningAdjustmentsPaise +
    params.postLockPaidDaysAdjustmentsPaise -
    params.deductionAdjustmentsPaise;
  const netPayPaise =
    grossPaise - totalDeductionsPaise + params.reimbursementsAddedPaise;
  return {
    grossPaise,
    totalDeductionsPaise,
    adjustmentsTotalPaise,
    netPayPaise,
  };
}

export function validateBankForPayout(params: {
  bankAccountNo: string | null | undefined;
  bankIfsc: string | null | undefined;
  bankAccountName: string | null | undefined;
  netPayPaise: bigint;
}): string[] {
  const issues: string[] = [];
  const acct = (params.bankAccountNo ?? '').trim();
  const ifsc = (params.bankIfsc ?? '').trim().toUpperCase();
  const name = (params.bankAccountName ?? '').trim();

  if (!acct) {
    issues.push('MISSING_BANK_ACCOUNT');
  } else if (!/^[0-9]{6,22}$/.test(acct)) {
    issues.push('INVALID_BANK_ACCOUNT');
  }
  if (!ifsc) {
    issues.push('MISSING_IFSC');
  } else if (!IFSC_REGEX.test(ifsc)) {
    issues.push('INVALID_IFSC');
  }
  if (!name) {
    issues.push('MISSING_BENEFICIARY_NAME');
  }
  if (params.netPayPaise <= 0n) {
    issues.push(params.netPayPaise < 0n ? 'NEGATIVE_NET_PAY' : 'ZERO_NET_PAY');
  }
  return issues;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? TENS[t] : `${TENS[t]} ${ONES[o]}`;
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h === 0) return twoDigitsToWords(rem);
  if (rem === 0) return `${ONES[h]} Hundred`;
  return `${ONES[h]} Hundred ${twoDigitsToWords(rem)}`;
}

function indianIntToWords(num: bigint): string {
  if (num === 0n) return 'Zero';
  const parts: string[] = [];
  let rem = num;
  const crores = rem / 10_000_000n;
  rem %= 10_000_000n;
  if (crores > 0n) {
    parts.push(`${indianIntToWords(crores)} Crore`);
  }
  const lakhs = Number(rem / 100_000n);
  rem %= 100_000n;
  if (lakhs > 0) {
    parts.push(`${twoDigitsToWords(lakhs)} Lakh`);
  }
  const thousands = Number(rem / 1_000n);
  rem %= 1_000n;
  if (thousands > 0) {
    parts.push(`${twoDigitsToWords(thousands)} Thousand`);
  }
  const rest = Number(rem);
  if (rest > 0) {
    parts.push(threeDigitsToWords(rest));
  }
  return parts.join(' ').trim();
}

export function amountPaiseToIndianWords(paise: bigint | number): string {
  const b = typeof paise === 'bigint' ? paise : BigInt(paise);
  const neg = b < 0n;
  const abs = neg ? -b : b;
  const rupees = abs / 100n;
  const sub = Number(abs % 100n);
  const prefix = neg ? 'Minus ' : '';
  if (sub === 0) {
    return `${prefix}Rupees ${indianIntToWords(rupees)} Only`;
  }
  return `${prefix}Rupees ${indianIntToWords(rupees)} and ${twoDigitsToWords(sub)} Paise Only`;
}

export function formatInrFromPaise(paise: bigint | number): string {
  const b = typeof paise === 'bigint' ? paise : BigInt(paise);
  const neg = b < 0n;
  const abs = neg ? -b : b;
  const rupees = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const lastThree = rupees.slice(-3);
  const rest = rupees.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`
    : lastThree;
  return `${neg ? '-' : ''}₹ ${grouped}.${frac}`;
}

export function parseSalarySnapshotJson(raw: unknown): SalarySnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.basicPaise !== 'number' && typeof o.basicPaise !== 'string') {
    return null;
  }
  if (typeof o.hraPaise !== 'number' && typeof o.hraPaise !== 'string') {
    return null;
  }
  const otherRaw = Array.isArray(o.otherAllowances) ? o.otherAllowances : [];
  const otherAllowances: AllowanceLine[] = otherRaw.map((item) => {
    const x = (item ?? {}) as Record<string, unknown>;
    return {
      name: String(x.name ?? ''),
      amountPaise: toSafePaise(x.amountPaise as number | string | null | undefined),
    };
  });
  return {
    structureId: String(o.structureId ?? ''),
    effectiveFrom: String(o.effectiveFrom ?? ''),
    basicPaise: toSafePaise(o.basicPaise as number | string),
    hraPaise: toSafePaise(o.hraPaise as number | string),
    otherAllowances,
    pfApplicable: Boolean(o.pfApplicable),
    esiApplicable: Boolean(o.esiApplicable),
    ptApplicable: Boolean(o.ptApplicable),
    pfMonthlyPaise: toSafePaise(o.pfMonthlyPaise as number | string | undefined),
    esiMonthlyPaise: toSafePaise(o.esiMonthlyPaise as number | string | undefined),
    ptMonthlyPaise: toSafePaise(o.ptMonthlyPaise as number | string | undefined),
    tdsMonthlyPaise: toSafePaise(o.tdsMonthlyPaise as number | string | undefined),
  };
}

export function formatMonthShortYear(year: number, month: number): string {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[month - 1] ?? 'Jan'}-${year}`;
}

export { paiseToExactDecimal, toSafePaise };
