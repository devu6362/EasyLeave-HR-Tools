# Week 2 Acceptance Criteria Verification — EasyLeave HR Tools

**Milestone:** Week 2 — Leave Types Configurable + Balance Calculated Correctly  
**Date:** December 28, 2026

> **Honest Verification Scope:** Frontend UI flows are verified in **Local Demo Mode** (`localStorage`) using real headless Chrome browser checks; backend API rules and RBAC are verified via **automated mocked-pool HTTP contract tests**. End-to-end **live MySQL 8** execution remains **Pending** because no MySQL server is installed on this machine (`ECONNREFUSED` on `localhost:3306`).

---

## Acceptance Criterion 1: Leave Types Configurable

| Check | Expected Outcome | Verification Evidence | Status |
| :--- | :--- | :--- | :---: |
| Add a new leave type | HR Admin can add a valid leave type (`name`, `code`, `defaultQuota`, `carryForwardMax`, `isPaid`, `description`). | Browser check added `Bereavement Leave` (`BL`, `5d`); `02-add-leave-type.png`; API test `POST /api/leave-types` (`201`). | **Pass (Demo + Mock API)** |
| Edit an existing leave type | HR Admin can edit name/code/quota/carry-forward/description without creating duplicates. | Edited `Bereavement Leave` from `5d` to `6d`, carry-forward `1d`; `03-edit-leave-type.png`; `leaveConfigRules.test.js`. | **Pass (Demo + Unit)** |
| Activate & deactivate leave types | Inactive leave types are hidden from employee dropdown and blocked on API submission. | Deactivated `Bereavement Leave` → hidden in dropdown (`INACTIVE_HIDDEN_FROM_EMPLOYEE_FORM: true`); API `POST /api/leave-requests` returns `400`. | **Pass (Demo + Mock API)** |
| Appear in employee leave form | Active configured leave types appear immediately in the Employee Leave Application Form. | Dropdown listed `Bereavement Leave (6 days available)`; `04-employee-leave-form-types.png`. | **Pass (Demo)** |
| Reject invalid configurations | Negative quota, carry-forward > quota, invalid code, or duplicate name/code are rejected with clear messages. | Negative quota `-4` rejected inline (`08-validation-messages.png`); API returns `400`; `leaveConfigRules.test.js` passes. | **Pass (Demo + Unit + Mock API)** |

---

## Acceptance Criterion 2: Role-Based Access

| Check | Expected Outcome | Verification Evidence | Status |
| :--- | :--- | :--- | :---: |
| Employee access restrictions | Employee cannot add/edit/toggle leave types or approve/reject requests. | UI disabled Add button (`RBAC_EMPLOYEE_LEAVE_TYPE_ADD_DISABLED: true`); API returns `403` on `POST /api/leave-types` and `PATCH /api/leave-requests/:id/status`. | **Pass (Demo + Mock API)** |
| Manager access | Manager can review & approve/reject team requests, but cannot configure leave types or departments. | Manager approved `LR-1042` & rejected `LR-1044` in browser (`07-rejected-no-deduction.png`); API returns `200` for Manager approval. | **Pass (Demo + Mock API)** |
| HR Admin access | HR Admin can create, edit, and toggle leave types, manage employees/departments/holidays/balances. | Verified in `01-leave-type-management.png`, `02-add-leave-type.png`, `03-edit-leave-type.png`; API returns `201`/`200` for `hr_admin`. | **Pass (Demo + Mock API)** |
| Unauthenticated API requests | Protected endpoints reject requests lacking a valid Bearer JWT. | Automated API test confirms `401 Unauthorized` on `/api/leave-requests`. | **Pass (Mock API)** |
| Credential login UI wired to live MySQL | Users log in with email/password against live DB. | Planned for Week 3 (current frontend uses role switcher for demo exploration). | **Pending (Week 3)** |

---

## Acceptance Criterion 3: Leave Balance Calculated Correctly

| Check | Expected Outcome | Verification Evidence | Status |
| :--- | :--- | :--- | :---: |
| Entitled / Used / Remaining displayed | Separate calculation per employee and per leave type (`remaining = allocated + carried - used`). | `05-leave-balance-display.png`: `Annual Leave | 10 left | Used: 6 days | Quota: 16 days`; `computeBalanceSummary` unit test. | **Pass (Demo + Unit)** |
| Pending does not reduce available balance | Pending `LR-1042` (`3d`) does not prematurely reduce available `10d`. | `05-leave-balance-display.png` confirmed `10 left` while `LR-1042` was `Pending`. | **Pass (Demo + Unit)** |
| Approval deducts balance once | Approving `LR-1042` (`3d`) updates Used `6 → 9` and Remaining `10 → 7`. | `06-balance-after-approval.png`: `7 left | Used: 9 days | Quota: 16 days`. | **Pass (Demo + Mock API)** |
| Duplicate deduction blocked | Retrying approval on an already-deducted request is rejected (`409 Conflict`). | Backend test `PATCH /api/leave-requests/:id/status` returns `409`; unit test `canDeductBalanceForApproval` passes. | **Pass (Unit + Mock API)** |
| Rejection leaves balance unchanged | Rejecting `LR-1044` (`1d` Sick Leave) keeps Rohan Kulkarni's balance at `4d` left out of `6d`. | `07-rejected-no-deduction.png` confirmed `Rejected` status with unchanged balance. | **Pass (Demo)** |
| Insufficient balance rejected | Requests exceeding available days are blocked on both frontend and backend. | Unit test `canDeductBalanceForApproval` returns `allowed: false` (`Insufficient balance`). | **Pass (Unit + Code)** |
| Consistency after browser refresh | Updated balances persist after `location.reload()`. | Recaptured `06-balance-after-approval.png` after fresh navigation & reload: `7 left | Used: 9 days | Quota: 16 days`. | **Pass (Demo)** |
| Live MySQL transactional persistence | Same calculations verified against running MySQL 8 instance. | Blocked locally (`ECONNREFUSED` on `localhost:3306`). | **Pending (Local MySQL)** |
