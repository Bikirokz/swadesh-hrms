import { WeekDay } from '@prisma/client';
import {
  getBaselineOffDateInWeek,
  getMondayWeekStart,
  isDateInWeek,
  isNoticeSatisfied,
} from '../../src/weekoff/weekoff.util.js';

describe('Phase 4 unit: week-off swap utilities', () => {
  it('computes ISO Mon–Sun week start including Sunday edge case', () => {
    // 2026-12-21 is Monday, 2026-12-27 is Sunday
    expect(getMondayWeekStart('2026-12-21')).toBe('2026-12-21');
    expect(getMondayWeekStart('2026-12-22')).toBe('2026-12-21');
    expect(getMondayWeekStart('2026-12-26')).toBe('2026-12-21');
    expect(getMondayWeekStart('2026-12-27')).toBe('2026-12-21');
    expect(getMondayWeekStart('2026-12-28')).toBe('2026-12-28');
  });

  it('computes baseline off date inside a Mon–Sun week', () => {
    expect(getBaselineOffDateInWeek('2026-12-21', WeekDay.MONDAY)).toBe(
      '2026-12-21',
    );
    expect(getBaselineOffDateInWeek('2026-12-21', WeekDay.WEDNESDAY)).toBe(
      '2026-12-23',
    );
    expect(getBaselineOffDateInWeek('2026-12-21', WeekDay.SUNDAY)).toBe(
      '2026-12-27',
    );
  });

  it('checks same-week membership and notice period boundary', () => {
    expect(isDateInWeek('2026-12-21', '2026-12-21')).toBe(true);
    expect(isDateInWeek('2026-12-27', '2026-12-21')).toBe(true);
    expect(isDateInWeek('2026-12-28', '2026-12-21')).toBe(false);
    expect(isDateInWeek('2026-12-20', '2026-12-21')).toBe(false);

    expect(isNoticeSatisfied('2026-12-22', '2026-12-22', 1)).toBe(false);
    expect(isNoticeSatisfied('2026-12-23', '2026-12-22', 1)).toBe(true);
    expect(isNoticeSatisfied('2026-12-22', '2026-12-22', 0)).toBe(true);
    expect(isNoticeSatisfied('2026-12-23', '2026-12-22', 2)).toBe(false);
    expect(isNoticeSatisfied('2026-12-24', '2026-12-22', 2)).toBe(true);
  });
});
