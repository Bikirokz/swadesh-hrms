import { AccrualFrequency, WeekDay } from '@prisma/client';
import {
  classifyAgeingBand,
  computeAgeing,
  formatPendingLabel,
} from '../../src/approvals/ageing.util.js';
import {
  calculateLeaveDaysAndAllocations,
  computeAvailableBalance,
  computeCarryForward,
  computeMonthlyAccrualCredit,
  computeProratedAnnualAccrual,
  computeUtilisationPct,
  shouldRunAccrualForMonth,
} from '../../src/leave/leave-calc.util.js';

describe('Phase 3 unit: ageing & leave calculations', () => {
  describe('Approval ageing boundaries (OQ-13: 2d/5d defaults)', () => {
    it('classifies 47h NORMAL, 48h AGEING, 120h OVERDUE', () => {
      expect(classifyAgeingBand(47, 2, 5)).toBe('NORMAL');
      expect(classifyAgeingBand(47.99, 2, 5)).toBe('NORMAL');
      expect(classifyAgeingBand(48, 2, 5)).toBe('AGEING');
      expect(classifyAgeingBand(119.99, 2, 5)).toBe('AGEING');
      expect(classifyAgeingBand(120, 2, 5)).toBe('OVERDUE');
      expect(classifyAgeingBand(200, 2, 5)).toBe('OVERDUE');
    });

    it('computes pendingAgeHours from activatedAt and totalAgeHours from submittedAt', () => {
      const now = new Date('2026-12-22T12:00:00.000Z');
      const submittedAt = new Date('2026-12-17T12:00:00.000Z'); // 120h ago
      const activatedAt = new Date('2026-12-20T12:00:00.000Z'); // 48h ago
      const res = computeAgeing({
        submittedAt,
        lastActionAt: activatedAt,
        activatedAt,
        warnDays: 2,
        overdueDays: 5,
        now,
      });
      expect(res.pendingAgeHours).toBe(48);
      expect(res.totalAgeHours).toBe(120);
      expect(res.ageingBand).toBe('AGEING');
    });

    it('formats pending labels accurately', () => {
      expect(formatPendingLabel('MANAGER', 'Rohan Mehta')).toBe(
        'Pending with Rohan Mehta',
      );
      expect(formatPendingLabel('HR')).toBe('Pending with HR');
      expect(formatPendingLabel('ADMIN')).toBe('Pending with Admin');
    });
  });

  describe('Leave day counting & cross-year allocation split', () => {
    it('splits 30 Dec 2026 - 2 Jan 2027 excluding 1 Jan holiday', () => {
      const calc = calculateLeaveDaysAndAllocations({
        fromDate: '2026-12-30',
        toDate: '2027-01-02',
        isHalfDay: false,
        holidayDates: new Set(['2027-01-01']),
        swappedWeekoffDates: new Set(),
        swappedOutBaselineDates: new Set(),
        userDefaultWeeklyOffDay: WeekDay.SUNDAY,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
      });
      // 30 Dec (Wed), 31 Dec (Thu), 1 Jan (Fri - holiday skipped), 2 Jan (Sat)
      expect(calc.totalDays).toBe(3);
      expect(calc.allocations).toEqual([
        { year: 2026, days: 2 },
        { year: 2027, days: 1 },
      ]);
    });

    it('respects baseline week-off and approved week-off swaps', () => {
      // 2026-12-27 is Sunday (baseline off), swapped out for 2026-12-28 (Monday)
      const calc = calculateLeaveDaysAndAllocations({
        fromDate: '2026-12-27',
        toDate: '2026-12-29',
        isHalfDay: false,
        holidayDates: new Set(),
        swappedWeekoffDates: new Set(['2026-12-28']),
        swappedOutBaselineDates: new Set(['2026-12-27']),
        userDefaultWeeklyOffDay: WeekDay.SUNDAY,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
      });
      // Sunday worked (1), Monday swapped off (0), Tuesday working (1)
      expect(calc.workingDates).toEqual(['2026-12-27', '2026-12-29']);
      expect(calc.totalDays).toBe(2);
    });

    it('calculates half-day leave as 0.5 on working day and 0 on holiday', () => {
      const ok = calculateLeaveDaysAndAllocations({
        fromDate: '2026-12-29',
        toDate: '2026-12-29',
        isHalfDay: true,
        holidayDates: new Set(),
        swappedWeekoffDates: new Set(),
        swappedOutBaselineDates: new Set(),
        userDefaultWeeklyOffDay: WeekDay.SUNDAY,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
      });
      expect(ok.totalDays).toBe(0.5);
      expect(ok.allocations).toEqual([{ year: 2026, days: 0.5 }]);

      const onHoliday = calculateLeaveDaysAndAllocations({
        fromDate: '2026-12-25',
        toDate: '2026-12-25',
        isHalfDay: true,
        holidayDates: new Set(['2026-12-25']),
        swappedWeekoffDates: new Set(),
        swappedOutBaselineDates: new Set(),
        userDefaultWeeklyOffDay: WeekDay.SUNDAY,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
      });
      expect(onHoliday.totalDays).toBe(0);
    });
  });

  describe('Accrual, carry-forward, balance & utilisation math', () => {
    it('applies 15th-of-month proration rule rounded to nearest 0.5', () => {
      // Joined 15 Jul 2026 -> Jul..Dec = 6 months -> 12 * 6/12 = 6
      expect(computeProratedAnnualAccrual(12, 2026, '2026-07-15')).toBe(6);
      // Joined 16 Jul 2026 -> Aug..Dec = 5 months -> 12 * 5/12 = 5
      expect(computeProratedAnnualAccrual(12, 2026, '2026-07-16')).toBe(5);
      // Joined 16 Jul 2026 with quota 10 -> 10 * 5/12 = 4.1667 -> 4.0
      expect(computeProratedAnnualAccrual(10, 2026, '2026-07-16')).toBe(4);
      // Previous year join gets full quota
      expect(computeProratedAnnualAccrual(12, 2026, '2025-11-20')).toBe(12);
      // Monthly credit respects 15th rule
      expect(computeMonthlyAccrualCredit(12, 2026, 7, '2026-07-15')).toBe(1);
      expect(computeMonthlyAccrualCredit(12, 2026, 7, '2026-07-16')).toBe(0);
      expect(computeMonthlyAccrualCredit(12, 2026, 8, '2026-07-16')).toBe(1);
      expect(shouldRunAccrualForMonth(AccrualFrequency.ANNUAL, 1)).toBe(true);
      expect(shouldRunAccrualForMonth(AccrualFrequency.ANNUAL, 2)).toBe(false);
      expect(shouldRunAccrualForMonth(AccrualFrequency.MONTHLY, 6)).toBe(true);
    });

    it('caps carry-forward and computes available & utilisation %', () => {
      expect(computeCarryForward(8, 5)).toBe(5);
      expect(computeCarryForward(3, 5)).toBe(3);
      expect(computeCarryForward(-2, 5)).toBe(0);

      expect(
        computeAvailableBalance({
          opening: 2,
          accrued: 12,
          adjusted: 1,
          used: 4,
          pending: 2,
        }),
      ).toBe(9);

      expect(
        computeUtilisationPct({ opening: 2, accrued: 12, adjusted: 1, used: 3 }),
      ).toBe(20);
      expect(
        computeUtilisationPct({ opening: 0, accrued: 0, adjusted: 0, used: 0 }),
      ).toBe(0);
    });
  });
});
