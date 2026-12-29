-- Phase 2: Additive index for nightly attendance job, team views, and summary report range queries.
CREATE INDEX IF NOT EXISTS "attendance_date_status_idx" ON "attendance"("date", "status");
