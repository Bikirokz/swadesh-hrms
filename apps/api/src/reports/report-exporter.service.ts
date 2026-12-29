import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import ExcelJS from 'exceljs';
import type { Response } from 'express';
import type { Writable } from 'node:stream';
import { ERROR_CODES } from '@hrms/shared';

export interface ReportColumn<T> {
  key: keyof T & string;
  header: string;
  width?: number;
}

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function neutralizeFormulaString(raw: string): string {
  return FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
}

function escapeCsvField(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number' || typeof raw === 'boolean') return String(raw);
  const str = neutralizeFormulaString(String(raw));
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function safeDownloadFilename(raw: string): string {
  return raw.replace(/[^A-Za-z0-9._-]/g, '_');
}

/**
 * Centralised CSV/XLSX exporter for all HRMS reports (ADR-0005).
 * - Uses ExcelJS streaming WorkbookWriter (useSharedStrings: false) to keep memory bounded.
 * - Neutralises formula injection on all untrusted string cells (=, +, -, @, tab, CR).
 * - Writes strings strictly as plain string values, never formula objects.
 * - Enforces report_export_max_rows (default 50,000 -> HTTP 422 EXPORT_TOO_LARGE).
 */
@Injectable()
export class ReportExporterService {
  assertRowCap(rowCount: number, maxRows = 50_000): void {
    if (rowCount > maxRows) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.EXPORT_TOO_LARGE,
        message: `Export contains ${rowCount} rows which exceeds the maximum of ${maxRows}. Please narrow your filters.`,
        details: { rowCount, maxRows },
      });
    }
  }

  async writeCsvResponse<T extends Record<string, unknown>>(params: {
    res: Response;
    filename: string;
    columns: ReportColumn<T>[];
    rows: T[];
    maxRows?: number;
  }): Promise<void> {
    this.assertRowCap(params.rows.length, params.maxRows);

    params.res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    params.res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeDownloadFilename(params.filename)}"`,
    );
    params.res.setHeader('X-Content-Type-Options', 'nosniff');

    // UTF-8 BOM for clean Excel opening
    params.res.write('\uFEFF');
    params.res.write(
      `${params.columns.map((c) => escapeCsvField(c.header)).join(',')}\r\n`,
    );

    for (const row of params.rows) {
      const line = params.columns
        .map((c) => escapeCsvField(row[c.key]))
        .join(',');
      params.res.write(`${line}\r\n`);
    }
    params.res.end();
  }

  async writeXlsxStream<T extends Record<string, unknown>>(params: {
    stream: Writable;
    sheetName: string;
    columns: ReportColumn<T>[];
    rows: T[];
    maxRows?: number;
  }): Promise<void> {
    this.assertRowCap(params.rows.length, params.maxRows);

    const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
      stream: params.stream,
      useStyles: true,
      useSharedStrings: false,
    });

    const worksheet = workbook.addWorksheet(
      params.sheetName.slice(0, 31) || 'Report',
    );
    worksheet.columns = params.columns.map((col) => ({
      header: neutralizeFormulaString(col.header),
      key: col.key,
      width: col.width ?? 18,
    }));

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.commit();

    for (const row of params.rows) {
      const values = params.columns.map((col) => {
        const val = row[col.key];
        if (val === null || val === undefined) return '';
        if (typeof val === 'number' || typeof val === 'boolean') return val;
        // Always plain neutralised string — never a formula object.
        return neutralizeFormulaString(String(val));
      });
      worksheet.addRow(values).commit();
    }

    await worksheet.commit();
    await workbook.commit();
  }

  async writeXlsxResponse<T extends Record<string, unknown>>(params: {
    res: Response;
    filename: string;
    sheetName: string;
    columns: ReportColumn<T>[];
    rows: T[];
    maxRows?: number;
  }): Promise<void> {
    this.assertRowCap(params.rows.length, params.maxRows);

    params.res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    params.res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeDownloadFilename(params.filename)}"`,
    );
    params.res.setHeader('X-Content-Type-Options', 'nosniff');

    await this.writeXlsxStream({
      stream: params.res,
      sheetName: params.sheetName,
      columns: params.columns,
      rows: params.rows,
      maxRows: params.maxRows,
    });
  }
}
