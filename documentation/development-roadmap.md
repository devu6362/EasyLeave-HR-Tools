# Development Roadmap — EasyLeave HR Tools

This roadmap organizes the internship project into **three structured phases** across four weekly milestones.

---

## Phase Overview

```mermaid
flowchart LR
    P1["Phase 1<br/>Foundation & Discovery<br/>(Week 1 · Completed)"] --> P2["Phase 2<br/>Build & Develop<br/>(Week 2 Active · W3 Planned)"]
    P2 --> P3["Phase 3<br/>Review & Deliver<br/>(Week 4 Planned)"]
```

---

## Phase 1: Foundation & Discovery *(Week 1 — Completed & Preserved)*
- [x] Create `EasyLeave-HR-Tools` project folder and Git repo
- [x] Configure React 19, Vite 6, Tailwind CSS v4, and `lucide-react`
- [x] Identify Employee, Manager, and HR Administrator roles & 5-step workflow
- [x] Establish Teal & White design system tokens & typography
- [x] Build responsive layout and Week 1 wireframe previews
- [x] Complete Week 1 planning docs and `week-1-progress.md`

---

## Phase 2: Build & Develop *(Weeks 2–3)*

### Week 2 — Backend Architecture, Database Schema & Interactive HR Modules *(Implemented · Live MySQL Pending)*
- [x] Build Node.js + Express.js backend architecture under `server/`
- [x] Author normalized MySQL schema (`server/sql/schema.sql`) and seed data (`server/sql/seed.sql`) for 6 tables
- [x] Add `.env.example` (frontend & backend), connection pooling, Helmet, CORS, JWT, and RBAC middleware
- [x] Upgrade Employee Dashboard, Leave Management, Manager Dashboard, and HR Administration to interactive workflows
- [x] Add Internship Progress Dashboard (Header, Milestones W1–W4, Weekly Overview, 3-Column Task Board, Submission Form)
- [x] Add automated frontend unit tests, backend rule tests, and mocked-pool API contract tests
- [x] Author `database-design.md`, `api-documentation.md`, `testing-report.md`, and `week-2-progress.md`
- [ ] Install/start MySQL 8 locally, import SQL files, and execute live DB + Postman verification

### Week 3 — Live Integration, Auth UI & Team Calendar *(Planned)*
- [ ] Build login page connected to live `POST /api/auth/login` with JWT session persistence
- [ ] Switch frontend CRUD modules to live MySQL API calls when authenticated
- [ ] Implement visual team leave overlap calendar for managers
- [ ] Export verified Postman collection into `documentation/`

---

## Phase 3: Review & Deliver *(Week 4 — Planned)*
- [ ] Add CSV export for HR Admin utilization reports
- [ ] Execute final cross-browser and responsive QA audit
- [ ] Add audit log history for HR balance adjustments
- [ ] Finalize presentation deck and complete internship handover
