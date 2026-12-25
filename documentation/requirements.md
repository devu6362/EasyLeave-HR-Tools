# Requirements Analysis & Initial Wireframes

## 1. Purpose
This document captures the functional requirements, non-functional requirements, identified user roles, core leave-management workflow, and initial wireframes for **EasyLeave HR Tools** (Indigo HR Solutions).

---

## 2. Identified User Roles

### 2.1 Employee
Individual staff members across Indigo HR Solutions.
- Apply for leave by choosing leave type, start date, end date, and reason.
- View remaining leave balances per category (Annual, Sick, Casual, Optional Holiday).
- Track application status (`Pending`, `Approved`, `Rejected`, `Cancelled`).
- Cancel eligible future requests that are still pending.
- View the company holiday calendar.

### 2.2 Manager
Team leads and department supervisors overseeing direct reports.
- View incoming leave requests submitted by their team members.
- Approve or reject requests with an optional review comment.
- Check team leave overlap before making a decision.
- Monitor pending request counts and team absence summaries.
- Review past approval decisions.

### 2.3 HR Administrator
HR operations staff responsible for organization-wide leave governance.
- Manage employee profiles, departments, and reporting manager links.
- Configure leave types, annual quotas, and carry-forward policies.
- Maintain the official public holiday calendar.
- View all company leave requests and handle exceptional adjustments with audit notes.
- Generate monthly and annual leave utilization reports.

---

## 3. Functional Requirements Summary

| ID | Feature | Employee | Manager | HR Admin | Planned Phase |
| :--- | :--- | :---: | :---: | :---: | :--- |
| FR-01 | User login & role-based session | Yes | Yes | Yes | Phase 2 |
| FR-02 | View personal leave balance summary | Yes | Yes | Yes | Phase 2 |
| FR-03 | Submit new leave request | Yes | Yes | Yes | Phase 2 |
| FR-04 | Track leave request status & history | Yes | Yes | Yes | Phase 2 |
| FR-05 | Cancel pending leave request | Yes | Yes | Yes | Phase 2 |
| FR-06 | View team pending approval queue | — | Yes | Yes | Phase 2 |
| FR-07 | Approve / reject requests with comments | — | Yes | Yes | Phase 2 |
| FR-08 | Manage leave types, quotas & holidays | — | — | Yes | Phase 2 |
| FR-09 | Manage employee records & role assignment | — | — | Yes | Phase 2 |
| FR-10 | Export / view HR leave reports | — | — | Yes | Phase 3 |

---

## 4. Non-Functional Requirements
- **Usability:** Clean, intuitive interface with clear status pills and minimal clutter.
- **Responsiveness:** Works smoothly across desktop (`1280px+`), tablet (`768px`), and mobile (`360px+`).
- **Maintainability:** Modular React components, clear naming, beginner-friendly comments, and organized folder structure.
- **Performance:** Fast client bundling via Vite and lightweight CSS via Tailwind CSS.
- **Security (Phase 2):** Password hashing, protected API routes, input validation, and role-based access control.
- **Reliability (Phase 2):** Proper error handling, database transactions for balance updates, and consistent status transitions.

---

## 5. Basic Leave-Management Workflow

```mermaid
flowchart LR
    A["1. Employee<br/>Submits Request"] --> B["2. System<br/>Validates Dates & Balance"]
    B -->|Valid| C["3. Manager<br/>Reviews Request"]
    B -->|Invalid| A
    C -->|Approve| D["4. Status: Approved<br/>Deduct Leave Balance"]
    C -->|Reject| E["4. Status: Rejected<br/>Keep Balance Unchanged"]
    D --> F["5. HR Record Updated<br/>& Employee Notified"]
    E --> F
```

### Workflow Steps
1. **Submit Request (Employee):** Selects leave type, start/end dates, and enters a brief reason.
2. **Validate Rules (System):** Verifies valid date order, overlapping requests, and sufficient leave balance.
3. **Manager Review (Manager):** Reviews team workload/coverage and reads the request details.
4. **Decision (Manager):** Approves or rejects the request with optional feedback comments.
5. **Record & Balance Update (HR / Database):** Approved leaves automatically deduct from the employee's balance and update HR reports.

---

## 6. Initial Wireframes

Interactive visual previews of these wireframes are also available inside the Week 1 app under **Leave UI Wireframe**.

### 6.1 Employee Dashboard Wireframe

```text
+------------------------------------------------------------------------------+
| [LOGO] EasyLeave HR Tools   |  Header: Dashboard Overview | Search | Profile |
+-----------------------------+------------------------------------------------+
| NAVIGATION                  | +--------------------------------------------+ |
| > Dashboard Overview        | | HERO BANNER (Teal Gradient)                | |
|   Leave UI Wireframe        | | Welcome text        [Apply Leave (Soon)]   | |
|   Roles & Workflow          | +--------------------------------------------+ |
|   Design System             |                                                |
|   Project Roadmap           | +--------+ +--------+ +--------+ +-----------+ |
|                             | | Quota  | | Left   | |Pending | | Taken     | |
|                             | |  28    | |  18    | |  02    | |   10      | |
|                             | +--------+ +--------+ +--------+ +-----------+ |
|                             |                                                |
|                             | +----------------------------+ +-------------+ |
|                             | | Leave Balance Breakdown    | | Upcoming    | |
|                             | | [====---] Annual Leave     | | Holidays    | |
|                             | | [===----] Sick Leave       | | - Jan 01    | |
|                             | | [====---] Casual Leave     | | - Jan 26    | |
|                             | +----------------------------+ +-------------+ |
|                             |                                                |
| [Week 1 Scope Notice]       | +----------------------------+ +-------------+ |
| v0.1.0 Foundation           | | Recent Leave Requests      | | User Roles  | |
|                             | | ID | Type | Dates | Status | | Summary     | |
+-----------------------------+------------------------------------------------+
```

### 6.2 Leave Management Interface Wireframe (Apply Form + Manager Queue)

```text
+------------------------------------+  +--------------------------------------+
| APPLY LEAVE FORM (Employee View)   |  | MANAGER REVIEW QUEUE (Manager View)  |
+------------------------------------+  +--------------------------------------+
| Leave Type:  [ Annual Leave   v ]  |  | +----------------------------------+ |
|                                    |  | | Ananya Verma · UI Designer       | |
| Start Date:  [ DD / MM / YYYY   ]  |  | | Annual Leave · Jan 18–20 (3d)    | |
| End Date:    [ DD / MM / YYYY   ]  |  | | [ Approve ]   [ Reject ]         | |
|                                    |  | +----------------------------------+ |
| Reason:                            |  |                                      |
| [                                ] |  | +----------------------------------+ |
| [ Brief reason / handover notes  ] |  | | Rohan Kulkarni · QA Analyst      | |
|                                    |  | | Sick Leave · Jan 11 (1d)         | |
|          [ Reset ] [ Submit ]      |  | | [ Approve ]   [ Reject ]         | |
+------------------------------------+  | +----------------------------------+ |
                                        +--------------------------------------+
```
