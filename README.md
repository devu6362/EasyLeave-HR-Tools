# EasyLeave HR Tools

**Organization:** Indigo HR Solutions  
**Project Type:** Full-Stack HR Leave Management System & Internship Progress Tracker  
**Version:** `0.2.0` (Phase 2 — Week 2 Implemented · Live MySQL Verification Pending)  
**Repository:** https://github.com/devu6362/EasyLeave-HR-Tools

> **Honest Status Notice:**
> - **Implemented & Verified:** Interactive React frontend (Employee Dashboard, Leave Management, Manager Dashboard, HR Administration, Internship Progress Dashboard, preserved Week 1 Foundation pages), Node.js/Express REST API code, 18 automated unit & mocked-pool API contract tests, and Vite production build.
> - **Authored, Pending Live DB Test:** MySQL 8 schema (`server/sql/schema.sql`) and seed data (`server/sql/seed.sql`) are ready to import, but have **not** been executed against a live MySQL server in this environment because MySQL is not installed locally.
> - **Browser Demo Mode:** When the Express/MySQL backend is offline, the frontend transparently displays **Local Demo Mode** and persists interactive changes in `localStorage`.

---

## 1. Project Introduction & Problem Statement

Manual leave tracking via spreadsheets and email threads causes delayed manager approvals, inaccurate leave balance calculations, overlapping team absences, and heavy administrative effort for HR staff.

**EasyLeave HR Tools** replaces fragmented leave processes for **Indigo HR Solutions** with a clean, responsive, **Teal & White** web application that supports:
- Employee self-service leave tracking and applications
- Manager team approval queues with authorization checks
- HR administration for employees, departments, leave types, holidays, balances, and utilization reports
- An integrated **Internship Progress Dashboard** tracking Weeks 1–4 milestones, task boards, and submissions

---

## 2. Project Objectives

1. Provide a genuinely functional, validated, and responsive HR leave management interface.
2. Enforce working-day duration calculation (excluding weekends and public holidays), date overlap checks, and balance validation.
3. Implement a clean, parameterized, role-protected Node.js + Express.js + MySQL backend architecture.
4. Maintain understandable, modular code suitable for internship evaluation and future growth.
5. Keep technical documentation, test reports, and progress records accurate and verifiable.

---

## 3. Implemented Features

### Module 1: Employee Dashboard
- Dynamic KPI cards (Annual Allowance, Available Balance, Pending Requests, Days Used)
- Per-category Leave Balance progress bars
- Recent leave request history with live search filtering
- Upcoming company holidays and quick module navigation

### Module 2: Leave Management
- Validated Leave Application Form (leave type, start/end date, reason & handover notes)
- Real-time working-day duration calculator (automatically excludes weekends & public holidays)
- Overlap detection and available balance validation
- Request history with status filter pills (`All`, `Pending`, `Approved`, `Rejected`, `Cancelled`)
- Accessible confirmation modal to cancel pending requests

### Module 3: Manager Dashboard
- Pending approval queue with team balance context
- Role authorization guard (approve/reject requires **Manager** or **HR Admin** role)
- Approval/rejection modal with optional approval note and required rejection reason
- Automatic balance deduction upon approval (and mirrored in transactional MySQL controller)

### Module 4: HR Administration
- **Employees:** Directory roster, add employee (auto-provisions balances), delete employee
- **Departments:** View, create, and safely delete departments (blocks deleting non-empty departments)
- **Leave Types:** Configure leave categories, annual quotas, paid status, and carry-forward limits
- **Holidays:** Add and remove Public, Optional, and Company holidays
- **Balances:** Organization-wide leave balance ledger and manual adjustment form with audit notes
- **Reports:** Dynamic summary KPIs and utilization bars by leave type and department
- One-click **Reset Demo Data** button for testing

