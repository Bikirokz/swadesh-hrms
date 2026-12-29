import { AttendanceStatus } from '@prisma/client';
import {
  amountPaiseToIndianWords,
  computeItemTotals,
  computePaidDayUnitsForDate,
  computePostLockPaidDaysAmount,
  dayUnitsToDecimalStr,
  decimalToDayUnits,
  formatInrFromPaise,
  prorateComponentPaise,
  roundHalfUpDiv,
  validateBankForPayout,
} from '../../src/payroll/payroll-calc.util.js';
import { DefaultCsvBankFormatAdapter } from '../../src/payroll/bank-format.adapter.js';
import {
  escapeHtml,
  renderPayslipHtml,
} from '../../src/payslip/payslip-template.util.js';

describe('Phase 6 Payroll Calculation Engine (docs/payroll-examples.md)', () => {
  it('roundHalfUpDiv performs symmetric half-away-from-zero BigInt rounding', () => {
    expect(roundHalfUpDiv(1n, 2n)).toBe(1n);
    expect(roundHalfUpDiv(3n, 2n)).toBe(2n);
    expect(roundHalfUpDiv(-1n, 2n)).toBe(-1n);
    expect(roundHalfUpDiv(-3n, 2n)).toBe(-2n);
    expect(roundHalfUpDiv(2n, 3n)).toBe(1n);
    expect(roundHalfUpDiv(1n, 3n)).toBe(0n);
    expect(roundHalfUpDiv(0n, 30n)).toBe(0n);
  });

  it('parses decimal day fractions strictly into hundredths', () => {
    expect(decimalToDayUnits('1.00')).toBe(100);
    expect(decimalToDayUnits('-0.50')).toBe(-50);
    expect(decimalToDayUnits('14.5')).toBe(1450);
    expect(dayUnitsToDecimalStr(1450)).toBe('14.50');
    expect(dayUnitsToDecimalStr(-50)).toBe('-0.50');
    expect(() => decimalToDayUnits('1.234')).toThrow();
  });

  it('Example 1: Mid-month joiner reproduces exact paise (Apr 2026)', () => {
    const basic = prorateComponentPaise(3_000_000n, 1400, 30);
    const hra = prorateComponentPaise(1_500_000n, 1400, 30);
    const special = prorateComponentPaise(500_000n, 1400, 30);
    expect(basic).toBe(1_400_000n);
    expect(hra).toBe(700_000n);
    expect(special).toBe(233_333n);

    const totals = computeItemTotals({
      earningsPaise: basic + hra + special,
      earningAdjustmentsPaise: 0n,
      postLockPaidDaysAdjustmentsPaise: 0n,
      deductionsPaise: 300_000n,
      deductionAdjustmentsPaise: 0n,
      reimbursementsAddedPaise: 0n,
    });
    expect(totals.grossPaise).toBe(2_333_333n);
    expect(totals.totalDeductionsPaise).toBe(300_000n);
    expect(totals.netPayPaise).toBe(2_033_333n);
  });

  it('Example 2: Leaver deactivated after last working day reproduces exact paise', () => {
    const basic = prorateComponentPaise(2_500_000n, 2000, 30);
    const hra = prorateComponentPaise(1_000_000n, 2000, 30);
    const other = prorateComponentPaise(500_000n, 2000, 30);
    expect(basic).toBe(1_666_667n);
    expect(hra).toBe(666_667n);
    expect(other).toBe(333_333n);

    const totals = computeItemTotals({
      earningsPaise: basic + hra + other,
      earningAdjustmentsPaise: 0n,
      postLockPaidDaysAdjustmentsPaise: 0n,
      deductionsPaise: 200_000n,
      deductionAdjustmentsPaise: 0n,
      reimbursementsAddedPaise: 0n,
    });
    expect(totals.grossPaise).toBe(2_666_667n);
    expect(totals.netPayPaise).toBe(2_466_667n);
  });

  it('Example 3: Half-day attendance + paid half-day leave = 1.00 capped', () => {
    expect(
      computePaidDayUnitsForDate({
        attendanceStatus: AttendanceStatus.HALF_DAY,
        hasApprovedPaidFullDayLeave: false,
        hasApprovedPaidHalfDayLeave: true,
      }),
    ).toBe(100);
    expect(
      computePaidDayUnitsForDate({
        attendanceStatus: AttendanceStatus.HALF_DAY,
        hasApprovedPaidFullDayLeave: false,
        hasApprovedPaidHalfDayLeave: false,
      }),
    ).toBe(50);
    expect(
      computePaidDayUnitsForDate({
        attendanceStatus: AttendanceStatus.WEEKOFF,
        hasApprovedPaidFullDayLeave: false,
        hasApprovedPaidHalfDayLeave: false,
      }),
    ).toBe(100);
    expect(prorateComponentPaise(3_100_000n, 3050, 31)).toBe(3_050_000n);
  });

  it('Example 4: Unpaid leave (LOP) counts 0 paid days', () => {
    expect(
      computePaidDayUnitsForDate({
        attendanceStatus: AttendanceStatus.LEAVE,
        hasApprovedPaidFullDayLeave: false,
        hasApprovedPaidHalfDayLeave: false,
      }),
    ).toBe(0);
    expect(
      computePaidDayUnitsForDate({
        attendanceStatus: AttendanceStatus.LEAVE,
        hasApprovedPaidFullDayLeave: true,
        hasApprovedPaidHalfDayLeave: false,
      }),
    ).toBe(100);
    const basic = prorateComponentPaise(3_100_000n, 2700, 31);
    const hra = prorateComponentPaise(1_550_000n, 2700, 31);
    expect(basic + hra).toBe(4_050_000n);
    expect(basic + hra - 200_000n).toBe(3_850_000n);
  });

  it('Example 5: OQ-12 Option A post-lock PAID_DAYS carry-forward uses source snapshot', () => {
    const plusOne = computePostLockPaidDaysAmount({
      sourceMonthlyEarningsPaise: 5_000_000n,
      sourceCalendarDays: 30,
      paidDaysDeltaUnits: 100,
    });
    expect(plusOne).toBe(166_667n);

    const mayTotals = computeItemTotals({
      earningsPaise: 6_000_000n,
      earningAdjustmentsPaise: 0n,
      postLockPaidDaysAdjustmentsPaise: plusOne,
      deductionsPaise: 200_000n,
      deductionAdjustmentsPaise: 0n,
      reimbursementsAddedPaise: 0n,
    });
    expect(mayTotals.grossPaise).toBe(6_166_667n);
    expect(mayTotals.netPayPaise).toBe(5_966_667n);
    expect(mayTotals.adjustmentsTotalPaise).toBe(166_667n);

    const minusHalf = computePostLockPaidDaysAmount({
      sourceMonthlyEarningsPaise: 5_000_000n,
      sourceCalendarDays: 30,
      paidDaysDeltaUnits: -50,
    });
    expect(minusHalf).toBe(-83_333n);
  });

  it('Example 6: Reimbursement attached at lock adds to net_pay', () => {
    const totals = computeItemTotals({
      earningsPaise: 4_050_000n,
      earningAdjustmentsPaise: 0n,
      postLockPaidDaysAdjustmentsPaise: 0n,
      deductionsPaise: 200_000n,
      deductionAdjustmentsPaise: 0n,
      reimbursementsAddedPaise: 125_000n,
    });
    expect(totals.netPayPaise).toBe(3_975_000n);
  });

  it('validates bank payout fields and excludes negative/zero net pay', () => {
    expect(
      validateBankForPayout({
        bankAccountNo: '123456789012',
        bankIfsc: 'HDFC0001234',
        bankAccountName: 'Ravi Kumar',
        netPayPaise: 100n,
      }),
    ).toEqual([]);

    expect(
      validateBankForPayout({
        bankAccountNo: '',
        bankIfsc: 'BADIFSC',
        bankAccountName: '',
        netPayPaise: -500n,
      }),
    ).toEqual([
      'MISSING_BANK_ACCOUNT',
      'INVALID_IFSC',
      'MISSING_BENEFICIARY_NAME',
      'NEGATIVE_NET_PAY',
    ]);
  });

  it('formats INR figures and words and neutralises CSV formula injection in payout sheet', () => {
    expect(formatInrFromPaise(12_345_678n)).toBe('₹ 1,23,456.78');
    expect(amountPaiseToIndianWords(2_033_333n)).toBe(
      'Rupees Twenty Thousand Three Hundred Thirty Three and Thirty Three Paise Only',
    );
    expect(amountPaiseToIndianWords(4_050_000n)).toBe(
      'Rupees Forty Thousand Five Hundred Only',
    );

    const adapter = new DefaultCsvBankFormatAdapter();
    const csv = adapter
      .render([
        {
          employeeCode: 'EMP001',
          beneficiaryName: '=CMD|calc',
          accountNumber: '123456789012',
          ifsc: 'HDFC0001234',
          amountPaise: 3_975_000n,
          paymentMode: 'NEFT',
          employeeEmail: 'emp@example.com',
          year: 2026,
          month: 4,
        },
      ])
      .toString('utf8');
    expect(csv).toContain("'=CMD|calc");
    expect(csv).toContain('39750.00');
    expect(csv).toContain('Salary Apr-2026');
  });

  it('escapes untrusted HTML inside payslip template (ADR-0007)', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
    const html = renderPayslipHtml({
      payslipNo: 'PS-202604-EMP001',
      companyName: 'Swadesh HRMS',
      year: 2026,
      month: 4,
      employeeCode: 'EMP001',
      employeeName: '<img src=x onerror=alert(1)>',
      departmentName: 'Eng & Ops',
      designation: 'Developer',
      dateOfJoining: '2026-01-01',
      bankAccountMasked: '********9012',
      bankIfsc: 'HDFC0001234',
      paidDays: '30.00',
      lopDays: '0.00',
      calendarDays: 30,
      earningsLines: [{ label: 'Basic', amountPaise: 3_000_000 }],
      deductionLines: [{ label: 'PF', amountPaise: 180_000 }],
      reimbursementsAddedPaise: 0,
      grossPaise: 3_000_000,
      totalDeductionsPaise: 180_000,
      netPayPaise: 2_820_000,
      paymentStatus: 'PAID',
      utr: 'UTR123',
      publishedAtLabel: '2026-04-30',
    });
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('http://');
    expect(html).not.toContain('https://');
  });
});
