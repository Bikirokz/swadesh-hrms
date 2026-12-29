-- Phase 6: HR-entered statutory deduction amounts & payroll indexes (additive, forward-only)
-- NOTE: No CHECK (paid_days_delta <> 0) constraint because Phases 2-4 insert 0-delta placeholder
--       markers when post-lock corrections/swaps occur; those are surfaced as pre-lock blockers.

ALTER TABLE "salary_structures"
  ADD COLUMN "pf_monthly" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN "esi_monthly" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN "pt_monthly" BIGINT NOT NULL DEFAULT 0;

CREATE INDEX "payroll_items_run_id_payment_status_idx"
  ON "payroll_items"("run_id", "payment_status");

CREATE INDEX "payroll_adjustments_user_id_applied_in_run_id_idx"
  ON "payroll_adjustments"("user_id", "applied_in_run_id");

CREATE INDEX "payroll_adjustments_source_run_id_applied_in_run_id_idx"
  ON "payroll_adjustments"("source_run_id", "applied_in_run_id");

CREATE INDEX "payroll_adjustments_target_run_id_applied_in_run_id_idx"
  ON "payroll_adjustments"("target_run_id", "applied_in_run_id");

CREATE INDEX "payout_exports_run_id_created_at_idx"
  ON "payout_exports"("run_id", "created_at");

CREATE INDEX "reimbursement_claims_payroll_item_id_idx"
  ON "reimbursement_claims"("payroll_item_id")
  WHERE "payroll_item_id" IS NOT NULL;
