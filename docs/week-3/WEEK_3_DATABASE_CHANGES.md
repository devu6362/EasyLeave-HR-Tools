# Week 3 Database Changes — EasyLeave HR Tools

**Existing Schema Reused:** `departments`, `users`, `leave_types`, `leave_balances`, `leave_requests`, `holidays` (all 6 existing tables preserved — zero data loss).  
**New Migration:** `server/sql/migrations/002_add_email_notifications.sql`

> **Execution Status:** Authored and reviewed for MySQL 8.0+ (`InnoDB`, `utf8mb4_unicode_ci`), but **not yet executed against a live MySQL instance** because no MySQL server is installed locally (`ECONNREFUSED` on `localhost:3306`).

---

## New Table Added: `email_notifications`

```sql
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
```

### Purpose
- Tracks submission, approval, and rejection notifications linked to `leave_requests(id)`.
- Enforces **database-level duplicate prevention** via `UNIQUE KEY uq_notif_request_event (leave_request_id, event_type)`.
- Stores error reasons when SMTP fails or is unconfigured (`status = 'failed' | 'skipped'`).

## Applying Locally
```bash
mysql -u root -p < server/sql/migrations/002_add_email_notifications.sql
```
