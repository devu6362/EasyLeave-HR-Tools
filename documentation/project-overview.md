# Project Overview — EasyLeave HR Tools

## 1. Organization & Context
- **Project Name:** EasyLeave HR Tools
- **Client / Organization:** Indigo HR Solutions
- **Project Type:** Internship Full-Stack Web Application
- **Current Phase:** Phase 2 — Build & Develop (Week 2 Implemented · Live MySQL Verification Pending)

## 2. Problem Statement
Manual leave tracking through emails and spreadsheets causes:
- Delayed manager approvals and poor visibility into team availability
- Conflicting or inaccurate leave balance calculations
- Administrative overhead for HR teams compiling monthly absence records
- Lack of a single, transparent status tracker for employees

## 3. Project Vision & Goals
**EasyLeave HR Tools** replaces fragmented leave workflows with a responsive, maintainable HR Leave Management System that:
1. Empowers **employees** to apply for leave, track balances, view upcoming holidays, and cancel eligible pending requests.
2. Enables **managers** to review incoming team requests with balance visibility and approve or reject with review comments.
3. Equips **HR administrators** with centralized tools to manage employees, departments, leave types, holidays, balance adjustments, and utilization summaries.
4. Provides an integrated **Internship Progress Dashboard** tracking Weeks 1–4 milestones, tasks, and submissions transparently.

## 4. Target Audience
| User Role | Primary Need |
| :--- | :--- |
| **Employee** | Submit time-off requests quickly and know remaining leave balances immediately. |
| **Manager** | Maintain smooth team coverage by approving/rejecting requests with balance context. |
| **HR Administrator** | Enforce company leave policies, manage holiday calendars, and maintain reliable records. |

## 5. Three-Tier Architecture
- **Frontend (`src/`):** React 19, Vite 6, Tailwind CSS v4, `lucide-react` — featuring ErrorBoundary, Toast notifications, ConfirmModal, role switcher, API health probe, and transparent browser Demo Mode (`localStorage`).
- **Backend API (`server/src/`):** Node.js & Express.js 5 REST API with Helmet, CORS, `bcryptjs`, JWT authentication, role-based access control, validation, centralized error handling, and `mysql2/promise` connection pooling.
- **Database (`server/sql/`):** Normalized MySQL 8.0+ relational schema (`departments`, `users`, `leave_types`, `leave_balances`, `leave_requests`, `holidays`).

## 6. Design Direction
- **Visual Style:** Clean, calm, professional HR management dashboard
- **Primary Palette:** Teal (`#0F766E`, `#0D9488`, `#14B8A6`) paired with crisp White (`#FFFFFF`) and Soft Slate (`#F8FAFC`)
- **Typography:** `Plus Jakarta Sans` (display headings) and `Inter` (readable body/table UI)
- **Responsiveness:** Mobile-first layout with collapsible drawer sidebar on mobile/tablet and persistent sidebar on desktop (`lg+`).

## 7. Implementation Honesty Note
- **Implemented & Verified:** All 4 HR frontend modules, the Internship Progress Dashboard, preserved Week 1 deliverables, frontend/backend unit tests, backend HTTP contract tests (mocked pool), and Vite production build.
- **Implemented but Not Live-DB Tested:** MySQL schema, seed SQL, and Express `mysql2` queries (pending local MySQL 8 server setup).
- **Planned (Week 3–4):** Full JWT login screen connected to live MySQL API, team leave overlap calendar, and CSV report export.
