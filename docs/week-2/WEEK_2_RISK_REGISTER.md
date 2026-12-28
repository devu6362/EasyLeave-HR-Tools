# Week 2 Risk Register — EasyLeave HR Tools

**Milestone:** Week 2 — Leave Types Configurable + Balance Calculated Correctly  
**Date:** December 28, 2026

| ID | Risk Description | Likelihood | Impact | Severity | Mitigation Applied / Planned | Current Status |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **W2-R1** | **No Live MySQL Server in Dev Environment** — SQL queries and transactions cannot be end-to-end executed locally. | High | High | **High** | Implemented honest `/api/health` check (`503 ECONNREFUSED`), mocked-pool API contract tests, SQL migration file, and transparent browser Demo Mode. Live MySQL verification scheduled before sign-off. | Open (Blocked Locally) |
| **W2-R2** | **Duplicate Balance Deduction** — Concurrent manager clicks or retries could deduct leave days twice. | Medium | High | **High** | Added `balance_deducted` flag in `leave_requests`, `canDeductBalanceForApproval(...)` helper, and transactional `FOR UPDATE` locking in backend controller. | Mitigated (Code + Unit/API Tests) |
| **W2-R3** | **Inactive Leave Type Requested** — Employees selecting a deactivated leave category from stale browser tabs. | Medium | Medium | **Medium** | Filtered dropdown to `is_active === 1`, added auto-fallback in `LeaveManagementPage.jsx`, and enforced server-side inactive check (`400`) on `POST /api/leave-requests`. | Mitigated (Verified) |
| **W2-R4** | **Invalid Leave Policy Values** — Negative quotas, carry-forward > quota, or duplicate names/codes. | Medium | Medium | **Medium** | Centralized `validateLeaveTypeInput(...)` on frontend and matching validator on Express backend with inline `role="alert"` error display. | Mitigated (Verified) |
| **W2-R5** | **Unauthorized Role Actions** — Employees attempting to add/edit leave types or self-approve requests. | Medium | High | **High** | Disabled controls and showed authorization banner in UI; enforced JWT + `requireRole('hr_admin')` and role transition rules on backend. | Mitigated (Verified) |
| **W2-R6** | **Organization Name & Stack Spec Mismatch** — Brief lists Cynaris Solutions & TypeScript, while repo uses Indigo HR Solutions & JavaScript. | Low | Low | **Low** | Preserved existing JavaScript architecture & Week 1 branding to prevent breaking changes; documented mismatch transparently for mentor confirmation. | Open (Mentor Confirmation) |
| **W2-R7** | **Missing Live Auth UI Wiring** — Frontend currently uses a role-switcher dropdown instead of credential login screen. | Medium | Medium | **Medium** | Backend `POST /api/auth/login` with `bcryptjs` + JWT is ready; full login UI wiring is planned for Week 3. | Planned (Week 3) |
