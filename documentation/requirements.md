# Requirements Analysis & Implementation Status

## 1. Purpose
This document tracks the functional requirements, non-functional requirements, user roles, and leave workflow for **EasyLeave HR Tools** (Indigo HR Solutions), clearly distinguishing **Planned**, **Implemented**, and **Live-Tested** status.

---

## 2. User Roles

### 2.1 Employee
- Apply for leave by choosing leave type, start date, end date, and reason.
- Automatically calculate working days (excluding weekends & public holidays).
- View remaining leave balances per category (`Annual`, `Sick`, `Casual`, `Optional Holiday`).
- Track application status (`Pending`, `Approved`, `Rejected`, `Cancelled`) and reviewer comments.
- Cancel eligible pending requests and view company holidays.

### 2.2 Manager
- View incoming leave requests from direct reports with available balance context.
- Approve or reject pending requests with review comments (rejected requires a reason).
- Monitor team leave balance summaries and request counts.

### 2.3 HR Administrator
- Manage employee profiles, roles, departments, and reporting manager links.
- Configure leave types, annual quotas, paid/unpaid flags, and carry-forward rules.
- Maintain the official public, optional, and company holiday calendar.
- Adjust leave balances with audit notes and review leave utilization reports.

---

## 3. Functional Requirements Matrix

| ID | Feature | Employee | Manager | HR Admin | Frontend Status | Backend API Status |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| FR-01 | User login & role-based session | Yes | Yes | Yes | Role switcher (Demo); login UI planned W3 | Implemented (`POST /api/auth/login`, JWT) |
| FR-02 | View personal leave balance summary | Yes | Yes | Yes | Implemented (Dynamic) | Implemented (`GET /api/leave-balances`) |
| FR-03 | Submit new leave request with validation | Yes | Yes | Yes | Implemented (Working) | Implemented (`POST /api/leave-requests`) |
| FR-04 | Track leave request status & history | Yes | Yes | Yes | Implemented (Search + Filter) | Implemented (`GET /api/leave-requests`) |
| FR-05 | Cancel pending leave request | Yes | Yes | Yes | Implemented (Confirm Modal) | Implemented (`PATCH /api/leave-requests/:id/status`) |
| FR-06 | View team pending approval queue | — | Yes | Yes | Implemented (Working) | Implemented (`GET /api/leave-requests?scope=team`) |
| FR-07 | Approve / reject requests with comments | — | Yes | Yes | Implemented (Role Guarded) | Implemented (Transactional deduction) |
| FR-08 | Manage leave types, quotas & holidays | — | — | Yes | Implemented (CRUD) | Implemented (`POST/PUT/DELETE`) |
| FR-09 | Manage employee records & departments | — | — | Yes | Implemented (CRUD) | Implemented (`POST/PUT/DELETE`) |
| FR-10 | View HR leave utilization reports | — | Yes | Yes | Implemented (Charts/Bars) | Implemented (`GET /api/reports/summary`) |
| FR-11 | Internship progress & task tracking | Yes | Yes | Yes | Implemented (W1–W4 Board) | Stored locally (Browser Demo Mode) |
| FR-12 | Team leave overlap calendar | Yes | Yes | Yes | Planned (Week 3) | Planned (Week 3) |
| FR-13 | Export CSV leave reports | — | — | Yes | Planned (Week 4) | Planned (Week 4) |

---

## 4. Non-Functional Requirements
- **Usability:** Clear status pills, empty states, toast feedback, confirmation dialogs, and consistent page headings.
- **Responsiveness:** Adapts cleanly across desktop (`1280px+`), tablet (`768px`), and mobile (`375px+`).
- **Accessibility:** Explicit `<label>` associations, ARIA roles/attributes (`role="dialog"`, `role="tablist"`, `aria-live="polite"`, `aria-current="page"`), keyboard-friendly focus styles.
- **Security:** `bcryptjs` password hashing, JWT verification, role middleware, Helmet headers, CORS allowlist, parameterized SQL queries, and `.env` exclusion from Git.
- **Reliability:** React `ErrorBoundary`, centralized Express error middleware, and MySQL transactions for balance updates.

---

## 5. Leave Management Workflow

```mermaid
flowchart LR
    A["1. Employee<br/>Submits Request"] --> B["2. System<br/>Validates Dates, Overlaps & Balance"]
    B -->|Valid| C["3. Manager / HR<br/>Reviews Request"]
    B -->|Invalid| A
    C -->|Approve| D["4. Status: Approved<br/>Deduct Leave Balance"]
    C -->|Reject| E["4. Status: Rejected<br/>Keep Balance Unchanged"]
    D --> F["5. Reports Updated<br/>& Employee Notified"]
    E --> F
```
