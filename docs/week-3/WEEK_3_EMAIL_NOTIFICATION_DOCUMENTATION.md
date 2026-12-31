# Week 3 Email Notification Documentation — EasyLeave HR Tools

**Library:** `nodemailer` (installed in `server/package.json`, `0` vulnerabilities)  
**Service File:** `server/src/services/emailService.js`  
**Templates File:** `server/src/services/emailTemplates.js`  
**Log Table:** `email_notifications` (`server/sql/migrations/002_add_email_notifications.sql`)  
**Log Endpoint:** `GET /api/notifications/email-logs` (authenticated & role-scoped)

> **Live Delivery Status:** **Pending SMTP Credentials.** No external SMTP host/password is configured in this environment. Backend tests verify templates, error handling, HTML escaping, and duplicate prevention using Nodemailer's safe `jsonTransport`. Frontend Demo Mode displays **Simulated Local Demo · SMTP Not Configured**.

---

## 1. Notification Events

| Event | Trigger | Recipient | Included Details |
| :--- | :--- | :--- | :--- |
| **`submitted`** | Employee submits `POST /api/leave-requests` | Assigned Manager | Request code, employee name, leave type, start/end dates, working days, reason |
| **`approved`** | Manager/HR approves `PATCH /api/leave-requests/:id/status` | Requesting Employee | Request code, approval status, leave type, dates, working days, reviewer name & comment |
| **`rejected`** | Manager/HR rejects `PATCH /api/leave-requests/:id/status` | Requesting Employee | Request code, rejection status, leave type, dates, reviewer name & decision/reason |

---

## 2. Environment Configuration (`server/.env`)

```dotenv
EMAIL_ENABLED=false
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username_here
SMTP_PASS=your_smtp_password_here
EMAIL_FROM="EasyLeave HR Tools <no-reply@indigohr.demo>"
```

- **Zero hardcoded credentials.** All secrets load via `dotenv` inside `server/src/config/env.js`.
- **Never exposed to frontend.** No `VITE_*` SMTP variables exist anywhere in `src/`.

---

## 3. Reliability & Security Controls

1. **HTML Escaping:** Every user-provided field (`employeeName`, `reason`, `reviewComment`, etc.) is escaped via `escapeHtml(...)` inside HTML templates to prevent HTML/XSS injection.
2. **Duplicate Notification Prevention:**
   - In-memory key guard `${leaveRequestId}:${eventType}` + database `UNIQUE KEY uq_notif_request_event (leave_request_id, event_type)`.
   - Re-triggering the same event returns `{ sent: false, duplicate: true, status: 'duplicate_prevented' }`.
3. **Graceful Failure Handling:**
   - `sendMail(...)` errors are caught, logged via `console.error`, recorded in `email_notifications` with `status = 'failed'` and `error_message`, and **never** break or roll back a committed leave request.
4. **Honest Unconfigured Behavior:**
   - When `EMAIL_ENABLED=false` or credentials are missing, `emailService` logs `status = 'skipped'` rather than claiming an email was sent.
