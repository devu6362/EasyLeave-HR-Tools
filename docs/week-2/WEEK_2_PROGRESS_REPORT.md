# Week 2 Progress Report — EasyLeave HR Tools

**Project Name:** EasyLeave HR Tools – Leave Request and Approval System  
**Organization (Internship Brief):** Cynaris Solutions Private Limited *(Note: existing repository branding uses Indigo HR Solutions)*  
**Student Name:** Devaraj  
**Program / Level:** VI Semester BCA — Full Stack Development Internship  
**Milestone:** Week 2 — Leave Types Configurable + Balance Calculated Correctly  
**Date:** December 28, 2026  

---

## 1. Introduction

This report documents the work completed during **Week 2** of the **EasyLeave HR Tools** internship project. Building directly on top of the preserved Week 1 foundation (`v0.1.0`, commit `0b02972`), Week 2 focused on implementing **configurable leave type management**, **accurate leave balance calculations**, **role-based access enforcement**, **validation rules**, and **structured automated and browser-based testing**.

All existing Week 1 components, documentation, and layouts were preserved without unnecessary redesign.

---

## 2. Week 2 Objectives

1. Build a configurable **Leave Type Management** module enabling authorized HR Administrators to add, edit, activate, and deactivate leave types.
2. Display active configured leave types dynamically inside the employee leave application form and reject inactive or invalid configurations.
3. Implement accurate **leave balance calculations** (entitled, carried-forward, used, pending, and remaining) separately for each employee and leave type.
4. Ensure pending requests do not prematurely reduce available balances, approvals deduct leave once without duplication, and rejections leave balances unchanged.
5. Verify **role-based access control** for Employee, Manager, and HR Administrator roles.
6. Execute automated tests, verify the production build, and collect **genuine screenshots** of every key workflow.

---

## 3. Work Completed

- **Leave Type Management (Frontend & Backend):**
  - Added full **Edit**, **Activate**, and **Deactivate** controls alongside **Add** in the HR Administration **Leave Types** tab.
  - Displayed **Active / Inactive** and **Paid / Unpaid** badges clearly on every leave type card.
  - Filtered the employee leave application dropdown to show only active leave types with auto-fallback selection.
  - Added inline validation alert boxes (`role="alert"`) and toast notifications.
- **Leave Balance Calculation & Deduction Integrity:**
  - Created shared pure helper module `src/utils/leaveConfigRules.js` containing `validateLeaveTypeInput`, `computeBalanceSummary`, and `canDeductBalanceForApproval`.
  - Updated `AppContext.jsx` so adding a new leave type automatically initializes current-year balance rows for all existing employees.
  - Added an explicit `balance_deducted` guard flag to prevent duplicate deductions during approval.
  - Verified that balance changes persist cleanly after refreshing the browser.
- **Backend & Database Updates:**
  - Added `PATCH /api/leave-types/:id/status` for activating/deactivating leave types (`hr_admin` only).
  - Updated `POST /api/leave-requests` to block requests targeting inactive leave types (`400 Bad Request`).
  - Updated `PATCH /api/leave-requests/:id/status` to enforce `balance_deducted = 0` inside a MySQL transaction (`409 Conflict` on duplicate deduction).
  - Added SQL migration `server/sql/migrations/001_add_balance_deducted_flag.sql`.
- **Evidence, Testing & Dashboard Update:**
  - Added 4 new frontend unit tests and 3 new backend API contract tests (`30 / 30` total passing).
  - Captured **8 genuine screenshots** in `docs/week-2/screenshots/`.
  - Updated the Week 2 milestone and its three task cards on the Internship Progress Dashboard honestly.

---

## 4. Technical Implementation

The existing repository uses **React 19, Vite 6, JavaScript (ES6+ `.js`/`.jsx`), and Tailwind CSS v4** on the frontend, paired with a **Node.js, Express.js 5, and MySQL 8 (`mysql2/promise`)** backend under `server/`. *(Although the Week 2 brief mentions TypeScript, the existing JavaScript architecture was retained to preserve Week 1 work cleanly without risking regressions.)*

Frontend business rules are separated into `src/utils/leaveConfigRules.js` and `src/utils/dateUtils.js`, while `src/context/AppContext.jsx` coordinates state, role switching, and persistence. On the backend, Express controllers use parameterized SQL queries (`?`), `bcryptjs` password hashing, signed JWT verification, and role-based middleware.

---

## 5. Database Changes

All **6 existing normalized tables** (`departments`, `users`, `leave_types`, `leave_balances`, `leave_requests`, `holidays`) were reused without duplication. One incremental column was added to `leave_requests` via `server/sql/migrations/001_add_balance_deducted_flag.sql`:

