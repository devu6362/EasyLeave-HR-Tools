# Week 2 Implementation Summary — EasyLeave HR Tools

**Project:** EasyLeave HR Tools – Leave Request and Approval System  
**Milestone:** Week 2 — Leave Types Configurable + Balance Calculated Correctly  
**Date:** December 28, 2026

> **Repository & Stack Note:** The existing project repository uses **React 19, Vite 6, JavaScript (`.js`/`.jsx`), and Tailwind CSS v4** (not TypeScript). To preserve Week 1 work and avoid an unnecessary rewrite, Week 2 extends the existing JavaScript architecture cleanly. The existing repository branding uses `Indigo HR Solutions` (while the Week 2 brief references `Cynaris Solutions Private Limited`). Both are noted transparently for mentor confirmation.

---

## 1. Key Features Implemented in Week 2

### A. Configurable Leave Type Management
- **HR Admin Add Leave Type:** Create new categories with name, unique code (`1–12` alphanumeric/`-`/`_`), annual quota (`0–365`), carry-forward limit (`0 <= carry <= quota`), paid/unpaid flag, and policy description.
- **HR Admin Edit Leave Type:** Load any existing leave type into the form, edit fields, validate, and save updates cleanly. Default balances matching the previous quota automatically reflect updated policy quotas.
- **Activate / Deactivate Leave Type:** Toggle `is_active` state. Inactive leave types are hidden from the employee leave application dropdown and blocked from new submissions on both frontend and backend API.
- **Role-Based Access:** Only `hr_admin` users can create, edit, or toggle leave types (disabled in UI for Employee/Manager and protected with `requireRole('hr_admin')` on Express routes).
- **Inline Validation & Feedback:** Displays clear inline `role="alert"` error messages and toast notifications for invalid names, codes, negative quotas, carry-forward > quota, and duplicate names/codes.

### B. Leave Balance Calculation & Deduction Integrity
- **Shared Pure Helpers (`src/utils/leaveConfigRules.js`):**
  - `validateLeaveTypeInput(...)` — reusable validation for create and edit.
  - `computeBalanceSummary(...)` — computes `allocated`, `carried`, `totalEntitled`, `used`, `pending`, `remaining`, and `projectedRemaining`.
  - `canDeductBalanceForApproval(...)` — prevents non-pending approvals, duplicate deductions, invalid day counts, and insufficient balance approvals.
- **Per-Employee, Per-Leave-Type Tracking:** Automatically initializes current-year `leave_balances` rows for all existing active employees whenever a new leave type is added.
- **Pending Safety:** Pending requests are tracked separately and **never** deduct from `available_days`.
- **Approval Deduction:** Approving a request deducts `total_days` from `used_days` **once** and sets `balance_deducted = true` (mirrored as `balance_deducted TINYINT(1)` in MySQL).
- **Rejection Safety:** Rejected requests keep `used_days` and `remaining` completely unchanged.
- **Persistence:** Verified in browser Demo Mode (`localStorage`) across full page reload.

### C. Backend & Database Enhancements (`server/`)
- Added `PATCH /api/leave-types/:id/status` endpoint to activate/deactivate leave types (`hr_admin`).
- Updated `POST /api/leave-types` to provision current-year `leave_balances` rows for active employees.
- Updated `POST /api/leave-requests` to reject requests targeting inactive leave types (`400 Bad Request`).
- Updated `PATCH /api/leave-requests/:id/status` to enforce the `balance_deducted` guard inside a MySQL transaction (`409 Conflict` if already deducted).
- Added SQL migration `server/sql/migrations/001_add_balance_deducted_flag.sql`.

---

## 2. Files Created & Modified (Week 2 Completion)

### Created
- `src/utils/leaveConfigRules.js`
- `src/utils/leaveConfigRules.test.js`
- `server/sql/migrations/001_add_balance_deducted_flag.sql`
- `docs/week-2/screenshots/` (`8` genuine PNG screenshots)
- `docs/week-2/WEEK_2_*.md` (full documentation suite)

### Modified
- `src/context/AppContext.jsx`
- `src/pages/HRAdminPage.jsx`
- `src/pages/LeaveManagementPage.jsx`
- `src/data/internshipPlan.js`
- `src/services/internshipStore.js`
- `server/src/controllers/leaveTypeController.js`
- `server/src/controllers/leaveRequestController.js`
- `server/src/routes/index.js`
- `server/sql/schema.sql`
- `server/tests/api.test.js`

---

## 3. Honest Current Limitation
- **Live MySQL Server Not Installed Locally:** `localhost:3306` returns `ECONNREFUSED`. Backend endpoints and SQL queries are verified via automated mocked-pool contract tests, and interactive frontend behavior is verified in browser **Local Demo Mode** (`localStorage`). Full live MySQL verification must be run once MySQL 8 is installed and started.
