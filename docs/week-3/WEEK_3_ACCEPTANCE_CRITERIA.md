# Week 3 Acceptance Criteria Verification — EasyLeave HR Tools

**Milestone:** Week 3 — Email on Submission and Decision + Role-Based Access for Employee vs Manager  
**Date:** December 31, 2026

| Area | Acceptance Criterion | Evidence | Status |
| :--- | :--- | :--- | :---: |
| **Workflow** | Employee submits valid leave request with validation, overlap & balance checks | `01-employee-leave-application.png`, `02-submitted-leave-request.png`, `api.test.js` | **Pass (Demo + Mock API)** |
| **Workflow** | Manager views assigned team requests, opens details, approves & rejects | `03-manager-dashboard.png`, `04-approval-action.png`, `05-rejection-action.png` | **Pass (Demo + Mock API)** |
| **Workflow** | Approval deducts balance once; rejection does not deduct | `08-updated-leave-balance.png` (`Used: 9 \| 7 left`), `api.test.js` (`409` dup guard) | **Pass (Demo + Mock API)** |
| **Email** | Submission email triggered to assigned manager | `emailAndRbac.test.js` (`jsonTransport`), `06-email-notification-evidence.png` | **Pass (Test Mail / Sim)** |
| **Email** | Approval & rejection emails triggered to employee (with decision comment) | `emailAndRbac.test.js` (`jsonTransport`), `06-email-notification-evidence.png` | **Pass (Test Mail / Sim)** |
| **Email** | Error handling, HTML escaping & duplicate notification prevention | `emailAndRbac.test.js` (timeout caught, `<script>` escaped, dup blocked) | **Pass (Automated)** |
| **Email** | Live external SMTP email delivery | Requires valid `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` in `server/.env` | **Pending (SMTP Config)** |
| **RBAC** | Employee cannot approve/reject, read others' requests, or access manager/HR APIs | `07-role-restrictions.png`, `emailAndRbac.test.js` (`403` assertions) | **Pass (UI + Mock API)** |
| **RBAC** | Manager cannot approve own request, unassigned employees, or HR Admin endpoints | `emailAndRbac.test.js` (`403` self-approve, unassigned & `/departments`), `leaveRules.test.js` | **Pass (UI + Mock API)** |
| **RBAC** | HR Admin retains Week 2 Leave Type Configuration | `HRAdminPage.jsx` preserved; `api.test.js` CRUD tests pass | **Pass (Preserved)** |
| **Database** | Live MySQL 8 migration `002_add_email_notifications.sql` execution | Blocked locally (`ECONNREFUSED` on `localhost:3306`) | **Pending (Local MySQL)** |
