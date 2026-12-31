# Week 3 Demonstration Script — EasyLeave HR Tools

**Milestone:** Week 3 — Email on Submission and Decision + Role-Based Access for Employee vs Manager  
**Duration:** ~5 minutes

> **Note:** Clearly mention whether running in **Local Demo Mode** (`localStorage` + simulated email log) or connected to live MySQL + SMTP.

1. **Employee Role Restriction (`0:00 – 0:45`):** Open **Manager Dashboard** as *Aarav Sharma (Employee)* → show amber read-only authorization banner and disabled Approve/Reject buttons.
2. **Submit Leave Request (`0:45 – 1:45`):** Switch to **Leave Management** → select `Annual Leave`, choose valid dates `2027-02-01` to `2027-02-03` (`3` working days), enter reason, submit → show toast & `Email notification logged (Simulated · SMTP not configured)` badge on the new request.
3. **Manager Review & Details (`1:45 – 2:30`):** Switch top-bar role to **Manager** (*Priya Nair*) → open **Manager Dashboard** → click **Details** on a pending request to show full metadata, reason, and notification status.
4. **Approve & Reject Actions (`2:30 – 3:45`):**
   - Approve `LR-1042` (*Aarav Sharma*, `3d Annual Leave`) with comment.
   - Reject `LR-1044` (*Rohan Kulkarni*, `1d Sick Leave`) with required reason comment.
5. **Email Notification Log (`3:45 – 4:15`):** Scroll to **Email Notification Log** → show recorded `submitted`, `approved`, and `rejected` events with recipients, subjects, and honest `Simulated` badge.
6. **Updated Balance Check (`4:15 – 4:45`):** Switch back to **Employee** → **Employee Dashboard** → confirm `Annual Leave` updated to `Used: 9 | 7 left | Quota: 16`.
7. **Week 3 Dashboard (`4:45 – 5:00`):** Open **Progress Dashboard** → **Week 3** tab showing accurate task statuses (`Task 3: Done`, `Task 1 & 2: In Progress` pending live MySQL & SMTP).
