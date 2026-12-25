# EasyLeave HR Tools

**Organization:** Indigo HR Solutions  
**Project Type:** HR Leave Management System (Internship Project)  
**Current Phase:** Week 1 – Project Setup, Planning & Foundation

> **Important Notice:** This repository currently contains the **initial frontend foundation** for Week 1 only. User authentication, backend REST APIs (Node.js/Express.js), working leave submission/approval workflows, and MySQL database functionality are **not yet implemented**.

---

## Project Description

**EasyLeave HR Tools** is a modern, responsive HR Leave Management System being built for **Indigo HR Solutions**. The application replaces manual spreadsheets and email threads with a clear, centralized workflow for employees, managers, and HR administrators.

The Week 1 build establishes a clean project architecture, comprehensive requirements and planning documentation, a **Teal & White** design system, a responsive navigation layout, and low-fidelity wireframes.

---

## Project Objectives

- Build a clean, intuitive, and responsive HR leave management interface.
- Give employees self-service tools to apply for leave, check balances, and track statuses.
- Provide managers with a streamlined queue to review, approve, or reject team leave requests.
- Equip HR administrators with centralized policy, quota, holiday, and reporting tools.
- Maintain beginner-friendly, modular code and clear technical documentation throughout development.

---

## Features Planned

- Secure login and role-based access control
- Employee leave balance dashboard and annual quota tracking
- Leave application form with date validation and overlap checks
- Real-time leave status tracking (`Pending`, `Approved`, `Rejected`, `Cancelled`)
- Manager review and approval/rejection queue with comments
- Team leave overlap calendar
- HR employee directory, leave policy configuration, and holiday calendar management
- Monthly and annual HR leave utilization reports

---

## User Roles

| Role | Planned Responsibilities |
| :--- | :--- |
| **Employee** | Apply for leave, view remaining leave balances, track application status, cancel eligible pending requests, and view company holidays. |
| **Manager** | View team leave requests, approve or reject requests with comments, monitor team coverage/overlaps, and review absence history. |
| **HR Administrator** | Manage employee profiles and manager mappings, configure leave types/quotas/holidays, adjust balances with audit notes, and generate HR reports. |

---

## Technology Stack

| Layer | Technology | Status |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+), React 19 | Active (Week 1) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Active (Week 1) |
| **Icons** | `lucide-react` | Active (Week 1) |
| **Build Tool** | Vite 6 | Active (Week 1) |
| **Backend** | Node.js & Express.js | Planned (Phase 2) |
| **Database** | MySQL | Planned (Phase 2) |
| **API Testing** | Postman | Planned (Phase 2) |
| **Version Control** | Git & GitHub | Active |

---

## Project Folder Structure

```text
EasyLeave-HR-Tools/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── indigo-logo.svg
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── LeaveBalanceCard.jsx
│   │   ├── PlaceholderBadge.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── pages/
│   │   ├── DashboardPage.jsx
│   │   ├── DesignSystemPage.jsx
│   │   ├── LeaveManagementPreviewPage.jsx
│   │   ├── RoadmapPage.jsx
│   │   └── RolesWorkflowPage.jsx
│   ├── styles/
│   │   └── index.css
│   ├── App.jsx
│   └── main.jsx
├── documentation/
│   ├── project-overview.md
│   ├── requirements.md
│   ├── development-roadmap.md
│   └── week-1-progress.md
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher recommended; verified with v22.24.0)
- **npm** (v9 or higher recommended; verified with v10.9.9)
- **Git**

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/EasyLeave-HR-Tools.git

# 2. Navigate into the project directory
cd EasyLeave-HR-Tools

# 3. Install frontend dependencies
npm install
```

---

## How to Run the Application

```bash
# Start the local Vite development server
npm run dev
```

Open the local URL displayed in your terminal (typically `http://localhost:5173`).

### Additional Commands

```bash
# Build a production bundle (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

---

## Current Development Status

- **Week 1:** Completed
- **Week 2:** Pending
- **Week 3:** Pending
- **Week 4:** Pending

> **Current Build Scope:** Frontend UI foundation only (static sample data). Authentication, backend APIs, working leave submission/approval logic, and MySQL database integration are **not yet implemented**.

---

## Development Roadmap

1. **Phase 1 — Foundation & Discovery (Week 1 · Completed)**
   - Project setup, tooling, requirements analysis, user roles, roadmap, Teal & White UI foundation, wireframes, and documentation.
2. **Phase 2 — Build & Develop (Weeks 2–4 · Pending)**
   - Node.js & Express.js REST API, MySQL database schema, authentication & role-based access, working leave submission/tracking, manager approvals, and HR admin tools.
3. **Phase 3 — Review & Deliver (Final Phase · Pending)**
   - End-to-end testing (UI + Postman), responsive QA, bug fixes, documentation polish, and final presentation.

See the full plan in [documentation/development-roadmap.md](documentation/development-roadmap.md).

---

## Week 1 Completed Deliverables

- Project folder initialized with clean, beginner-friendly structure
- React 19, Vite 6, Tailwind CSS v4, and `lucide-react` configured
- Requirements documented for **Employee**, **Manager**, and **HR Administrator** roles
- Basic 5-step leave-management workflow documented
- Three-phase development roadmap and Week 1 checklist created
- Responsive **Teal & White** dashboard UI foundation built (`Dashboard Overview`, `Leave UI Wireframe`, `Roles & Workflow`, `Design System`, `Project Roadmap`)
- Initial wireframes prepared for the Employee Dashboard and Leave Management Interface
- Complete documentation suite created:
  - [Project Overview](documentation/project-overview.md)
  - [Requirements & Wireframes](documentation/requirements.md)
  - [Development Roadmap](documentation/development-roadmap.md)
  - [Week 1 Progress Report](documentation/week-1-progress.md)
- Production build verified with zero errors

---

## Upcoming Week 2 Development Tasks

- Initialize the **Node.js + Express.js** backend API server
- Design and create the **MySQL** database schema (`users`, `departments`, `leave_types`, `leave_balances`, `leave_requests`, `holidays`)
- Configure environment variables (`.env`) and MySQL connection pool
- Build foundational REST API endpoints and test them with **Postman**
- Prepare authentication and role-based access architecture for Week 3
