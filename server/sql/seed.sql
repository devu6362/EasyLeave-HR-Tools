-- ============================================================================
-- EasyLeave HR Tools — Seed Data (Development / Demo Only)
-- Organization: Indigo HR Solutions
--
-- NOTE: All seeded user accounts share the bcrypt hash for the local demo
--       password: "Password@123" (MUST be changed in any production setup).
-- ============================================================================

USE easyleave_hr;

-- 1. Departments -------------------------------------------------------------
INSERT INTO departments (id, name, code, description) VALUES
  (1, 'Product & Design', 'PROD', 'UI/UX design, product strategy, and user research'),
  (2, 'Engineering', 'ENG', 'Frontend, backend, QA, and platform engineering'),
  (3, 'Human Resources', 'HR', 'People operations, recruitment, and leave governance'),
  (4, 'Operations', 'OPS', 'Business operations, finance, and client coordination')
ON DUPLICATE KEY UPDATE
  description = VALUES(description);

-- 2. Users -------------------------------------------------------------------
-- bcryptjs hash (10 rounds) for "Password@123" — regenerate via `node -e` before prod use
INSERT INTO users (id, employee_code, full_name, email, password_hash, role, job_title, department_id, manager_id, join_date) VALUES
  (1, 'IND-001', 'Meera Deshmukh', 'meera.deshmukh@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'hr_admin', 'HR Operations Manager', 3, NULL, '2022-03-14'),
  (2, 'IND-002', 'Priya Nair', 'priya.nair@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'manager', 'Engineering Lead', 2, 1, '2023-01-09'),
  (3, 'IND-003', 'Aarav Sharma', 'aarav.sharma@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'employee', 'Software Engineer', 2, 2, '2024-06-03'),
  (4, 'IND-004', 'Ananya Verma', 'ananya.verma@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'employee', 'UI Designer', 1, 2, '2024-08-19'),
  (5, 'IND-005', 'Rohan Kulkarni', 'rohan.kulkarni@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'employee', 'QA Analyst', 2, 2, '2025-01-13'),
  (6, 'IND-006', 'Kavya Iyer', 'kavya.iyer@indigohr.demo', '$2b$10$Nk97Npcaaf0K2MjNYsM8YOxiQCMnCHJm0/9nNkxICfZaaF0sSYJG2', 'employee', 'Operations Coordinator', 4, 1, '2025-04-07')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  job_title = VALUES(job_title);

-- 3. Leave Types -------------------------------------------------------------
INSERT INTO leave_types (id, name, code, description, default_quota, is_paid, carry_forward_max, color_token) VALUES
  (1, 'Annual Leave', 'AL', 'Planned paid vacation and personal time off', 16.0, 1, 5.0, 'teal'),
  (2, 'Sick Leave', 'SL', 'Medical recovery, illness, or doctor appointments', 6.0, 1, 0.0, 'emerald'),
  (3, 'Casual Leave', 'CL', 'Short-notice personal errands and urgent needs', 4.0, 1, 0.0, 'cyan'),
  (4, 'Optional Holiday', 'OH', 'Flexible cultural or regional observance days', 2.0, 1, 0.0, 'sky')
ON DUPLICATE KEY UPDATE
  default_quota = VALUES(default_quota);

-- 4. Leave Balances (Year 2026) ----------------------------------------------
INSERT INTO leave_balances (user_id, leave_type_id, year, allocated_days, used_days, carried_forward_days, notes) VALUES
  -- Aarav Sharma (IND-003)
  (3, 1, 2026, 16.0, 6.0, 0.0, 'FY 2026 standard allocation'),
  (3, 2, 2026, 6.0, 2.0, 0.0, 'FY 2026 standard allocation'),
  (3, 3, 2026, 4.0, 2.0, 0.0, 'FY 2026 standard allocation'),
  (3, 4, 2026, 2.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  -- Ananya Verma (IND-004)
  (4, 1, 2026, 16.0, 4.0, 0.0, 'FY 2026 standard allocation'),
  (4, 2, 2026, 6.0, 1.0, 0.0, 'FY 2026 standard allocation'),
  (4, 3, 2026, 4.0, 1.0, 0.0, 'FY 2026 standard allocation'),
  (4, 4, 2026, 2.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  -- Rohan Kulkarni (IND-005)
  (5, 1, 2026, 16.0, 3.0, 0.0, 'FY 2026 standard allocation'),
  (5, 2, 2026, 6.0, 2.0, 0.0, 'FY 2026 standard allocation'),
  (5, 3, 2026, 4.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  (5, 4, 2026, 2.0, 1.0, 0.0, 'FY 2026 standard allocation'),
  -- Priya Nair (IND-002)
  (2, 1, 2026, 16.0, 5.0, 2.0, 'Includes 2 carried-forward days'),
  (2, 2, 2026, 6.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  (2, 3, 2026, 4.0, 1.0, 0.0, 'FY 2026 standard allocation'),
  (2, 4, 2026, 2.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  -- Kavya Iyer (IND-006)
  (6, 1, 2026, 16.0, 2.0, 0.0, 'FY 2026 standard allocation'),
  (6, 2, 2026, 6.0, 1.0, 0.0, 'FY 2026 standard allocation'),
  (6, 3, 2026, 4.0, 0.0, 0.0, 'FY 2026 standard allocation'),
  (6, 4, 2026, 2.0, 0.0, 0.0, 'FY 2026 standard allocation')
ON DUPLICATE KEY UPDATE
  allocated_days = VALUES(allocated_days);

-- 5. Leave Requests ----------------------------------------------------------
INSERT INTO leave_requests (request_code, user_id, leave_type_id, start_date, end_date, total_days, reason, status, reviewer_id, review_comment, reviewed_at) VALUES
  ('LR-1042', 3, 1, '2027-01-12', '2027-01-14', 3.0, 'Family function in Pune; sprint tasks handed over to Rohan.', 'Pending', NULL, NULL, NULL),
  ('LR-1043', 4, 1, '2027-01-18', '2027-01-20', 3.0, 'Short personal trip. Design specs already shared with frontend.', 'Pending', NULL, NULL, NULL),
  ('LR-1044', 5, 2, '2027-01-11', '2027-01-11', 1.0, 'Scheduled dental procedure and recovery rest.', 'Pending', NULL, NULL, NULL),
  ('LR-1038', 3, 2, '2026-12-08', '2026-12-09', 2.0, 'Viral fever and doctor advised rest.', 'Approved', 2, 'Hope you feel better soon.', '2026-12-08 09:30:00'),
  ('LR-1031', 3, 3, '2026-11-20', '2026-11-20', 1.0, 'Bank documentation and home shifting follow-up.', 'Approved', 2, 'Approved. Thanks for the early notice.', '2026-11-18 14:15:00'),
  ('LR-1024', 3, 1, '2026-10-28', '2026-10-29', 2.0, 'Extended weekend travel.', 'Rejected', 2, 'Overlaps with quarterly release freeze. Please pick alternate dates.', '2026-10-21 16:40:00'),
  ('LR-1029', 4, 3, '2026-11-12', '2026-11-12', 1.0, 'Personal errand in the afternoon.', 'Approved', 2, 'Approved.', '2026-11-10 11:05:00')
ON DUPLICATE KEY UPDATE
  reason = VALUES(reason);

-- 6. Holidays ----------------------------------------------------------------
INSERT INTO holidays (name, holiday_date, holiday_type, description) VALUES
  ('New Year''s Day', '2027-01-01', 'Public', 'New Year national observance'),
  ('Makar Sankranti / Pongal', '2027-01-14', 'Optional', 'Regional harvest festival (optional holiday)'),
  ('Republic Day', '2027-01-26', 'Public', 'National holiday'),
  ('Holi', '2027-03-22', 'Public', 'Festival of colors'),
  ('Good Friday', '2027-03-26', 'Optional', 'Optional religious observance'),
  ('Independence Day', '2027-08-15', 'Public', 'National holiday'),
  ('Gandhi Jayanti', '2027-10-02', 'Public', 'National holiday'),
  ('Diwali', '2027-10-29', 'Public', 'Festival of lights')
ON DUPLICATE KEY UPDATE
  description = VALUES(description);
