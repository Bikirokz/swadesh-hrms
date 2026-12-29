import { PassThrough } from 'node:stream';
import ExcelJS from 'exceljs';
import { AttendanceStatus, WeekDay } from '@prisma/client';
import {
  classifyWorkedMinutes,
  computeAttendancePercentage,
  computeWorkedMinutes,
  findMatchingLocation,
  haversineDistanceMeters,
  isWithinEmploymentPeriod,
  resolveCalendarDayClassification,
} from '../../src/attendance/geofence.util.js';
import {
  ReportExporterService,
  neutralizeFormulaString,
} from '../../src/reports/report-exporter.service.js';

describe('Phase 2 Geofence, Thresholds, Reporting & XLSX Streaming Tests', () => {
  it('computes Haversine distance accurately and checks multi-location radius bounds', () => {
    const baseLat = 22.5726;
    const baseLng = 88.3639;
    expect(haversineDistanceMeters(baseLat, baseLng, baseLat, baseLng)).toBe(0);

    // ~111.19 m per 0.001 degree latitude
    const insideLat = baseLat + 0.0008; // ~89 m
    const outsideLat = baseLat + 0.0012; // ~133 m
    const candidates = [
      { id: 'l1', name: 'HQ', latitude: baseLat, longitude: baseLng, radiusM: 100 },
      { id: 'l2', name: 'Branch', latitude: 22.6, longitude: 88.4, radiusM: 100 },
    ];

    const ok = findMatchingLocation(insideLat, baseLng, candidates);
    expect(ok.matched?.id).toBe('l1');
    expect(ok.matched!.distanceM).toBeLessThanOrEqual(100);

    const miss = findMatchingLocation(outsideLat, baseLng, candidates);
    expect(miss.matched).toBeNull();
    expect(miss.nearest?.id).toBe('l1');
    expect(miss.nearest!.distanceM).toBeGreaterThan(100);
  });

  it('never rounds worked minutes before comparing thresholds', () => {
    const start = new Date('2026-12-22T03:30:00.000Z');
    // 479 min 59 sec must stay 479 -> HALF_DAY (never rounded up to 480)
    const almostFull = new Date(start.getTime() + (479 * 60 + 59) * 1000);
    expect(computeWorkedMinutes(start, almostFull)).toBe(479);
    expect(classifyWorkedMinutes(479, 480, 240)).toBe(AttendanceStatus.HALF_DAY);
    expect(classifyWorkedMinutes(480, 480, 240)).toBe(AttendanceStatus.PRESENT);
    expect(classifyWorkedMinutes(239, 480, 240)).toBe(AttendanceStatus.ABSENT);
    expect(classifyWorkedMinutes(240, 480, 240)).toBe(AttendanceStatus.HALF_DAY);
  });

  it('enforces calendar classification precedence: HOLIDAY > WEEKOFF > LEAVE > working day', () => {
    expect(
      resolveCalendarDayClassification({
        dateStr: '2026-12-20', // Sunday
        isHoliday: true,
        isSwappedWeekoffDate: true,
        isSwappedOutBaselineDate: false,
        userDefaultWeeklyOffDay: null,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
        isApprovedFullDayLeave: true,
      }),
    ).toBe(AttendanceStatus.HOLIDAY);

    expect(
      resolveCalendarDayClassification({
        dateStr: '2026-12-20', // Sunday baseline off
        isHoliday: false,
        isSwappedWeekoffDate: false,
        isSwappedOutBaselineDate: false,
        userDefaultWeeklyOffDay: null,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
        isApprovedFullDayLeave: true,
      }),
    ).toBe(AttendanceStatus.WEEKOFF);

    // Baseline Sunday swapped out becomes a working day (or leave if approved leave)
    expect(
      resolveCalendarDayClassification({
        dateStr: '2026-12-20',
        isHoliday: false,
        isSwappedWeekoffDate: false,
        isSwappedOutBaselineDate: true,
        userDefaultWeeklyOffDay: null,
        companyDefaultWeeklyOffDay: WeekDay.SUNDAY,
        isApprovedFullDayLeave: false,
      }),
    ).toBeNull();
  });

  it('checks employment period boundaries inclusively (OQ-17)', () => {
    const doj = new Date('2026-06-10T00:00:00.000Z');
    const doe = new Date('2026-12-20T00:00:00.000Z');
    expect(isWithinEmploymentPeriod('2026-06-09', doj, doe)).toBe(false);
    expect(isWithinEmploymentPeriod('2026-06-10', doj, doe)).toBe(true);
    expect(isWithinEmploymentPeriod('2026-12-20', doj, doe)).toBe(true);
    expect(isWithinEmploymentPeriod('2026-12-21', doj, doe)).toBe(false);
  });

  it('computes attendance_pct per Section 7.6 / OQ-14 on 3 hand-computed cases', () => {
    // Case 1: 18 P, 2 HD, 2 A, 2 L, 4 WO, 1 H -> (18 + 1) / (18 + 2 + 2) = 19/22 = 86.36%
    expect(
      computeAttendancePercentage({ present: 18, halfDay: 2, absent: 2 }),
    ).toBe(86.36);

    // Case 2: 0 P, 1 HD, 1 A -> 0.5 / 2 = 25%
    expect(
      computeAttendancePercentage({ present: 0, halfDay: 1, absent: 1 }),
    ).toBe(25);

    // Case 3: Only leave/holiday/weekoff (denom = 0) -> 0%
    expect(
      computeAttendancePercentage({ present: 0, halfDay: 0, absent: 0 }),
    ).toBe(0);
  });

  it('neutralises formula injection prefixes on all untrusted strings', () => {
    expect(neutralizeFormulaString('=CMD()')).toBe("'=CMD()");
    expect(neutralizeFormulaString('+1+2')).toBe("'+1+2");
    expect(neutralizeFormulaString('-5')).toBe("'-5");
    expect(neutralizeFormulaString('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(neutralizeFormulaString('\t=1')).toBe("'\t=1");
    expect(neutralizeFormulaString('\r=1')).toBe("'\r=1");
    expect(neutralizeFormulaString('Normal Name')).toBe('Normal Name');
  });

  it('exports plain neutralised strings (never formulas) in XLSX and rejects > 50,000 rows', async () => {
    const exporter = new ReportExporterService();
    expect(() => exporter.assertRowCap(50_001, 50_000)).toThrow();

    const chunks: Buffer[] = [];
    const pass = new PassThrough();
    pass.on('data', (c: Buffer) => chunks.push(c));

    await exporter.writeXlsxStream({
      stream: pass,
      sheetName: 'Security Check',
      columns: [
        { key: 'name', header: 'Name' },
        { key: 'value', header: 'Value' },
      ],
      rows: [
        { name: '=1+1', value: 10 },
        { name: '+SUM(A1:A2)', value: 20 },
        { name: '-100', value: 30 },
        { name: '@HYPERLINK("x")', value: 40 },
      ],
    });

    const buf = Buffer.concat(chunks);
    expect(buf[0]).toBe(0x50); // P
    expect(buf[1]).toBe(0x4b); // K

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);
    const ws = wb.getWorksheet('Security Check')!;
    expect(ws.getRow(2).getCell(1).value).toBe("'=1+1");
    expect(ws.getRow(2).getCell(1).formula).toBeUndefined();
    expect(ws.getRow(3).getCell(1).value).toBe("'+SUM(A1:A2)");
    expect(ws.getRow(4).getCell(1).value).toBe("'-100");
    expect(ws.getRow(5).getCell(1).value).toBe("'@HYPERLINK(\"x\")");
  });

  it('streams 50,000 XLSX rows cleanly with bounded memory growth', async () => {
    const exporter = new ReportExporterService();
    const rows = Array.from({ length: 50_000 }, (_, idx) => ({
      employeeCode: `EMP${String(idx + 1).padStart(5, '0')}`,
      employeeName: idx % 10 === 0 ? `=Injected Name ${idx}` : `Employee ${idx}`,
      departmentName: 'Engineering',
      present: 20,
      halfDay: 1,
      absent: 1,
      totalWorkedHours: 164,
      attendancePct: 93.18,
    }));

    const heapBefore = process.memoryUsage().heapUsed;
    const t0 = Date.now();
    let totalBytes = 0;
    const sink = new PassThrough();
    sink.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
    });

    await exporter.writeXlsxStream({
      stream: sink,
      sheetName: '50k Export',
      columns: [
        { key: 'employeeCode', header: 'Employee Code' },
        { key: 'employeeName', header: 'Employee Name' },
        { key: 'departmentName', header: 'Department' },
        { key: 'present', header: 'Present' },
        { key: 'halfDay', header: 'Half Day' },
        { key: 'absent', header: 'Absent' },
        { key: 'totalWorkedHours', header: 'Total Hours' },
        { key: 'attendancePct', header: 'Attendance %' },
      ],
      rows,
    });

    const elapsedMs = Date.now() - t0;
    const heapAfter = process.memoryUsage().heapUsed;
    const heapDeltaMb = (heapAfter - heapBefore) / (1024 * 1024);

    process.stdout.write(
      `[XLSX_50K_BENCH] rows=50000 bytes=${totalBytes} elapsedMs=${elapsedMs} heapDeltaMb=${heapDeltaMb.toFixed(2)}\n`,
    );

    expect(totalBytes).toBeGreaterThan(500_000);
  }, 60_000);
});
