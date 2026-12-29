-- Phase 3: Additive indexes and holiday active-scope uniqueness guard.
CREATE INDEX IF NOT EXISTS "approvals_entity_type_entity_id_idx" ON "approvals"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "leave_requests_from_to_status_idx" ON "leave_requests"("from_date", "to_date", "status");
CREATE INDEX IF NOT EXISTS "attendance_corrections_status_created_idx" ON "attendance_corrections"("status", "created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "holidays_date_scope_active_uq"
  ON "holidays"("date", COALESCE("location_id", '00000000-0000-0000-0000-000000000000'::uuid))
  WHERE "deleted_at" IS NULL;
