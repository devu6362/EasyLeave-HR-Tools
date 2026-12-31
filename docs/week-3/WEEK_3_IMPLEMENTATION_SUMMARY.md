# Week 3 Implementation Summary — EasyLeave HR Tools

**Project:** EasyLeave HR Tools – Leave Request and Approval System  
**Milestone:** Week 3 — Email on Submission and Decision + Role-Based Access for Employee vs Manager  
**Date:** December 31, 2026

> **Repository Honesty Note:** Existing source code uses **React 19, Vite 6, JavaScript (`.js/.jsx`), Tailwind CSS v4, Node.js, Express 5, and MySQL 8 schema**. Week 3 extends this exact stack cleanly without rewriting or removing Week 1 or Week 2 work. Live **MySQL 8** and live **SMTP email delivery** remain **Pending** until local MySQL and SMTP credentials are configured.

---

## 1. Completed Week 3 Deliverables

### Task 1: Leave Request and Approval Workflow
- Preserved and verified Employee Leave Form (active leave types, available balance display, working-day calculation excluding weekends/public holidays, overlap checks, balance validation, cancellation modal, request history).
- Upgraded `ManagerDashboardPage.jsx` with **Leave Request Details** modal (`Details` / `View Details` button), **cannot approve own request** guard badge, assigned-team scoping, Approve/Reject confirmation modals with comments, and direct integration with Week 2 balance deductions & duplicate-deduction guard.

### Task 2: Email Notifications (Nodemailer)
- Installed `nodemailer` (`0` vulnerabilities) in `server/`.
- Added SMTP environment configuration in `server/src/config/env.js` & `server/.env.example` (zero hardcoded credentials; never exposed to frontend).
- Created `server/src/services/emailTemplates.js` with reusable, **HTML-escaped** templates for:
  - Submission notification (to assigned Manager)
  - Approval notification (to Employee)
  - Rejection notification (to Employee, including decision/reason)
- Created `server/src/services/emailService.js` featuring injectable transporter (verified with Nodemailer `jsonTransport`), failure logging without crashing workflows, honest `skipped` status when SMTP is unconfigured, and **duplicate notification prevention** keyed by `(leave_request_id, event_type)`.
- Added `email_notifications` table in `server/sql/schema.sql` and migration `server/sql/migrations/002_add_email_notifications.sql`.
- Added `GET /api/notifications/email-logs` (role-scoped).
- Added a transparent **Email Notification Log** panel in `ManagerDashboardPage.jsx` and per-request email chips in `LeaveManagementPage.jsx`, clearly labeled **Simulated Local Demo · SMTP Not Configured**.

### Task 3: Role-Based Access Control (Employee vs Manager vs HR Admin)
- Blocked **Manager and HR self-approval / self-rejection** in both `server/src/utils/leaveRules.js` and `src/context/AppContext.jsx`.
- Enforced **Manager assigned-team scoping** (`existing.manager_id === req.user.id`) on `GET /api/leave-requests` and `PATCH /api/leave-requests/:id/status` (`403` for unassigned employees).
- Added `GET /api/leave-requests/:id` blocking cross-employee record access (`403`).
- Verified Employees receive `403` on `/api/employees`, `/api/reports/summary`, `/api/leave-types` write routes, and approval endpoints; Managers receive `403` on HR Admin endpoints (`/api/departments`, `/api/leave-types` writes).
- Preserved all Week 2 HR Administrator Leave Type Configuration functionality.