### Internship Progress & Milestone Management Dashboard
- Top project header with EasyLeave HR Tools & Indigo HR Solutions branding, live overall progress bar, task counts across all 4 weeks, and explicit **Local Demo Storage** indicator
- Weekly navigation tabs (`Week 1`, `Week 2`, `Week 3`, `Week 4`) showing live `done/total` counts and per-week objectives, description, and expected deliverables
- Interactive **Kanban Task Board** (`To Do`, `In Progress`, `Done`) with drag-and-drop and working button actions: **Create**, **Edit**, **Start**, **Mark as Completed**, **Move Back**, **Reopen**, and **Delete** (with confirmation dialog)
- Live task search and priority filter (`All`, `High`, `Medium`, `Low`)
- Working **Milestone Submission** section with required summary validation, file upload validation (`PDF`, `DOCX`, `XLSX`, `ZIP`, and images, **max 10 MB**), duplicate submission prevention, toast feedback, and **Previous Submissions** history list
- Isolated local persistence layer (`src/services/internshipStore.js` using browser `localStorage`; **no file upload server or live DB connected** to this form)
- Planned Week 2, Week 3, and Week 4 tasks are **not** automatically marked completed

### Preserved Week 1 Foundation Pages
- `UI Wireframes`, `Roles & Workflow`, `Design System`, and `Project Roadmap` remain intact under **Week 1 Foundation** in the sidebar.

---

## 4. User Roles

| Role | Demo Account | Capabilities |
| :--- | :--- | :--- |
| **Employee** | Aarav Sharma (`IND-003`) | View personal balances & holidays, apply for leave, track status, cancel own pending requests. |
| **Manager** | Priya Nair (`IND-002`) | All employee actions + review team requests, view team balances, approve/reject with comments. |
| **HR Administrator** | Meera Deshmukh (`IND-001`) | Full access to employees, departments, leave types, holidays, balance adjustments, and HR reports. |

> **Local Demo Password (SQL Seed Only):** `Password@123` (stored as a bcryptjs hash in `server/sql/seed.sql` — change before any production deployment).

---

## 5. Architecture & Technology Stack

```text
React 19 + Vite 6 + Tailwind CSS v4 (src/)
   ├── Interactive Browser Demo Store (localStorage when backend is offline)
   └── REST API Client (src/services/api.js -> /api/health probe & JSON calls)
                │
                ▼
Node.js + Express.js 5 REST API (server/src/)
   ├── Helmet, CORS allowlist, JSON size limit
   ├── JWT Auth + Role-Based Authorization (bcryptjs + jsonwebtoken)
   ├── Parameterized Queries + Centralized Error Handling
   └── Transactional Approval & Balance Deduction
                │
                ▼
MySQL 8.0+ Relational Database (server/sql/)
   └── departments · users · leave_types · leave_balances · leave_requests · holidays
```

| Layer | Technology | Status |
| :--- | :--- | :--- |
| **Frontend** | React 19, JavaScript (ES6+), Vite 6, Tailwind CSS v4, `lucide-react` | Implemented & Built |
| **Backend** | Node.js (>=18), Express.js 5, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `dotenv` | Implemented & Contract-Tested |
| **Database** | MySQL 8.0+ (`mysql2/promise` pool, InnoDB, 6 tables) | Schema & Seed Authored (Live DB Pending) |
| **Testing** | Node.js built-in test runner (`node --test`) | 18/18 Passing (Unit + Mocked-Pool API) |
| **Version Control** | Git & GitHub | Active |

---

## 6. Folder Structure

