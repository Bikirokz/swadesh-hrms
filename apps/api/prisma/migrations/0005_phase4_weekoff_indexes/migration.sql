-- Phase 4: Week-off lookup indexes (additive, forward-only)
-- Note: weekoff_requests_active_user_week_uq already exists from 0001_init.

CREATE INDEX "weekoff_requests_status_week_start_idx"
  ON "weekoff_requests"("status", "week_start_date");

CREATE INDEX "weekoff_assignments_user_deleted_date_idx"
  ON "weekoff_assignments"("user_id", "date")
  WHERE "deleted_at" IS NULL;
