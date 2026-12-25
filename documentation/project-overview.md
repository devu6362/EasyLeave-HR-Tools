# Project Overview — EasyLeave HR Tools

## 1. Organization & Context
- **Project Name:** EasyLeave HR Tools
- **Client / Organization:** Indigo HR Solutions
- **Project Type:** Internship Full-Stack Web Application
- **Current Phase:** Phase 1 — Foundation & Discovery (Week 1)

## 2. Problem Statement
Manual leave tracking through emails and spreadsheets leads to:
- Delayed manager approvals and poor visibility into team availability
- Conflicting or inaccurate leave balance calculations
- Administrative overhead for HR teams compiling monthly absence records
- Lack of a single, transparent status tracker for employees

## 3. Project Vision & Goals
**EasyLeave HR Tools** aims to replace fragmented leave processes with a modern, responsive, and easy-to-use HR Leave Management System that:
1. Empowers **employees** to apply for leave, view remaining balances, and track request statuses in seconds.
2. Enables **managers** to review incoming team requests quickly and approve or reject with clear context.
3. Equips **HR administrators** with centralized tools to configure leave policies, manage employee records and quotas, and generate accurate reports.

## 4. Target Audience
| User Role | Primary Need |
| :--- | :--- |
| **Employee** | Submit time-off requests quickly and know remaining leave balances immediately. |
| **Manager** | Maintain smooth team coverage by approving/rejecting requests with overlap visibility. |
| **HR Administrator** | Enforce company leave policies, manage holiday calendars, and maintain reliable records. |

## 5. Planned Technology Architecture
In future phases, the application will follow a clean three-tier architecture:
- **Frontend (Week 1+):** React, HTML5, CSS3, JavaScript, Tailwind CSS (bundled with Vite)
- **Backend API (Phase 2):** Node.js & Express.js REST API tested via Postman
- **Database (Phase 2):** MySQL relational database for users, leave types, balances, requests, and holidays
- **Version Control:** Git & GitHub

## 6. Week 1 Scope Boundaries

### In Scope (Week 1)
- Project folder initialization and clean beginner-friendly structure
- Frontend development environment setup (React + Vite + Tailwind CSS + `lucide-react`)
- Requirements analysis, user roles, and leave workflow definition
- Three-phase development roadmap and Week 1 task checklist
- Responsive Teal & White dashboard UI foundation and low-fidelity wireframes
- Complete Week 1 Markdown documentation and README

### Out of Scope (Deferred to Phase 2+)
- Login, registration, or role-based authentication
- Functional leave application submission or form validation
- Working manager approval / rejection state changes
- Node.js / Express.js backend implementation
- MySQL database creation or connection
- Postman API test collections

## 7. Design Direction
- **Visual Style:** Clean, calm, professional HR management dashboard
- **Primary Palette:** Teal (`#0F766E`, `#0D9488`, `#14B8A6`) paired with crisp White (`#FFFFFF`) and Soft Slate (`#F8FAFC`)
- **Typography:** `Plus Jakarta Sans` (display headings) and `Inter` (readable body/table UI)
- **Responsiveness:** Mobile-first layout with collapsible drawer sidebar on smaller viewports and persistent sidebar on desktop (`lg+`).
