# Swadesh HRMS — User Guide (MVP v2.0)

*Covers Web Console and Android Mobile App workflows across all four roles.*

---

## 1. Getting Started (All Roles)
1. **Sign In:** Enter your **Employee Code** (e.g. `EMP001`) and password. Self sign-up is disabled; Admin issues initial temporary passwords.
2. **First Login:** You must change your temporary password (`min 8 chars`, at least 1 letter & 1 digit) and accept the **foreground location consent** screen before marking attendance.
3. **Forgot Password:** Tap *Forgot password?*, enter your employee code, verify the 6-digit OTP sent to your registered email/phone (valid 10 min, max 3 attempts), and set a new password.

## 2. Employee Guide (Web & Android)
- **Home & Attendance:** Ensure GPS is on with precise location permission. Tap **Check In** / **Check Out** while within range of an assigned office location. Server time is authoritative; check-in is never available offline. View Weekly/Monthly calendars on the **Attendance** tab.
- **Attendance Corrections:** Open a day record or **Requests → Corrections** to submit a correction request (Manager → HR approval).
- **Leave:** Check balances per type on the **Leave** tab, tap **Apply leave** (half-day supported where enabled; cross-year requests split automatically), track status timeline, or cancel while pending.
- **Week-off Swaps:** Under **Requests → Week-off**, view your baseline weekly off day and request a replacement day for a week (HR approval).
- **Reimbursements:** Under **Requests → Claims**, create a draft claim for a date range, add line items (`Travel`, `Food`, `Accommodation`, `Fuel`, `Other`) with bill upload (**JPG, PNG, or PDF ≤ 5 MB**; Android supports *Take Photo*, *Gallery*, *Pick PDF*), review totals, and submit (Manager → Admin approval).
- **Payslips:** Open **Profile → My Payslips** (or **Home → My Payslips** / Web `/payslips`) to view published monthly payslips and download PDFs via short-lived secure links.
- **Profile:** View your profile and update your **emergency contact** (`PATCH /me/profile`). Email/phone changes must be requested from Admin.

## 3. Manager Guide
Everything an Employee can do, plus:
- **Approvals Tab:** Review **Level 1** approvals (Leave, Attendance Corrections, Reimbursements) for your direct reports. Approvals show elapsed age (`NORMAL`, `AGEING`, `OVERDUE`). Mandatory comment on rejection; approvers may reduce reimbursement item amounts with a mandatory remark. Nobody can approve their own request.
- **Team Views:** View **Team Attendance**, direct-report basic profiles (**Direct Reports**), **Leave Calendar**, and attendance/leave **Reports** (strictly limited to direct reports, including department-wise attendance and CSV/XLSX exports).

## 4. HR Guide (Web Console)
- **Approvals Overview & Decisions:** Final approval on Leave & Attendance Corrections; single-step approval on Week-off swaps; read-only **Approvals Overview** across all pending requests.
- **Attendance & Leave Setup:** Direct attendance corrections (mandatory reason; post-lock changes create `PAID_DAYS` placeholder markers for payroll review), **Holidays**, **Leave Types**, **Leave Balance Adjustments**, and **Employee Documents** (upload, metadata edit, soft delete, audited download).
- **Bank Details:** Edit encrypted employee bank details (masked to last 4 digits on review screens).
- **Payroll Console (`/salary-structures`, `/payroll`):**
  1. Add effective-dated **Salary Structure** versions (never edited in place; statutory deductions PF/ESI/PT/TDS are HR-entered).
  2. Create monthly `DRAFT` **Payroll Run** (covers every user employed in the month, including deactivated leavers).
  3. Review items, adjust deductions, resolve any zero-delta post-lock `PAID_DAYS` markers, and check **Pre-lock Checks**.
  4. **Lock** the run (freezes salary & bank snapshots; attaches approved reimbursements if `add_reimbursement_to_payroll` is enabled).
  5. Export **Bank Payout CSV** (validates IFSC/account/`net_pay > 0`; excludes invalid/negative-net rows).
  6. **Mark Paid** (cascades linked reimbursements to `PAID`; negative-net items cannot be marked paid).
  7. **Publish Payslips** (generates PDFs via Puppeteer/Chromium, notifies employees via in-app, push & email).
- **HR Dashboard & Reports:** 12-tile **HR Dashboard** (`/dashboard`), all module summaries, **Detail Reports** (`/reports/details`), and **Payroll Summary** (`/reports/payroll`).

## 5. Admin Guide (Web Console)
- **Users & Onboarding (`/employees`, `/employees/import`):** Create/edit profiles, joining/exit dates, managers, departments, locations; activate/deactivate users (revokes tokens & re-points pending approvals); reset passwords; run all-or-nothing **CSV Bulk Import** (template download → dry-run validation → commit).
- **Approvals & Unassigned Queue:** Final Level 2 approval on Reimbursements; manage **Unassigned Approvals** and reassign stuck steps (mandatory reason).
- **Documents, Bank Details & Reports:** Manage employee documents, edit bank details, view **HR Dashboard** (Payroll Tile 11 shows **aggregates only** — no per-employee payroll access), and **Payroll Summary** aggregates.
- **System Settings & Audit Logs (`/settings/*`, `/audit-logs`):** Manage locations, departments, tunable thresholds (`settings`), and read append-only **Audit Logs**.
