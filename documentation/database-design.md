# Database Design — EasyLeave HR Tools

**Organization:** Indigo HR Solutions  
**Engine:** MySQL 8.0+ (`InnoDB`, `utf8mb4_unicode_ci`)  
**Schema File:** [`server/sql/schema.sql`](../server/sql/schema.sql)  
**Seed File:** [`server/sql/seed.sql`](../server/sql/seed.sql)  

> **Verification Status:** Relational schema and seed scripts are authored and reviewed for syntax and normalization. **Not yet executed against a live MySQL instance** in this environment because no local MySQL server is installed here.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    DEPARTMENTS ||--o{ USERS : employs
    USERS ||--o{ USERS : manages
    USERS ||--o{ LEAVE_BALANCES : holds
    LEAVE_TYPES ||--o{ LEAVE_BALANCES : categorizes
    USERS ||--o{ LEAVE_REQUESTS : submits
    USERS ||--o{ LEAVE_REQUESTS : reviews
    LEAVE_TYPES ||--o{ LEAVE_REQUESTS : classifies

    DEPARTMENTS {
        int id PK
        varchar name UK
        varchar code UK
        varchar description
        tinyint is_active
        timestamp created_at
        timestamp updated_at
    }

    USERS {
        int id PK
        varchar employee_code UK
        varchar full_name
        varchar email UK
        varchar password_hash
        enum role
        varchar job_title
        int department_id FK
        int manager_id FK
        date join_date
        tinyint is_active
    }

    LEAVE_TYPES {
        int id PK
        varchar name UK
        varchar code UK
        decimal default_quota
        tinyint is_paid
        decimal carry_forward_max
        tinyint requires_approval
        varchar color_token
        tinyint is_active
    }

    LEAVE_BALANCES {
        int id PK
        int user_id FK
        int leave_type_id FK
        smallint year
        decimal allocated_days
        decimal used_days
        decimal carried_forward_days
        varchar notes
    }

    LEAVE_REQUESTS {
        int id PK
        varchar request_code UK
        int user_id FK
        int leave_type_id FK
        date start_date
        date end_date
        decimal total_days
        varchar reason
        enum status
        int reviewer_id FK
        varchar review_comment
        timestamp reviewed_at
    }

    HOLIDAYS {
        int id PK
        varchar name
        date holiday_date
        enum holiday_type
        varchar description
    }
```

---

## 2. Table Specifications

### 2.1 `departments`
Stores organizational units used to group employees and aggregate HR leave reports.
- **Primary Key:** `id` (`INT UNSIGNED AUTO_INCREMENT`)
- **Unique Keys:** `uq_departments_name (name)`, `uq_departments_code (code)`

### 2.2 `users`
Stores Employees, Managers, and HR Administrators with self-referencing manager links.
- **Primary Key:** `id`
- **Unique Keys:** `uq_users_employee_code (employee_code)`, `uq_users_email (email)`
- **Foreign Keys:**
  - `department_id` → `departments(id)` (`ON UPDATE CASCADE ON DELETE SET NULL`)
  - `manager_id` → `users(id)` (`ON UPDATE CASCADE ON DELETE SET NULL`)
- **Role Enum:** `'employee' | 'manager' | 'hr_admin'`
- **Security Note:** `password_hash` stores bcrypt hashes (10 salt rounds). Plain-text passwords are never stored.

### 2.3 `leave_types`
Defines configurable leave policies (Annual, Sick, Casual, Optional Holiday, etc.).
- **Primary Key:** `id`
- **Unique Keys:** `uq_leave_types_name (name)`, `uq_leave_types_code (code)`
- **Check Constraints:** `default_quota >= 0`, `carry_forward_max >= 0`

### 2.4 `leave_balances`
Tracks annual leave entitlement per employee, leave category, and calendar year.
- **Primary Key:** `id`
- **Unique Key:** `uq_balance_user_type_year (user_id, leave_type_id, year)`
- **Foreign Keys:** `user_id` → `users(id)` (`ON DELETE CASCADE`), `leave_type_id` → `leave_types(id)` (`ON DELETE RESTRICT`)
- **Derived Formula:** `available_days = allocated_days + carried_forward_days - used_days`
- **Check Constraints:** `allocated_days >= 0`, `used_days >= 0`, `carried_forward_days >= 0`

### 2.5 `leave_requests`
Stores submitted applications, calculated working-day durations, approval decisions, and reviewer audit notes.
- **Primary Key:** `id`
- **Unique Key:** `uq_leave_requests_code (request_code)`
- **Indexes:** `idx_requests_user_status (user_id, status)`, `idx_requests_dates (start_date, end_date)`
- **Foreign Keys:**
  - `user_id` → `users(id)` (`ON DELETE CASCADE`)
  - `leave_type_id` → `leave_types(id)` (`ON DELETE RESTRICT`)
  - `reviewer_id` → `users(id)` (`ON DELETE SET NULL`)
- **Status Enum:** `'Pending' | 'Approved' | 'Rejected' | 'Cancelled'`
- **Check Constraints:** `end_date >= start_date`, `total_days > 0`

### 2.6 `holidays`
Stores official Public, Optional, and Company holidays used during business-day leave calculation.
- **Primary Key:** `id`
- **Unique Key:** `uq_holidays_name_date (name, holiday_date)`
- **Index:** `idx_holidays_date (holiday_date)`

---

## 3. Data Integrity & Concurrency Strategy

- **Parameterized Queries:** Every query in `server/src/controllers/*.js` uses `mysql2/promise` prepared placeholders (`?`) to prevent SQL injection.
- **Transactional Approval:** `PATCH /api/leave-requests/:id/status` wraps approval & balance deduction inside `BEGIN ... FOR UPDATE ... COMMIT / ROLLBACK` so concurrent approvals cannot double-deduct or overdraw balances.
- **Normalization:** 3NF design prevents duplicate department names, leave category metadata, or reviewer details across request rows.

---

## 4. Importing Into Local MySQL

```bash
mysql -u root -p < server/sql/schema.sql
mysql -u root -p < server/sql/seed.sql
```

Demo seeded login password (development only — change before production): `Password@123` (hashed with bcryptjs in `seed.sql`).