```text
EasyLeave-HR-Tools/
├── server/                         # Express.js + MySQL REST API Backend
│   ├── sql/
│   │   ├── schema.sql              # 6-table normalized relational schema
│   │   └── seed.sql                # Indigo HR Solutions development seed data
│   ├── src/
│   │   ├── config/                 # env.js, db.js (mysql2 pool)
│   │   ├── controllers/            # Auth, Dept, Employee, LeaveType, Balance, Request, Holiday, Report
│   │   ├── middleware/             # auth.js, validate.js, errorHandler.js
│   │   ├── routes/                 # index.js
│   │   ├── utils/                  # leaveRules.js, response.js
│   │   ├── app.js                  # Express app factory
│   │   └── server.js               # Server entry point
│   ├── tests/                      # leaveRules.test.js, api.test.js
│   ├── .env.example
│   └── package.json
├── src/                            # React 19 Frontend
│   ├── assets/                     # indigo-logo.svg
│   ├── components/                 # Sidebar, Header, StatCard, LeaveBalanceCard, ConfirmModal, ToastProvider, ErrorBoundary, EmptyState, PlaceholderBadge + internship/ (KanbanBoard, TaskModal, MilestoneSubmissionSection)
│   ├── context/                    # AppContext.jsx
│   ├── data/                       # demoSeed.js, internshipPlan.js
│   ├── pages/                      # DashboardPage, LeaveManagementPage, ManagerDashboardPage, HRAdminPage, InternshipDashboardPage + Week 1 archive pages
│   ├── services/                   # api.js, localStore.js, internshipStore.js, internshipStore.test.js
│   ├── styles/                     # index.css
│   ├── utils/                      # dateUtils.js, dateUtils.test.js
│   ├── App.jsx
│   └── main.jsx
├── documentation/
│   ├── screenshots/                # Real running application screenshots
│   ├── project-overview.md
│   ├── requirements.md
│   ├── development-roadmap.md
│   ├── database-design.md
│   ├── api-documentation.md
│   ├── testing-report.md
│   ├── week-1-progress.md          # Preserved Week 1 report
│   ├── week-2-progress.md
│   └── project-quality-assessment.md
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## 7. Installation & Running Instructions

### Prerequisites
- **Node.js** `>= 18` (verified with `v22.24.0`)
- **npm** `>= 9` (verified with `10.9.9`)
- **MySQL 8.0+** *(optional for browser Demo Mode; required for live database persistence)*

### Frontend Setup
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. Without the backend running, the app starts cleanly in **Local Demo Mode** with persistent `localStorage` state.

### Backend & MySQL Setup
```bash
# 1. Import database schema and seed data into MySQL
mysql -u root -p < server/sql/schema.sql
mysql -u root -p < server/sql/seed.sql

# 2. Configure environment variables
cp server/.env.example server/.env
# Edit server/.env with your MySQL credentials and a strong JWT_SECRET

# 3. Install backend dependencies & start API server
cd server
npm install
npm run dev
```
Verify database health at `http://localhost:5000/api/health`.

### Build & Automated Tests
```bash
# Frontend unit tests
npm test

# Backend unit & API contract tests (mocked DB pool)
npm --prefix server test

# Production frontend build
npm run build
```

---

## 8. Database & API Documentation

- **Database Schema & ERD:** [documentation/database-design.md](documentation/database-design.md)
- **REST API Endpoints & Contracts:** [documentation/api-documentation.md](documentation/api-documentation.md)
- **Automated & Manual Testing Report:** [documentation/testing-report.md](documentation/testing-report.md)
- **Internship Self-Assessment:** [documentation/project-quality-assessment.md](documentation/project-quality-assessment.md)

---

## 9. Application Screenshots

Real screenshots captured from the running Vite application are stored in `documentation/screenshots/`:

| View | Screenshot |
| :--- | :--- |
| Employee Dashboard | ![Employee Dashboard](documentation/screenshots/01-employee-dashboard.png) |
| Leave Management | ![Leave Management](documentation/screenshots/02-leave-management.png) |
| Leave Request Form | ![Leave Request Form](documentation/screenshots/03-leave-request-form.png) |
| Manager Dashboard | ![Manager Dashboard](documentation/screenshots/04-manager-dashboard.png) |
| HR Administration | ![HR Administration](documentation/screenshots/05-hr-administration.png) |
| Internship Progress Dashboard | ![Internship Progress Dashboard](documentation/screenshots/06-internship-progress.png) |
| Responsive Mobile View | ![Responsive Mobile View](documentation/screenshots/07-mobile-view.png) |

---

## 10. Development Roadmap & Progress

- **Week 1 (Approved / Completed):** Project setup, planning, Teal & White design system, wireframes, and docs — [week-1-progress.md](documentation/week-1-progress.md)
- **Week 2 (Implemented · Live MySQL Pending):** Express backend, 6-table MySQL schema, 4 interactive HR modules, Internship Progress Dashboard, unit/contract tests, full docs — [week-2-progress.md](documentation/week-2-progress.md)
- **Week 3 (Planned):** Credential login screen wired to live JWT API, live MySQL CRUD sync, team leave overlap calendar, Postman collection
- **Week 4 (Planned):** CSV report export, full QA audit, deployment guide, final demo presentation

See [documentation/development-roadmap.md](documentation/development-roadmap.md) for details.
