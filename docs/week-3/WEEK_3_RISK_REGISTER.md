# Week 3 Risk Register — EasyLeave HR Tools

| ID | Risk | Likelihood | Impact | Severity | Mitigation | Status |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **W3-R1** | **SMTP Credentials Not Configured** — Emails cannot be delivered externally in dev. | High | Medium | **High** | Use Nodemailer test `jsonTransport` in tests, log `status: 'skipped'` honestly on backend, and label UI logs **Simulated Local Demo**. | Open (Live SMTP Pending) |
| **W3-R2** | **No Live MySQL Server** — `email_notifications` migration cannot run end-to-end locally. | High | High | **High** | Kept mocked-pool contract tests passing and documented exact SQL migration steps for MySQL 8 setup. | Open (Blocked Locally) |
| **W3-R3** | **Duplicate Emails on Retry** — Retried approvals/submissions sending multiple emails. | Medium | Medium | **Medium** | Added in-memory key check + DB `UNIQUE KEY uq_notif_request_event (leave_request_id, event_type)` + UI dedupe check. | Mitigated |
| **W3-R4** | **Manager Self-Approval / Cross-Team Access** — Manager acting on own or unrelated employee requests. | Medium | High | **High** | Enforced `isOwner` block and `manager_id === req.user.id` check in backend controller & UI. Tested with `403` assertions. | Mitigated |
| **W3-R5** | **HTML Injection in Email Templates** — User-supplied reason/comments breaking HTML emails. | Low | High | **Medium** | Added `escapeHtml(...)` for all dynamic template fields and verified `<script>` escaping via unit test. | Mitigated |
| **W3-R6** | **SMTP Outage Blocking Leave Workflow** — Failing email server rolling back approvals. | Low | High | **Medium** | Dispatched email strictly *after* DB commit inside `try/catch`, recording failure cleanly without returning 500. | Mitigated |
