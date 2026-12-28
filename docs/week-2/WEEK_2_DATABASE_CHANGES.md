# Week 2 Database Changes — EasyLeave HR Tools

**Database Engine:** MySQL 8.0+ (`InnoDB`, `utf8mb4_unicode_ci`)  
**Existing Schema Reused:** `server/sql/schema.sql` (6 normalized tables — zero duplicate tables created)  
**New Migration:** `server/sql/migrations/001_add_balance_deducted_flag.sql`

> **Execution Status Notice:** Schema and migration SQL files are authored and reviewed for correctness, but **have not yet been executed against a live MySQL server** in this environment because no MySQL service is installed locally (`ECONNREFUSED` on `localhost:3306`).

---

## 1. Existing Tables Reused Without Duplication

| Table | Purpose | Week 2 Relationship Role |
| :--- | :--- | :--- |
| `departments` | Organizational units | Groups employees for HR management |
| `users` | Employees, Managers & HR Admins | Owns leave balances, requests, and reviews |
| `leave_types` | Configurable leave policies | Source of `name`, `code`, `default_quota`, `carry_forward_max`, `is_paid`, `is_active` |
| `leave_balances` | Per-user, per-type, per-year balance ledger | Unique key `(user_id, leave_type_id, year)` stores `allocated_days`, `used_days`, `carried_forward_days` |
| `leave_requests` | Applications & review decisions | Links `user_id`, `leave_type_id`, `reviewer_id`, `status`, and `balance_deducted` |
| `holidays` | Official Public/Optional/Company holidays | Excludes public holidays from working-day calculations |

---

## 2. Schema Update Added in Week 2

### Column Added to `leave_requests`
```sql
ALTER TABLE leave_requests
  ADD COLUMN IF NOT EXISTS balance_deducted TINYINT(1) NOT NULL DEFAULT 0
  AFTER status;
```

**Why this change was necessary:**  
While `status = 'Pending'` checks already prevent normal re-approval, storing an explicit `balance_deducted` flag enforces **idempotent balance deduction** at the database row level inside the `BEGIN ... FOR UPDATE ... COMMIT` transaction. Even under concurrent requests or administrative retries, a leave request can never deduct an employee's leave balance twice.

### Backfill Query for Existing Data
```sql
UPDATE leave_requests
SET balance_deducted = 1
WHERE status = 'Approved' AND balance_deducted = 0;
```

---

## 3. Data Integrity & Query Updates

1. **Auto-provisioning new leave types (`POST /api/leave-types`):**
   ```sql
   INSERT IGNORE INTO leave_balances (user_id, leave_type_id, year, allocated_days, used_days)
   SELECT id, ?, ?, ?, 0 FROM users WHERE is_active = 1;
   ```
2. **Active leave type enforcement (`POST /api/leave-requests`):**
   Checks `leave_types.is_active` before creating a request and returns `400 Bad Request` if inactive.
3. **Activate/Deactivate leave type (`PATCH /api/leave-types/:id/status`):**
   Updates `leave_types.is_active` safely with parameterized SQL (`?`).
4. **Transactional approval guard (`PATCH /api/leave-requests/:id/status`):**
   Locks both the `leave_requests` row and `leave_balances` row using `SELECT ... FOR UPDATE`, checks `balance_deducted = 0`, checks `total_days <= available`, updates `used_days = used_days + ?`, and sets `balance_deducted = 1`.

---

## 4. Applying Locally Once MySQL 8 Is Installed

```bash
# Fresh installation
mysql -u root -p < server/sql/schema.sql
mysql -u root -p < server/sql/seed.sql

# Upgrading an existing Week 2 v0.2.0 database
mysql -u root -p < server/sql/migrations/001_add_balance_deducted_flag.sql
```
