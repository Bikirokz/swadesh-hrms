# Open Questions

*Governed by `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 18.7 and 19. Defaults are applied until the project owner records a formal decision.*

---

### OQ-01
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 19)
- **Question:** Is emergency-contact information an approved MVP requirement?
- **Options considered:** (A) Include 3 optional fields (`emergency_contact_name`, `emergency_contact_phone`, `emergency_contact_relation`) on `users`; (B) Omit emergency-contact fields from MVP.
- **Default used meanwhile:** Included as three optional fields; if rejected, drop the fields and CSV columns.
- **Impact if the default is wrong:** Requires removing 3 nullable columns, schema fields, and `PATCH /me/profile` / CSV columns before Phase 1 completion.
- **Status:** OPEN

### OQ-02
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 19)
- **Question:** Is an employment type (for example permanent, contract, probation) needed?
- **Options considered:** (A) Add `employment_type` enum/column; (B) Do not store employment type in MVP.
- **Default used meanwhile:** Not stored. "Employment status" means `ACTIVE`/`INACTIVE` plus joining and exit dates.
- **Impact if the default is wrong:** Would require a new column, import column, and UI filter in Phase 1.
- **Status:** OPEN

### OQ-03
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 19)
- **Question:** Designation as a managed list or free text?
- **Options considered:** (A) Free text (`<= 100` chars); (B) Separate `designations` lookup table.
- **Default used meanwhile:** Free text, `<= 100` characters.
- **Impact if the default is wrong:** Would require a lookup table and import resolution rules.
- **Status:** OPEN

### OQ-04
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 2.1, 6.1, 19)
- **Question:** May HR edit profile fields (designation, contact, dates)?
- **Options considered:** (A) HR read-only on profiles (keeps bank details & documents); (B) Allow HR to edit profile fields.
- **Default used meanwhile:** No. HR is read-only on profiles, keeps bank details and documents.
- **Impact if the default is wrong:** Permission matrix, guards, and negative tests in Phase 1 would need updating.
- **Status:** OPEN

### OQ-05
- **Date:** 2026-12-18
- **Phase:** Phase 6 / Phase 7 (Sections 2.1, 7.6, 19)
- **Question:** May Admin see payroll aggregates?
- **Options considered:** (A) Aggregates only on dashboard & payroll summary; (B) Deny all payroll visibility to Admin.
- **Default used meanwhile:** Yes, aggregates only (dashboard and payroll summary). Per-employee payroll stays HR-only as in v1.1.
- **Impact if the default is wrong:** Adjust RBAC on `GET /reports/payroll/summary` and dashboard tile 11.
- **Status:** OPEN

### OQ-06
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.4, 19)
- **Question:** May employees view their own documents, and should some categories (for example employment agreements) be Admin-only?
- **Options considered:** (A) HR & Admin see all categories, employees cannot view documents in MVP; (B) Employee self-view or category-level split.
- **Default used meanwhile:** Employees cannot view documents; HR and Admin see all categories.
- **Impact if the default is wrong:** Requires new employee endpoints, mobile/web UI, and category-level RBAC rules.
- **Status:** OPEN

### OQ-07
- **Date:** 2026-12-18
- **Phase:** Phase 1 / Phase 3 (Sections 6.2, 8, 19)
- **Question:** What happens to pending requests of an employee who is deactivated?
- **Options considered:** (A) Leave unchanged so approvers may still decide; (B) Auto-cancel on deactivation.
- **Default used meanwhile:** Left unchanged; approvers may still decide.
- **Impact if the default is wrong:** Deactivation transaction would need to cancel pending requests and release leave pending balances.
- **Status:** OPEN

### OQ-08
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 19)
- **Question:** Employee code format and rule that it is immutable.
- **Options considered:** (A) `^[A-Z0-9][A-Z0-9_-]{2,19}$`, immutable, unique including soft-deleted users; (B) Custom org prefix or mutable codes.
- **Default used meanwhile:** `^[A-Z0-9][A-Z0-9_-]{2,19}$`, immutable, unique including deleted users.
- **Impact if the default is wrong:** Validation regex and unique constraint scope would need updating.
- **Status:** OPEN

### OQ-09
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 19)
- **Question:** Email uniqueness and phone normalisation.
- **Options considered:** (A) Email unique case-insensitively among non-deleted users; phone E.164 with `+91` default; (B) Allow duplicate emails or different default country code.
- **Default used meanwhile:** Email unique (case-insensitive, non-deleted users); phone normalised to E.164 with `+91` default.
- **Impact if the default is wrong:** Partial unique DB index and Zod normalization helper would need modification.
- **Status:** OPEN

### OQ-10
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.2, 19)
- **Question:** Automatically deactivate users after their exit date?
- **Options considered:** (A) Manual Admin deactivation only; (B) Nightly job auto-deactivates after `date_of_exit`.
- **Default used meanwhile:** No; Admin deactivates manually.
- **Impact if the default is wrong:** Requires scheduled deactivation job + token revocation + approval re-pointing hook.
- **Status:** OPEN

### OQ-11
- **Date:** 2026-12-18
- **Phase:** Phase 1 / Phase 7 (Sections 6.4, 10, 19) — **Owner decision required before production**
- **Question:** Retention and purge of employee documents and exports.
- **Options considered:** (A) Define statutory/company retention schedules and automated purge job post-retention; (B) Soft delete only with automated purge disabled until policy approved.
- **Default used meanwhile:** **Unresolved—project-owner approval required before production.** Until an approved schedule exists, soft delete only, deny ordinary access to deleted records, and disable automated permanent purge. Do not treat indefinite retention as an approved policy or infer a statutory period.
- **Impact if the default is wrong:** Compliance risk under India's DPDP Act; cannot enable permanent purge until schedule is approved.
- **Status:** OPEN (Blocking production release)

### OQ-12
- **Date:** 2026-12-18 (Decided 2026-12-29)
- **Phase:** Phase 6 (Sections 7.5, 19) — **Owner decision recorded**
- **Question:** Payroll edge cases: confirm the net-pay formula; employee in scope with no effective salary structure; negative net pay; and the proposed `PAID_DAYS` adjustment valuation for post-lock corrections.
- **Options considered:** (A) Source-snapshot calendar-day rate `round_half_up((sum(source salary_snapshot monthly earnings) ÷ source calendar_days) × paid_days_delta)` in paise; (B) Target-month rate; (C) Per-component delta replay; (D) Manual HR-entered amount only.
- **Default used meanwhile:** Option A proposed in Section 7.5 clarification 3.
- **Impact if the default is wrong:** Payroll math and carry-forward valuation in Phase 6 would need revision.
- **Decision (2026-12-29):** Project Owner approved **Option A** and confirmed: (1) `net_pay = gross − total_deductions + reimbursements_added`; (2) missing effective salary structure is a **hard lock blocker** (cannot override); (3) negative net pay requires an audited lock override with mandatory reason and negative-net employees must **never** appear in bank payout exports or be marked paid; (4) zero-delta `PAID_DAYS` placeholder markers must be resolved or dismissed before locking; (5) post-lock `PAID_DAYS` uses source locked `salary_snapshot` and source `calendar_days` (missing snapshot/calendar days is a hard blocker); positive and negative adjustments apply exactly once; locked source payrolls stay immutable.
- **Status:** DECIDED (2026-12-29) — Project Owner formal sign-off (see `docs/plans/phase-6.md` Section 3).

### OQ-13
- **Date:** 2026-12-18
- **Phase:** Phase 3 (Sections 8.1, 19)
- **Question:** Approval ageing thresholds.
- **Options considered:** (A) 2 days (ageing) and 5 days (overdue), elapsed calendar time; (B) Business days or different thresholds.
- **Default used meanwhile:** 2 days (ageing) and 5 days (overdue), elapsed calendar time (configurable in `settings`).
- **Impact if the default is wrong:** Configurable via `approval_ageing_warn_days` and `approval_ageing_overdue_days` unless business-day calculation is requested.
- **Status:** OPEN

### OQ-14
- **Date:** 2026-12-18
- **Phase:** Phase 2 (Sections 7.6, 19)
- **Question:** Attendance percentage formula.
- **Options considered:** (A) `(PRESENT + 0.5 * HALF_DAY) / (PRESENT + HALF_DAY + ABSENT) * 100`; (B) Include `LEAVE` in denominator.
- **Default used meanwhile:** As in 7.6 (leave, week-off and holidays excluded from the denominator).
- **Impact if the default is wrong:** Report calculation in Phase 2/7 would change.
- **Status:** OPEN

### OQ-15
- **Date:** 2026-12-18 (Decided 2026-12-22)
- **Phase:** Phase 2 (Sections 3, 7.6, 19)
- **Question:** Which XLSX library?
- **Options considered:** Evaluate `exceljs` vs `xlsx` (SheetJS) vs `write-excel-file` in Phase 2 ADR.
- **Default used meanwhile:** Decided by ADR in Phase 2 before installation.
- **Impact if the default is wrong:** None in Phase 0–1; chosen before Phase 2 report implementation.
- **Status:** DECIDED (2026-12-22) — Project Owner accepted **`exceljs`** via `docs/adr/ADR-0005-xlsx-export-library.md`.

### OQ-16
- **Date:** 2026-12-18
- **Phase:** Phase 1 (Sections 6.1, 6.3, 19)
- **Question:** Are department and primary location mandatory at user creation?
- **Options considered:** (A) Mandatory for both form and CSV import; (B) Optional at creation.
- **Default used meanwhile:** Yes (attendance needs a location), for form and import alike.
- **Impact if the default is wrong:** Validation schema and CSV import required columns would be relaxed.
- **Status:** OPEN

### OQ-17
- **Date:** 2026-12-18
- **Phase:** Phase 2 (Sections 7.1, 15, 19)
- **Question:** Reject punches outside the employment period?
- **Options considered:** (A) Reject with `NOT_EMPLOYED_ON_DATE`; (B) Allow punches before joining / after exit.
- **Default used meanwhile:** Yes, `NOT_EMPLOYED_ON_DATE`.
- **Impact if the default is wrong:** Would require removing the date-boundary check on check-in/check-out.
- **Status:** OPEN

### OQ-18
- **Date:** 2026-12-18
- **Phase:** Production Readiness (Phase 0 Plan Section 8)
- **Question:** Approved production organisation primary location coordinates (`PROD_INIT_LOCATION_NAME`, `LAT`, `LNG`, `RADIUS_M`).
- **Options considered:** Obtain real office coordinates from project owner before running `prod-init.ts`.
- **Default used meanwhile:** Development/CI uses `DEV_ONLY_OFFICE` (`0.0, 0.0`); production initialization blocks placeholder coordinates.
- **Impact if the default is wrong:** Attendance geofencing in production would reject employees or accept wrong coordinates.
- **Status:** OPEN (Required before production deployment)