- `balance_deducted TINYINT(1) NOT NULL DEFAULT 0` — Prevents duplicate balance deduction at the database row level during transactional approvals.

*Note: Live MySQL execution has not yet been performed because no MySQL server is installed locally (`ECONNREFUSED` on `localhost:3306`).*

---

## 6. Leave Type Configuration

Administrators can now manage the complete lifecycle of a leave policy:
- **Create** a new category (with auto-initialized employee balances).
- **Edit** name, code, annual quota, carry-forward limit, paid status, and description.
- **Activate / Deactivate** policies without deleting historical records.
- **Validation** prevents short names, invalid codes, negative quotas, quotas above 365 days, carry-forward limits exceeding quota, and duplicate names or codes.

---

## 7. Leave Balance Calculation

For every employee, leave category, and year:

- `Total Entitled = Allocated Days + Carried Forward Days`
- `Remaining Balance = Total Entitled − Used Days`
- `Pending Days` are calculated separately from `Pending` requests and **do not reduce** the current remaining balance until approved.
- When a Manager or HR Admin **approves** a request, `Used Days` increases by the request's working days and `balance_deducted` becomes `true`.
- When a request is **rejected**, `Used Days` and `Remaining Balance` remain unchanged.

Live verification confirmed *Aarav Sharma*'s Annual Leave moved from **`Used: 6 | 10 left`** (with `LR-1042` 3d pending) to **`Used: 9 | 7 left`** after approval, and persisted identically after reloading the browser.

---

## 8. Testing and Validation

- **Frontend Unit Tests (`npm test`):** `14 / 14` passed
- **Backend Unit & Mocked-Pool API Contract Tests (`npm --prefix server test`):** `16 / 16` passed
- **Total Automated Tests:** **`30 / 30` passed**
- **Production Build (`npm run build`):** Succeeded (`1,659 modules`, `0` errors)
- **Browser QA (Headless Chrome):** Verified RBAC disabled state for Employees, adding/editing/deactivating/reactivating `Bereavement Leave`, negative-quota validation message, approval deduction + refresh persistence, and rejection with no deduction. Console errors/warnings: `0`.
- **Pending Live Test:** End-to-end MySQL 8 database import and Postman testing against a live server.

Full details are documented in [WEEK_2_TEST_CASES_AND_RESULTS.md](WEEK_2_TEST_CASES_AND_RESULTS.md) and [WEEK_2_ACCEPTANCE_CRITERIA.md](WEEK_2_ACCEPTANCE_CRITERIA.md).

---

## 9. Challenges and Solutions

| Challenge | Solution |
| :--- | :--- |
| No local MySQL server installed in this environment | Used mocked-pool HTTP contract tests for backend logic, kept `/api/health` honestly returning `503 ECONNREFUSED`, and clearly labeled frontend **Local Demo Mode**. |
| Preventing deactivated leave types from staying selected in the form | Added an `effectiveLeaveTypeId` fallback in `LeaveManagementPage.jsx` plus server-side `is_active` validation. |
| Ensuring reload capture reflects saved state accurately | Waited for React render hydration on `http://127.0.0.1:5173` and verified `Used: 9 days \| 7 left` persisted directly from `localStorage`. |
| Preventing duplicate balance deduction | Added an explicit `balance_deducted` flag in both frontend state and MySQL schema/transaction. |

---

## 10. Skills Acquired

- Designing reusable validation and business-rule helpers in JavaScript.
- Implementing full CRUD with safe soft-deactivation (`is_active`) instead of destructive deletes.
- Guarding financial/quota ledger updates with idempotent flags and SQL row-level transactions (`FOR UPDATE`).
- Writing unit and HTTP contract tests using Node.js's built-in `node --test` runner.
- Collecting honest, reproducible browser evidence and maintaining transparent technical documentation.

---

## 11. Conclusion

Week 2 successfully implemented configurable leave type management and accurate, duplicate-safe leave balance calculations on top of the existing EasyLeave HR Tools project. All **30 automated tests**, the **Vite production build**, and **live browser QA checks** passed cleanly with **8 genuine screenshots** captured as evidence. Because a local MySQL 8 server is not yet installed, live database integration testing remains honestly marked **In Progress / Pending**.

---

## 12. Week 3 Development Plan

1. Install and start a local **MySQL 8** server, run `schema.sql`, `seed.sql`, and migration `001`, and verify `GET /api/health` returns `200`.
2. Build a credential **Login UI** connected directly to `POST /api/auth/login` with JWT session persistence.
3. Connect frontend leave, manager, and HR modules directly to the live Express/MySQL API.
4. Implement the **Team Leave Overlap Calendar** and enhanced **Notifications** panel.
5. Export and verify a complete **Postman API collection**.
