-- Phase 5: Reimbursement lookup indexes (additive, forward-only)

CREATE INDEX "reimbursement_items_claim_id_idx"
  ON "reimbursement_items"("claim_id")
  WHERE "deleted_at" IS NULL;

CREATE INDEX "reimbursement_items_bill_file_id_idx"
  ON "reimbursement_items"("bill_file_id")
  WHERE "deleted_at" IS NULL;

CREATE INDEX "reimbursement_claims_status_paid_idx"
  ON "reimbursement_claims"("status", "payroll_item_id")
  WHERE "deleted_at" IS NULL;
