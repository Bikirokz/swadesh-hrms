import {
  amountPaiseToIndianWords,
  formatInrFromPaise,
  formatMonthShortYear,
} from '../payroll/payroll-calc.util.js';

export interface PayslipTemplateData {
  payslipNo: string;
  companyName: string;
  year: number;
  month: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designation: string;
  dateOfJoining: string;
  bankAccountMasked: string;
  bankIfsc: string;
  paidDays: string;
  lopDays: string;
  calendarDays: number;
  earningsLines: Array<{ label: string; amountPaise: number }>;
  deductionLines: Array<{ label: string; amountPaise: number }>;
  reimbursementsAddedPaise: number;
  grossPaise: number;
  totalDeductionsPaise: number;
  netPayPaise: number;
  paymentStatus: string;
  utr: string | null;
  publishedAtLabel: string;
}

export function escapeHtml(raw: string | null | undefined): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Self-contained offline HTML template for payslip PDF rendering (ADR-0007).
 * Zero external fonts, images, scripts, or network references.
 */
export function renderPayslipHtml(data: PayslipTemplateData): string {
  const periodLabel = formatMonthShortYear(data.year, data.month);
  const maxRows = Math.max(data.earningsLines.length, data.deductionLines.length, 1);

  const tableRows: string[] = [];
  for (let i = 0; i < maxRows; i++) {
    const e = data.earningsLines[i];
    const d = data.deductionLines[i];
    tableRows.push(`
      <tr>
        <td>${e ? escapeHtml(e.label) : ''}</td>
        <td class="num">${e ? escapeHtml(formatInrFromPaise(e.amountPaise)) : ''}</td>
        <td>${d ? escapeHtml(d.label) : ''}</td>
        <td class="num">${d ? escapeHtml(formatInrFromPaise(d.amountPaise)) : ''}</td>
      </tr>
    `);
  }

  const reimbRow =
    data.reimbursementsAddedPaise > 0
      ? `
      <tr class="subtotal">
        <td>Reimbursements Added</td>
        <td class="num">${escapeHtml(formatInrFromPaise(data.reimbursementsAddedPaise))}</td>
        <td></td>
        <td class="num"></td>
      </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Payslip ${escapeHtml(data.payslipNo)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: "Liberation Sans", "DejaVu Sans", Arial, sans-serif;
    color: #1B2430;
    background: #FFFFFF;
    margin: 0;
    padding: 28px;
    font-size: 12px;
    line-height: 1.45;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 2px solid #1F4EA3;
    padding-bottom: 12px;
    margin-bottom: 18px;
  }
  .brand { font-size: 20px; font-weight: 700; color: #1F4EA3; }
  .subtitle { font-size: 12px; color: #5E6B7A; margin-top: 2px; }
  .meta-right { text-align: right; }
  .pill {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    background: #E6F6F4;
    color: #16A394;
    font-weight: 600;
    font-size: 11px;
  }
  .grid {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
  }
  .grid td {
    padding: 6px 8px;
    border: 1px solid #E1E6EE;
    vertical-align: top;
  }
  .label { color: #5E6B7A; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
  .val { font-weight: 600; margin-top: 1px; }
  .att-strip {
    display: flex;
    gap: 12px;
    background: #F6F8FB;
    border: 1px solid #E1E6EE;
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 16px;
  }
  .att-cell { flex: 1; }
  .amounts {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
  }
  .amounts th {
    background: #1F4EA3;
    color: #FFFFFF;
    text-align: left;
    padding: 8px;
    font-size: 11px;
    border: 1px solid #163A7A;
  }
  .amounts th.num, .amounts td.num { text-align: right; font-variant-numeric: tabular-nums; }
  .amounts td {
    padding: 6px 8px;
    border: 1px solid #E1E6EE;
  }
  .amounts tr.subtotal td {
    background: #F6F8FB;
    font-weight: 600;
  }
  .net-box {
    border: 2px solid #1F4EA3;
    border-radius: 8px;
    padding: 12px 16px;
    background: #F6F8FB;
    margin-bottom: 16px;
  }
  .net-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .net-label { font-size: 14px; font-weight: 700; color: #163A7A; }
  .net-amt { font-size: 20px; font-weight: 700; color: #1B2430; }
  .words { margin-top: 6px; font-size: 11px; color: #5E6B7A; }
  .footer {
    margin-top: 24px;
    padding-top: 10px;
    border-top: 1px solid #E1E6EE;
    font-size: 10px;
    color: #5E6B7A;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${escapeHtml(data.companyName)}</div>
      <div class="subtitle">Payslip for ${escapeHtml(periodLabel)}</div>
    </div>
    <div class="meta-right">
      <div class="val">${escapeHtml(data.payslipNo)}</div>
      <div class="subtitle">Published: ${escapeHtml(data.publishedAtLabel)}</div>
      <div style="margin-top:4px;"><span class="pill">${escapeHtml(data.paymentStatus)}</span></div>
    </div>
  </div>

  <table class="grid">
    <tr>
      <td style="width:25%;"><div class="label">Employee Code</div><div class="val">${escapeHtml(data.employeeCode)}</div></td>
      <td style="width:25%;"><div class="label">Employee Name</div><div class="val">${escapeHtml(data.employeeName)}</div></td>
      <td style="width:25%;"><div class="label">Department</div><div class="val">${escapeHtml(data.departmentName)}</div></td>
      <td style="width:25%;"><div class="label">Designation</div><div class="val">${escapeHtml(data.designation || '—')}</div></td>
    </tr>
    <tr>
      <td><div class="label">Date of Joining</div><div class="val">${escapeHtml(data.dateOfJoining)}</div></td>
      <td><div class="label">Bank Account</div><div class="val">${escapeHtml(data.bankAccountMasked || '—')}</div></td>
      <td><div class="label">IFSC</div><div class="val">${escapeHtml(data.bankIfsc || '—')}</div></td>
      <td><div class="label">Payment Ref (UTR)</div><div class="val">${escapeHtml(data.utr || '—')}</div></td>
    </tr>
  </table>

  <div class="att-strip">
    <div class="att-cell"><div class="label">Calendar Days</div><div class="val">${data.calendarDays}</div></div>
    <div class="att-cell"><div class="label">Paid Days</div><div class="val">${escapeHtml(data.paidDays)}</div></div>
    <div class="att-cell"><div class="label">LOP Days</div><div class="val">${escapeHtml(data.lopDays)}</div></div>
  </div>

  <table class="amounts">
    <thead>
      <tr>
        <th style="width:30%;">Earnings</th>
        <th class="num" style="width:20%;">Amount (₹)</th>
        <th style="width:30%;">Deductions</th>
        <th class="num" style="width:20%;">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows.join('')}
      ${reimbRow}
      <tr class="subtotal">
        <td>Gross Earnings</td>
        <td class="num">${escapeHtml(formatInrFromPaise(data.grossPaise))}</td>
        <td>Total Deductions</td>
        <td class="num">${escapeHtml(formatInrFromPaise(data.totalDeductionsPaise))}</td>
      </tr>
    </tbody>
  </table>

  <div class="net-box">
    <div class="net-row">
      <div class="net-label">Net Payable (INR)</div>
      <div class="net-amt">${escapeHtml(formatInrFromPaise(data.netPayPaise))}</div>
    </div>
    <div class="words">In words: ${escapeHtml(amountPaiseToIndianWords(data.netPayPaise))}</div>
  </div>

  <div class="footer">
    <span>This is a computer-generated payslip and does not require a physical signature.</span>
    <span>Confidential — For addressee only</span>
  </div>
</body>
</html>`;
}
