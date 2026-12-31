-- ============================================================================
-- EasyLeave HR Tools — MySQL Relational Database Schema
-- Organization: Indigo HR Solutions
-- Version: 0.2.0 (Week 2 Backend & Database Foundation)
--
-- Tables:
--   1. departments     — Organizational departments
--   2. users           — Employees, Managers, and HR Administrators
--   3. leave_types     — Configurable leave categories & annual quotas
--   4. leave_balances  — Per-user, per-year, per-leave-type balance ledger
--   5. leave_requests  — Leave applications with reviewer audit fields
--   6. holidays        — Company-wide public & optional holidays
--
-- Compatibility: MySQL 8.0+ (InnoDB, utf8mb4_unicode_ci)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS easyleave_hr
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE easyleave_hr;

-- 1. Departments -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_name (name),
  UNIQUE KEY uq_departments_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Users -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_code VARCHAR(20) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('employee', 'manager', 'hr_admin') NOT NULL DEFAULT 'employee',
  job_title VARCHAR(100) NOT NULL DEFAULT 'Team Member',
  department_id INT UNSIGNED DEFAULT NULL,
  manager_id INT UNSIGNED DEFAULT NULL,
  join_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_employee_code (employee_code),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_department (department_id),
  KEY idx_users_manager (manager_id),
  KEY idx_users_role (role),
  CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_users_manager
    FOREIGN KEY (manager_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Leave Types -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leave_types (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  code VARCHAR(20) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  default_quota DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  is_paid TINYINT(1) NOT NULL DEFAULT 1,
  carry_forward_max DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  requires_approval TINYINT(1) NOT NULL DEFAULT 1,
  color_token VARCHAR(20) NOT NULL DEFAULT 'teal',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_leave_types_name (name),
  UNIQUE KEY uq_leave_types_code (code),
  CONSTRAINT chk_leave_types_quota CHECK (default_quota >= 0),
  CONSTRAINT chk_leave_types_carry CHECK (carry_forward_max >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Leave Balances ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS leave_balances (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  leave_type_id INT UNSIGNED NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  allocated_days DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  used_days DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  carried_forward_days DECIMAL(5,1) NOT NULL DEFAULT 0.0,
  notes VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_balance_user_type_year (user_id, leave_type_id, year),
  KEY idx_balance_year (year),
  CONSTRAINT fk_balances_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_balances_leave_type
    FOREIGN KEY (leave_type_id) REFERENCES leave_types (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_balances_allocated CHECK (allocated_days >= 0),
  CONSTRAINT chk_balances_used CHECK (used_days >= 0),
  CONSTRAINT chk_balances_carried CHECK (carried_forward_days >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Leave Requests ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS leave_requests (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_code VARCHAR(24) NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  leave_type_id INT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days DECIMAL(5,1) NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') NOT NULL DEFAULT 'Pending',
  balance_deducted TINYINT(1) NOT NULL DEFAULT 0,
  reviewer_id INT UNSIGNED DEFAULT NULL,
  review_comment VARCHAR(500) DEFAULT NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_leave_requests_code (request_code),
  KEY idx_requests_user_status (user_id, status),
  KEY idx_requests_dates (start_date, end_date),
  KEY idx_requests_reviewer (reviewer_id),
  KEY idx_requests_leave_type (leave_type_id),
  CONSTRAINT fk_requests_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_requests_leave_type
    FOREIGN KEY (leave_type_id) REFERENCES leave_types (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_requests_reviewer
    FOREIGN KEY (reviewer_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_requests_dates CHECK (end_date >= start_date),
  CONSTRAINT chk_requests_days CHECK (total_days > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Holidays ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS holidays (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type ENUM('Public', 'Optional', 'Company') NOT NULL DEFAULT 'Public',
  description VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_holidays_name_date (name, holiday_date),
  KEY idx_holidays_date (holiday_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Email Notifications (Week 3) -------------------------------------------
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
