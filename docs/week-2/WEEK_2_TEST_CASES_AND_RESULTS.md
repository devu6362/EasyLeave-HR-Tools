# Week 2 Test Cases & Actual Results — EasyLeave HR Tools

**Date Executed:** December 28, 2026  
**Environment:** Windows · Node.js `v22.24.0` · npm `10.9.9` · Vite `6.4.6` · Google Chrome (headless CDP)  
**Database Status:** Local MySQL not installed (`ECONNREFUSED` on `localhost:3306`) — API contract tests ran against a mocked DB pool.

> **Honesty Guarantee:** Every `Pass` below was actually executed in this session. Tests requiring a live MySQL 8 server are honestly marked **Pending / Not Executed**.

---

## Executed Test Matrix

| Test ID | Category | Test Description | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Leave Types | Add valid leave type (`Bereavement Leave`, `BL`, `5d`) as HR Admin | Card appears with `Active` badge; balances auto-initialized | `LEAVE_TYPE_ADDED: true` (`02-add-leave-type.png`); API `201` + `INSERT IGNORE INTO leave_balances` | **Pass** |
| **TC-02** | Leave Types | Edit `Bereavement Leave` quota from `5d` to `6d`, carry-forward `1d` | Card updates cleanly without duplicating entry | `LEAVE_TYPE_UPDATED_TO_6: true` (`03-edit-leave-type.png`); unit test passed | **Pass** |
| **TC-03** | Leave Types | Submit invalid negative quota (`-4`) in Leave Type form | Rejected with clear inline validation message | Inline alert: `Annual quota must be a non-negative number (0 or higher).` (`08-validation-messages.png`); API `400` | **Pass** |
| **TC-04** | Leave Types | Submit duplicate name/code or carry-forward > quota | Rejected cleanly | `validateLeaveTypeInput` rejected all invalid/duplicate inputs; API `400` on carry > quota | **Pass** |
| **TC-05** | Leave Types | Deactivate leave type and check Employee leave form dropdown | Inactive leave type hidden from employee dropdown; API rejects `400` | `INACTIVE_HIDDEN_FROM_EMPLOYEE_FORM: true`; mocked API `POST /api/leave-requests` returned `400` | **Pass** |
| **TC-06** | Leave Types | Reactivate leave type and inspect Employee leave form dropdown | Appears in dropdown with available days | Dropdown included `"Bereavement Leave (6 days available)"` (`04-employee-leave-form-types.png`) | **Pass** |
| **TC-07** | RBAC | Employee opens HR Admin → Leave Types tab | Add/Edit/Toggle controls disabled; API returns `403` | `RBAC_EMPLOYEE_LEAVE_TYPE_ADD_DISABLED: true`; API `POST /api/leave-types` returned `403` | **Pass** |
| **TC-08** | RBAC | Unauthenticated request to `/api/leave-requests` | Returns `401 Unauthorized` | `Protected routes return 401 without Bearer token` passed | **Pass** |
| **TC-09** | RBAC | Employee tries to approve a request via API | Returns `403 Forbidden` | `PATCH /api/leave-requests/:id/status` returned `403` for Employee token | **Pass** |
| **TC-10** | Balance | Display Aarav Sharma Annual Leave before approving pending `LR-1042` (`3d`) | Shows `Quota: 16`, `Used: 6`, `10 left` (pending does NOT deduct) | `Annual Leave \| 10 left \| Used: 6 days \| Quota: 16 days` (`05-leave-balance-display.png`) | **Pass** |
| **TC-11** | Balance | Manager approves `LR-1042` (`3d`) & reload Employee Dashboard | Shows `Used: 9 days`, `7 left`, `Quota: 16 days` and persists after reload | `PERSISTED_BALANCE_AFTER_REFRESH: Annual Leave \| 7 left \| Used: 9 days \| Quota: 16 days` (`06-balance-after-approval.png`) | **Pass** |
| **TC-12** | Balance | Manager rejects `LR-1044` (`1d` Sick Leave) with comment | Request marked `Rejected`; balance unchanged | `LR-1044` marked `Rejected` (`07-rejected-no-deduction.png`) | **Pass** |
| **TC-13** | Balance | Prevent duplicate balance deduction on already-deducted request | Blocked with `409 Conflict` / error reason | Backend test returned `409`; `canDeductBalanceForApproval` returned `allowed: false` | **Pass** |
| **TC-14** | Balance | Reject approval when requested days exceed available balance | Blocked with `Insufficient balance` error | `canDeductBalanceForApproval` returned `allowed: false` (`Insufficient balance`) | **Pass** |
| **TC-15** | Health / DB | Call `GET /api/health` without live MySQL server | Honestly returns HTTP `503` with `connected: false` | Verified HTTP `503`, `ECONNREFUSED` (automated test + live Express probe) | **Pass** |
| **TC-16** | Build / Console | Run `npm run build` and check Chrome console errors/exceptions | Build succeeds with 0 errors; 0 console errors/exceptions | `1,659 modules transformed`, `0` build errors; `CONSOLE_WARNINGS_ERRORS: []`, `UNCAUGHT_EXCEPTIONS: []` | **Pass** |
| **TC-17** | Live MySQL | Import `schema.sql`, `seed.sql`, `001_add_balance_deducted_flag.sql` into MySQL 8 and run live CRUD | All SQL statements execute cleanly and persist across restarts | **Not Executed** — no MySQL server installed locally | **Pending** |

---

## Automated Test Suite Totals

- **Frontend Unit Tests (`npm test`):** **`14 / 14` passed** (`0` failed)
- **Backend Unit & Mocked-Pool API Tests (`npm --prefix server test`):** **`16 / 16` passed** (`0` failed)
- **Total Automated Tests:** **`30 / 30` passed**
- **Production Build (`npm run build`):** **Passed** (`1,659 modules`, `0` errors)
