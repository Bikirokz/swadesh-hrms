import {
  classifyTodayBucket,
  enumerateCalendarMonths,
  shiftMonthStr,
} from '../../src/reports/hr-dashboard.service.js';

describe('Phase 7 HR Dashboard Bucket Precedence & Date Helpers', () => {
  it('enforces strict mutually exclusive Section 7.6 Today bucket precedence', () => {
    // 1. Holiday or week-off always wins even if employee punched or has leave
    expect(
      classifyTodayBucket({
        isHolidayOrWeekoff: true,
        hasApprovedFullDayLeave: true,
        hasCheckedInToday: true,
        hasApprovedHalfDayLeave: true,
      }),
    ).toBe('notWorkingToday');

    // 2. Full-day approved leave wins over punch
    expect(
      classifyTodayBucket({
        isHolidayOrWeekoff: false,
        hasApprovedFullDayLeave: true,
        hasCheckedInToday: true,
        hasApprovedHalfDayLeave: false,
      }),
    ).toBe('onLeave');

    // 3. Checked in wins over half-day leave
    expect(
      classifyTodayBucket({
        isHolidayOrWeekoff: false,
        hasApprovedFullDayLeave: false,
        hasCheckedInToday: true,
        hasApprovedHalfDayLeave: true,
      }),
    ).toBe('present');

    // 4. Half-day approved leave without punch -> onLeave
    expect(
      classifyTodayBucket({
        isHolidayOrWeekoff: false,
        hasApprovedFullDayLeave: false,
        hasCheckedInToday: false,
        hasApprovedHalfDayLeave: true,
      }),
    ).toBe('onLeave');

    // 5. Otherwise -> absent (not checked in)
    expect(
      classifyTodayBucket({
        isHolidayOrWeekoff: false,
        hasApprovedFullDayLeave: false,
        hasCheckedInToday: false,
        hasApprovedHalfDayLeave: false,
      }),
    ).toBe('absent');
  });

  it('enumerates and shifts calendar months accurately across year boundaries', () => {
    expect(shiftMonthStr('2026-02', -5)).toBe('2025-09');
    expect(enumerateCalendarMonths('2025-11-15', '2026-02-10')).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
  });
});
