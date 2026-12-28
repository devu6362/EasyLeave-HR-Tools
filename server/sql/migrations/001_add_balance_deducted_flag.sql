-- ============================================================================
-- Migration 001 (Week 2): Add duplicate-deduction guard flag on leave_requests
-- Run on existing MySQL databases created from v0.2.0 schema.sql
-- ============================================================================

USE easyleave_hr;

ALTER TABLE leave_requests
  ADD COLUMN IF NOT EXISTS balance_deducted TINYINT(1) NOT NULL DEFAULT 0
  AFTER status;

-- Mark already-approved historical requests as deducted so they cannot be
-- double-deducted by any subsequent administrative retry.
UPDATE leave_requests
SET balance_deducted = 1
WHERE status = 'Approved' AND balance_deducted = 0;
