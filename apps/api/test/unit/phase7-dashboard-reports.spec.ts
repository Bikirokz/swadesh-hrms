import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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

describe('Phase 7 OpenAPI & Generated Clients Contract Guard', () => {
  const sharedRoot = resolve(process.cwd(), '../../packages/shared');
  const openapi = JSON.parse(
    readFileSync(resolve(sharedRoot, 'openapi/openapi.json'), 'utf8'),
  ) as {
    paths: Record<
      string,
      {
        get?: {
          parameters?: Array<{ name: string; in: string; required?: boolean; schema?: Record<string, unknown> }>;
          responses?: Record<string, { content?: Record<string, { schema?: Record<string, unknown> }> }>;
        };
      }
    >;
    components: {
      schemas: Record<string, { properties?: Record<string, unknown> }>;
    };
  };

  const XLSX_MIME =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  it('defines non-empty endpoint-specific query params, response schemas, export formats, and error responses for all 5 Phase 7 endpoints', () => {
    const expectedParams: Record<string, string[]> = {
      '/api/v1/reports/hr-dashboard': ['department_id', 'from', 'to'],
      '/api/v1/reports/attendance': [
        'attendance_status',
        'department_id',
        'format',
        'from',
        'to',
        'user_id',
      ],
      '/api/v1/reports/non-working-day-punches': [
        'department_id',
        'format',
        'from',
        'to',
        'user_id',
      ],
      '/api/v1/reports/leave': [
        'department_id',
        'format',
        'from',
        'leave_type_id',
        'status',
        'to',
        'user_id',
      ],
      '/api/v1/reports/reimbursements': [
        'department_id',
        'format',
        'from',
        'status',
        'to',
        'user_id',
      ],
    };

    const expectedJsonRef: Record<string, string> = {
      '/api/v1/reports/hr-dashboard': '#/components/schemas/HrDashboardResponseDto',
      '/api/v1/reports/attendance': '#/components/schemas/AttendanceDetailReportResponseDto',
      '/api/v1/reports/non-working-day-punches': '#/components/schemas/NonWorkingDayPunchesReportResponseDto',
      '/api/v1/reports/leave': '#/components/schemas/LeaveDetailReportResponseDto',
      '/api/v1/reports/reimbursements': '#/components/schemas/ReimbursementDetailReportResponseDto',
    };

    for (const [path, wantParams] of Object.entries(expectedParams)) {
      const op = openapi.paths[path]?.get;
      expect(op).toBeDefined();

      const actualParams = (op!.parameters ?? [])
        .filter((p) => p.in === 'query')
        .map((p) => p.name)
        .sort();
      expect(actualParams).toEqual(wantParams);

      const okContent = op!.responses?.['200']?.content;
      expect(okContent?.['application/json']?.schema?.$ref).toBe(expectedJsonRef[path]);

      expect(op!.responses?.['400']?.content?.['application/json']?.schema?.$ref).toBe(
        '#/components/schemas/ReportErrorResponseDto',
      );
      expect(op!.responses?.['401']?.content?.['application/json']?.schema?.$ref).toBe(
        '#/components/schemas/ReportErrorResponseDto',
      );
      expect(op!.responses?.['403']?.content?.['application/json']?.schema?.$ref).toBe(
        '#/components/schemas/ReportErrorResponseDto',
      );

      if (path !== '/api/v1/reports/hr-dashboard') {
        expect(okContent?.['text/csv']?.schema).toEqual({ type: 'string' });
        expect(okContent?.[XLSX_MIME]?.schema).toEqual({
          type: 'string',
          format: 'binary',
        });
        expect(op!.responses?.['422']?.content?.['application/json']?.schema?.$ref).toBe(
          '#/components/schemas/ReportErrorResponseDto',
        );
      }
    }
  });

  it('preserves privacy invariants in Phase 7 OpenAPI response schemas', () => {
    const leaveProps = Object.keys(openapi.components.schemas.LeaveDetailRowDto?.properties ?? {});
    expect(leaveProps).not.toContain('reason');
    expect(leaveProps).not.toContain('attachmentFileId');

    const reimbProps = Object.keys(openapi.components.schemas.ReimbursementDetailRowDto?.properties ?? {});
    expect(reimbProps).not.toContain('billUrl');
    expect(reimbProps).not.toContain('billFileId');
    expect(reimbProps).not.toContain('storageKey');

    const payrollSummaryProps = Object.keys(
      openapi.components.schemas.HrDashboardPayrollSummaryDto?.properties ?? {},
    );
    expect(payrollSummaryProps).not.toContain('items');
  });

  it('exposes Phase 7 params and response types in generated TS and Dart clients', () => {
    const tsSchema = readFileSync(resolve(sharedRoot, 'src/generated/ts/schema.d.ts'), 'utf8');
    const dartReportsApi = readFileSync(
      resolve(sharedRoot, 'src/generated/dart/lib/src/api/reports_api.dart'),
      'utf8',
    );

    for (const token of [
      'HrDashboardResponseDto',
      'AttendanceDetailReportResponseDto',
      'NonWorkingDayPunchesReportResponseDto',
      'LeaveDetailReportResponseDto',
      'ReimbursementDetailReportResponseDto',
      'attendance_status',
      'leave_type_id',
      'department_id',
    ]) {
      expect(tsSchema).toContain(token);
    }

    for (const token of [
      'HrDashboardResponseDto',
      'attendanceStatus',
      'leaveTypeId',
      'departmentId',
      'from',
      'to',
      'format',
    ]) {
      expect(dartReportsApi).toContain(token);
    }
  });
});
