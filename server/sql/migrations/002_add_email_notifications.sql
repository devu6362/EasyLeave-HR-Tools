-- ============================================================================
-- Migration 002 (Week 3): Email Notification Log & Duplicate Prevention
-- Reuses existing leave_requests table via foreign key.
-- ============================================================================

USE easyleave_hr;

CREATE TABLE IF NOT EXISTS email_notifications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  leave_request_id INT UNSIGNED NOT NULL,
  event_type ENUM('submitted', 'approved', 'rejected') NOT NULL,
  recipient_email VARCHAR(160) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  status ENUM('sent', 'failed', 'skipped', 'simulated') NOT NULL DEFAULT 'skipped',
  provider_message_id VARCHAR(160) DEFAULT NULL,
  error_message VARCHAR(500) DEFAULT NULL,
  sent_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_notif_request_event (leave_request_id, event_type),
  KEY idx_notif_status (status),
  CONSTRAINT fk_notif_leave_request
    FOREIGN KEY (leave_request_id) REFERENCES leave_requests (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
