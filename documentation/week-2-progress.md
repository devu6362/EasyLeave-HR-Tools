# Week 2 Progress Report — EasyLeave HR Tools

- **Project:** EasyLeave HR Tools (Indigo HR Solutions)
- **Reporting Period:** Week 2 — Backend Architecture, Database Schema & Interactive HR Modules
- **Date:** December 25, 2026
- **Status:** Implemented & Unit/Contract Tested (Pending Live MySQL Verification)

---

## 1. Summary of Improvements

Building directly on the preserved Week 1 foundation, Week 2 upgraded EasyLeave HR Tools from a **static read-only UI mockup** into a **well-structured full-stack internship repository** with:

1. **Real Node.js + Express.js Backend (`server/`)**
   - Clean layered layout: `config/`, `middleware/`, `utils/`, `controllers/`, `routes/`, `app.js`, `server.js`.
   - `mysql2/promise` connection pool, `.env.example`, Helmet security headers, CORS allowlist, centralized error handler, and consistent JSON response envelope.
   - `bcryptjs` password hashing and JWT authentication + `requireRole(...)` authorization middleware.
   - Parameterized SQL queries across all controllers to prevent SQL injection.
   - Transactional leave approval & balance deduction (`BEGIN ... FOR UPDATE ... COMMIT / ROLLBACK`).
2. **Normalized MySQL Relational Schema (`server/sql/`)**
   - `schema.sql` defining all 6 required tables: `departments`, `users`, `leave_types`, `leave_balances`, `leave_requests`, `holidays`.
   - `seed.sql` containing realistic Indigo HR Solutions sample data and a valid `bcryptjs` hash for the local demo password.
3. **Interactive Frontend HR Application (`src/`)**
   - **Module 1: Employee Dashboard** — Dynamically computed KPI metrics, leave balance bars, recent history, search filtering, and upcoming holidays.
   - **Module 2: Leave Management** — Working Apply Leave Form with live working-day calculation (excluding weekends & public holidays), date validation, overlap detection, balance check, status filtering, and cancellation modal.
   - **Module 3: Manager Dashboard** — Team approval queue, balance context, authorization guard (requires Manager or HR Admin role), and review modal with required rejection comment.
   - **Module 4: HR Administration** — Interactive tabs for Employees, Departments, Leave Types, Holidays, Leave Balances Ledger, and dynamic Reports Overview.
   - **Internship Progress Dashboard** — Project header, 4-week milestone progress, weekly navigation, objectives/deliverables/acceptance criteria, 3-column Task Board (`To Do`, `In Progress`, `Done`), and local milestone submission form.
4. **Honest Backend Mode Transparency**
   - Frontend automatically probes `/api/health`. Because no local MySQL server is running in this environment, the UI explicitly displays **Local Demo Mode** (`localStorage` persistence) rather than falsely claiming live database persistence.
5. **Preserved Week 1 Deliverables**
   - `documentation/week-1-progress.md` preserved untouched.
   - Week 1 `UI Wireframes`, `Roles & Workflow`, `Design System`, and `Project Roadmap` pages remain accessible inside the sidebar under **Week 1 Foundation**.

---

## 2. Completed vs. Remaining Week 2 Items

| Item | Status | Notes |
| :--- | :---: | :--- |
| MySQL schema (`schema.sql`) & seed (`seed.sql`) | Implemented | Not yet run on live MySQL (no server installed locally) |
| Express REST API + JWT + RBAC + error handling | Implemented | Verified with mocked-pool HTTP contract tests |
| Backend `.env.example` & frontend `.env.example` | Complete | `.env` safely ignored in `.gitignore` |
| Interactive Employee, Leave, Manager & HR Admin modules | Complete | Verified in browser (`localStorage` Demo Mode) |
| Internship Progress Dashboard (W1–W4, Kanban, Submission) | Complete | Reflects actual progress honestly |
| Unit tests & API contract tests (`node --test`) | Complete | See `documentation/testing-report.md` |
| Live MySQL integration & Postman execution | Pending | Requires installing/starting MySQL 8 locally |
| Full frontend credential login screen wired to `/api/auth/login` | Planned (Week 3) | Currently uses top-bar role switcher for demo exploration |

---

## 3. Next Steps (Week 3)
1. Install/start MySQL 8 locally, import `server/sql/schema.sql` and `server/sql/seed.sql`, and configure `server/.env`.
2. Verify `/api/health` returns `200` with `database.connected: true` and test all CRUD endpoints via Postman.
3. Build a login screen connecting the React frontend directly to the live JWT-protected Express API.
4. Add a visual team leave overlap calendar for managers.
