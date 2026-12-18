# HRMS MVP – Change Log: v1.1 → v2.0

*Companion to `HRMS_MVP_Master_Roadmap_v2.0.md` (18 December 2026). Section numbers refer to v2.0.*

## 1. Retained from v1.1 (unchanged)

- The whole technology stack, the monorepo layout and the modular-monolith architecture. No technology added or substituted.
- Section numbering 0–16. Every v1.1 business rule: attendance (server-verified location, server time, nightly job, corrections), leave (balances, accrual, cross-year allocation), week-off swap model, reimbursement (original vs approved amount, paid exactly once), payroll paid-day rules, rounding, locking, snapshots and adjustments.
- The approval engine, its step configuration (Leave and Attendance correction Manager→HR, Week-off HR, Reimbursement Manager→Admin), approver resolution, self-approval rule, reassignment and Unassigned queue.
- The seven phases, their order, their text and all of their acceptance criteria (word for word). All seven Section 15 decisions, now numbered 1–7.
- Design tokens, UI rules, security rules, default settings and the Definition of Done.

## 2. Modified

| Where | Change |
| --- | --- |
| Header, Section 0 | Version 2.0, reading guide, rules 7–8 (follow Section 18, stay in Section 17 scope); rule 2 also points to Section 19 defaults |
| Section 1, 2 | Module list adds employee profiles, documents, shared approval engine, HR dashboard. Role capabilities extended; new permission matrix 2.1 |
| Section 3 | Stack note only: private bucket encrypted, one XLSX library via ADR |
| Section 4 | `approvals` listed as a module (it was used but not listed); audit log exempt from soft delete |
| Section 5 | `users`: `designation`, `exit_reason`, `emergency_contact_*`. `approvals.last_action_at`. `approval_steps.activated_at`. `files.purpose` enumerated. New indexes |
| Section 6 | Admin management paragraph extended (activate, CSV, cannot deactivate last Admin). `PATCH /users/:id` no longer changes `status`; dedicated activate/deactivate endpoints do |
| Section 7.1 | Punches outside the employment period rejected (`NOT_EMPLOYED_ON_DATE`) |
| Section 7.5 | Two clarifications: payroll scope is "employed in the month" (includes deactivated leavers); `net_pay = gross − total_deductions + reimbursements_added` |
| Section 8 | Ageing, history and overview added as 8.1 on the same engine |
| Section 9 | API table rewritten with all v2.0 endpoints marked; `POST /users/import` now has dry-run and all-or-nothing semantics; `GET /files/:id/url` refuses employee documents |
| Sections 10, 11, 13, 14, 15 | Additional security rules, screens, settings keys, Definition-of-Done item 9, Section 15 items 8–13 |
| Section 12 | Phase titles aligned to the v2.0 structure; new scope and acceptance criteria per phase; timeline 15 → 17 weeks (Phase 1 +1 week, Phase 7 +1 week) |
| Section 16 | Retitled "Out of scope for v2.0 MVP"; now includes the full excluded list |

## 3. Newly introduced

- **Employee management (6.1–6.3):** profile fields and field-level visibility, onboarding flow inside User Administration, activation/deactivation with side effects, CSV import (validation, error report, credentials options), shared validation schema.
- **Employee documents (6.4):** `employee_documents` table, six categories, HR/Admin-only upload/view/download, secure storage, single guarded access path, full audit.
- **Approval improvements (8.1):** pending duration, ageing bands, submission and last-action dates, current approver, history, overview, unassigned reasons. No second engine, no new table.
- **Reports and HR dashboard (7.6):** 12-tile dashboard, filters, CSV/XLSX export rules, monthly and department-wise attendance, regularisation summary, leave calendar and utilisation, reimbursement by category and approved-vs-paid, payroll summaries.
- **Section 17** (MVP scope), **Section 18** (development governance), **Section 19** (open questions), **Appendix A** (consistency review), per-phase dependencies.

## 4. Moved to Post-MVP (Section 17.2)

Advanced document management (expiry, versioning, employee self-upload), advanced analytics, shift management, advanced notification preferences, additional employee self-service (including employees viewing their own documents), bulk update of employees by CSV.

## 5. Moved to Future Enterprise (Section 17.3)

Multi-company tenancy, recruitment and ATS, performance management, biometric integrations, AI-powered HR features, advanced workforce planning and advanced shift rostering. Excluded and unscheduled: automated statutory tax, iOS app, document OCR/verification, engagement modules. (Classification of these last four is a proposal; they stay out of MVP either way.)

## 6. Genuine conflicts or gaps in v1.1 found and resolved (Appendix A.1)

1. Payroll said "every active employee" but also required leavers to be paid → scope is employed-in-month.
2. No formula linked gross, deductions, reimbursements and net pay → formula defined.
3. "Today's absent" cannot exist before the nightly job → live provisional bucket.
4. Generic files endpoint would bypass document restrictions → blocked by purpose.
5. Reassignment would lose approval history → derived from audit logs.
6. Last Admin could be deactivated → protection extended.
7. Approval engine missing from module list; `files.purpose` undefined; punches outside employment undefined.

## 7. Unresolved decisions (Section 19, defaults applied)

OQ-01 emergency contact approval · OQ-02 employment type · OQ-03 designation list vs text · OQ-04 HR editing profiles · OQ-05 Admin view of payroll aggregates · OQ-06 employee self-view of documents · OQ-07 pending requests of deactivated users · OQ-08 employee code format · OQ-09 email uniqueness and phone format · OQ-10 auto-deactivation · OQ-11 document retention (decide before launch) · OQ-12 payroll edge cases · OQ-13 ageing thresholds · OQ-14 attendance % formula · OQ-15 XLSX library · OQ-16 mandatory department/location · OQ-17 punch outside employment period.

## 8. Items for the project owner to check first

OQ-01, OQ-04, OQ-06, OQ-11 and OQ-12 have the largest effect on build scope and compliance. The two timeline changes (+2 weeks in total) are the only schedule impact.


## 9. Final consistency corrections (18 December 2026)

- **Payroll employee scope:** removed the contradictory “every active employee” wording from the run procedure; it now consistently uses employment-period overlap regardless of current status or soft deletion.
- **Employee document audit:** metadata listing, inline viewing, downloading, upload, metadata modification, deletion and denied/unauthorised attempts are all audited. Audit payloads explicitly exclude file contents, credentials and signed URLs.
- **`PAID_DAYS` adjustments:** documented signed day-delta semantics, draft-run recalculation and bounds, post-lock carry-forward valuation against the locked source salary snapshot, validation, one-time application and immutable-run protections. The proposed post-lock valuation remains subject to project-owner approval under OQ-12 before Phase 6.
- **Document retention:** OQ-11 remains unresolved and requires project-owner approval before production. No statutory period or indefinite-retention policy is assumed; permanent purge remains disabled pending an approved schedule.
- Version remains **2.0**; no feature scope or technology stack was added.
