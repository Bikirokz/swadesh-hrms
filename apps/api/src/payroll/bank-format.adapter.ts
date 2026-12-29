import { neutralizeFormulaString } from '../reports/report-exporter.service.js';
import {
  formatMonthShortYear,
  paiseToExactDecimal,
} from './payroll-calc.util.js';

export interface PayoutExportRow {
  employeeCode: string;
  beneficiaryName: string;
  accountNumber: string;
  ifsc: string;
  amountPaise: bigint;
  paymentMode: 'NEFT' | 'IMPS';
  employeeEmail: string;
  year: number;
  month: number;
}

export interface BankFormatAdapter {
  readonly formatKey: string;
  readonly mimeType: string;
  readonly extension: string;
  render(rows: PayoutExportRow[]): Buffer;
}

function escapeCsvCell(value: string, neutralize = true): string {
  const safe = neutralize ? neutralizeFormulaString(value) : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Default CSV bank bulk-upload adapter per Master Roadmap v2.0 Section 7.5 step 5.
 * Columns: Sr No, Employee Code, Beneficiary Name, Account Number, IFSC, Amount,
 *          Payment Mode, Narration, Employee Email
 */
export class DefaultCsvBankFormatAdapter implements BankFormatAdapter {
  readonly formatKey = 'csv';
  readonly mimeType = 'text/csv; charset=utf-8';
  readonly extension = 'csv';

  render(rows: PayoutExportRow[]): Buffer {
    const header = [
      'Sr No',
      'Employee Code',
      'Beneficiary Name',
      'Account Number',
      'IFSC',
      'Amount',
      'Payment Mode',
      'Narration',
      'Employee Email',
    ].join(',');

    const lines = rows.map((row, idx) => {
      const narration = `Salary ${formatMonthShortYear(row.year, row.month)}`;
      return [
        String(idx + 1),
        escapeCsvCell(row.employeeCode, true),
        escapeCsvCell(row.beneficiaryName, true),
        escapeCsvCell(row.accountNumber, false), // strictly numeric 6-22 digits (pre-validated)
        escapeCsvCell(row.ifsc, false), // strictly ^[A-Z]{4}0[A-Z0-9]{6}$ (pre-validated)
        paiseToExactDecimal(row.amountPaise),
        row.paymentMode,
        escapeCsvCell(narration, true),
        escapeCsvCell(row.employeeEmail, true),
      ].join(',');
    });

    // UTF-8 BOM for clean Excel opening
    return Buffer.from(`\uFEFF${header}\r\n${lines.join('\r\n')}\r\n`, 'utf8');
  }
}

export function resolveBankFormatAdapter(format?: string): BankFormatAdapter {
  const key = (format ?? 'csv').toLowerCase();
  if (key === 'csv' || key === 'default_csv') {
    return new DefaultCsvBankFormatAdapter();
  }
  throw new Error(`Unsupported bank payout format: ${format}`);
}
