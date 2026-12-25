# Development Roadmap — EasyLeave HR Tools

This roadmap organizes the internship project into **three structured phases** to ensure steady, maintainable progress.

---

## Phase Overview

```mermaid
flowchart LR
    P1["Phase 1<br/>Foundation & Discovery<br/>(Week 1 Active)"] --> P2["Phase 2<br/>Build & Develop<br/>(Week 2+ Planned)"]
    P2 --> P3["Phase 3<br/>Review & Deliver<br/>(Final Phase Planned)"]
```

---

## Phase 1: Foundation & Discovery *(Current — Week 1)*

**Goal:** Initialize the project cleanly, align on requirements, design the visual foundation, and prepare complete planning documentation.

### Key Deliverables
- Project folder structure (`EasyLeave-HR-Tools/`)
- Frontend tooling configured (React 19, Vite 6, Tailwind CSS v4, `lucide-react`)
- Requirements analysis documenting Employee, Manager, and HR Administrator roles
- Basic 5-step leave management workflow
- Responsive Teal & White dashboard UI foundation (static sample data)
- Initial wireframes for Employee Dashboard and Leave Management Interface
- Complete documentation suite (`README.md` + `documentation/*.md`)

### Week 1 Task Checklist
- [x] Create `EasyLeave-HR-Tools` project folder
- [x] Set up frontend development environment (React + Vite + Tailwind CSS)
- [x] Install only required Week 1 frontend dependencies
- [x] Create clean, organized folder structure matching project standards
- [x] Identify three core user roles: Employee, Manager, HR Administrator
- [x] Document main features per role and basic leave-management workflow
- [x] Prepare 3-phase development roadmap and Week 1 checklist
- [x] Establish Teal & White color palette and typography (`Plus Jakarta Sans` + `Inter`)
- [x] Build responsive navigation layout (desktop sidebar + mobile drawer)
- [x] Create initial dashboard UI and read-only wireframe previews
- [x] Prepare `README.md`, `project-overview.md`, `requirements.md`, `development-roadmap.md`, and `week-1-progress.md`
- [x] Run production build & verify dev server runs cleanly *(verified: Vite v6.4.6 production build succeeded with 0 errors)*

---

## Phase 2: Build & Develop *(Planned — Week 2 onwards)*

**Goal:** Implement the full-stack application connecting React, Node.js/Express, and MySQL.

### Suggested Weekly Breakdown
- **Week 2 — Database & Backend Setup**
  - Initialize Node.js + Express.js backend server (`server/` folder or dedicated API structure)
  - Design and create MySQL schema (`users`, `departments`, `leave_types`, `leave_balances`, `leave_requests`, `holidays`)
  - Configure environment variables (`.env`) and database connection pool
  - Build foundational REST API endpoints and test with **Postman**
- **Week 3 — Authentication & Core Employee Flows**
  - Implement secure login & role-based access control
  - Connect Employee Dashboard to live APIs and MySQL data
  - Build working *Apply for Leave* form with client & server validation
  - Enable viewing personal leave history and cancelling pending requests
- **Week 4 — Manager & HR Admin Workflows**
  - Build working Manager Approval Queue (approve/reject with comments and atomic balance deduction)
  - Build HR Administrator modules (employee directory, leave policy/quota configuration, holiday calendar)
  - Add search, filtering, and basic reporting views

---

## Phase 3: Review & Deliver *(Planned — Final Phase)*

**Goal:** Verify reliability, polish usability, finalize documentation, and prepare the internship presentation.

### Key Deliverables
- End-to-end functional testing (UI + Postman API regression suite)
- Responsive UI QA across desktop, tablet, and mobile viewports
- Security & edge-case checks (insufficient balance, overlapping dates, unauthorized access)
- Bug fixes, code cleanup, and final README updates
- Git/GitHub repository review and internship demo presentation
