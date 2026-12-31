# Week 3 Test Cases & Actual Results — EasyLeave HR Tools

**Date Executed:** December 31, 2026  
**Environment:** Windows · Node.js `v22.24.0` · Vite `6.4.6` · Nodemailer (`jsonTransport`) · Google Chrome (headless CDP)  
**Limitations:** Live MySQL 8 (`localhost:3306` `ECONNREFUSED`) and live SMTP credentials are not installed/configured locally.

| Test ID | Area | Description | Expected | Actual | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **W3-TC-01** | Workflow | Employee submits valid `3d` Annual Leave (`2027-02-01` → `2027-02-03`) | Request created & simulated manager email logged | Created; `SUBMITTED_EMAIL_LOGGED_UI: true` (`02`) | **Pass** |
| **W3-TC-02** | Workflow | Manager approves `LR-1042` (`3d` Annual) | Deducts once (`Used: 6 → 9`, `Left: 10 → 7`) | `Annual Leave \| 7 left \| Used: 9 days \| Quota: 16 days` (`08`) | **Pass** |
| **W3-TC-03** | Workflow | Manager rejects `LR-1044` (`1d` Sick) with reason | Marked Rejected, balance unchanged, rejection email logged | Rejected (`05`), log count `3` (`06`) | **Pass** |
| **W3-TC-04** | Email | Nodemailer sends `submitted`, `approved`, `rejected` via `jsonTransport` | All 3 succeed; HTML escapes `<script>` | All 3 sent; `&lt;script&gt;` verified | **Pass** |
| **W3-TC-05** | Email | Re-trigger `submitted` email for same `leaveRequestId` | Duplicate blocked (`duplicate_prevented`) | `dupRes.duplicate === true`, `sentMessages.length === 1` | **Pass** |
| **W3-TC-06** | Email | SMTP throws `SMTP connection timeout` | Caught cleanly, logs `status: 'failed'`, no crash | `res.status === 'failed'`, logged `failed` | **Pass** |
| **W3-TC-07** | Email | SMTP unconfigured (`EMAIL_ENABLED=false`) | Honestly logs `status: 'skipped'` | `res.status === 'skipped'`, `res.sent === false` | **Pass** |
| **W3-TC-08** | RBAC | Employee opens Manager Dashboard | Read-only banner & disabled Approve/Reject | `EMPLOYEE_RBAC_GUARD_SHOWN: true` (`07`) | **Pass** |
| **W3-TC-09** | RBAC | Employee reads another employee's request (`GET /api/leave-requests/4`) | `403 Forbidden` | Returned `403` | **Pass** |
| **W3-TC-10** | RBAC | Employee calls `/api/employees` or `/api/reports/summary` | `403 Forbidden` | Both returned `403` | **Pass** |
| **W3-TC-11** | RBAC | Manager approves own request (`LR-50`) | `403 Forbidden` | Returned `403` (`own leave request`) | **Pass** |
| **W3-TC-12** | RBAC | Manager approves unassigned employee request (`LR-60`) | `403 Forbidden` | Returned `403` (`assigned team`) | **Pass** |
| **W3-TC-13** | RBAC | Manager calls HR Admin `POST /api/departments` | `403 Forbidden` | Returned `403` | **Pass** |
| **W3-TC-14** | RBAC | Unauthenticated `GET /api/notifications/email-logs` | `401 Unauthorized` (`200` with token) | Verified `401` and `200` | **Pass** |
| **W3-TC-15** | Build / QA | Production build & browser console errors | `0` build errors, `0` console errors | `1,659 modules`, `[]` console, `[]` exceptions | **Pass** |
| **W3-TC-16** | Live SMTP | Send real email via external SMTP server | Email received in real inbox | Not configured locally | **Pending** |
| **W3-TC-17** | Live MySQL | Execute migration `002` & live SQL CRUD | Tables & UNIQUE constraint active in MySQL 8 | MySQL not installed locally | **Pending** |

## Summary Totals
- **Frontend Unit Tests (`npm test`):** **`14 / 14` passed**
- **Backend Unit & API Contract Tests (`npm --prefix server test`):** **`20 / 20` passed**
- **Total Automated Tests:** **`34 / 34` passed**
- **Production Build (`npm run build`):** **Passed** (`1,659 modules`, `0` errors)
