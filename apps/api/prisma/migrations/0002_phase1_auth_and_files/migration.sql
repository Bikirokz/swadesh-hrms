-- Phase 1 forward-only migration: OTP attempt/reset token hardening,
-- sanitised original filename metadata on files, and correlation_id on audit_logs.

ALTER TABLE "password_resets"
  ADD COLUMN "attempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "verified_at" TIMESTAMPTZ(6),
  ADD COLUMN "reset_token_hash" TEXT;

ALTER TABLE "files"
  ADD COLUMN "original_filename" TEXT;

ALTER TABLE "audit_logs"
  ADD COLUMN "correlation_id" TEXT;
