# Week 3 Role-Based Access Control (RBAC) Documentation

**Roles:** `employee` · `manager` · `hr_admin`  
**Enforcement Layer:** Express JWT middleware (`authenticate`, `requireRole`) + Controller ownership/team checks + Frontend UI guards.

> **Security Rule:** Frontend button disabling improves UX, but **every permission is enforced on the backend API** using the verified JWT payload (`req.user.id`, `req.user.role`).

---

## 1. Permission Matrix

| Capability / Endpoint | Employee | Manager | HR Admin | Enforcement |
| :--- | :---: | :---: | :---: | :--- |
| `POST /api/auth/login` | Public | Public | Public | Valid email + `bcryptjs` password check |
| `GET /api/auth/me` | Own | Own | Own | `authenticate` |
| `POST /api/leave-requests` | Own | Own | Own | `authenticate` + active leave type check |
| `GET /api/leave-requests` | Own only | Team + own | All | Scoped SQL `WHERE` clause |
| `GET /api/leave-requests/:id` | Own only (`403` other) | Assigned team + own (`403` other) | All | Controller ownership check |
| `PATCH /api/leave-requests/:id/status` → `Cancelled` | Own only (`403` other) | Own only | Any Pending | `canTransitionStatus(...)` |
| `PATCH /api/leave-requests/:id/status` → `Approved/Rejected` | **Denied (`403`)** | Assigned team only (**no self-approval**, `403` unassigned) | Any except **own request** (`403`) | `canTransitionStatus` + `manager_id` check |
| `GET /api/leave-balances` | Own only | Team/query | All | Controller user filter |
| `PUT /api/leave-balances` | **Denied (`403`)** | **Denied (`403`)** | Allowed | `requireRole('hr_admin')` |
| `GET /api/employees` | **Denied (`403`)** | Allowed | Allowed | `requireRole('manager', 'hr_admin')` |
| `POST/PUT/DELETE /api/employees` | **Denied (`403`)** | **Denied (`403`)** | Allowed | `requireRole('hr_admin')` |
| `POST/PUT/DELETE /api/departments` | **Denied (`403`)** | **Denied (`403`)** | Allowed | `requireRole('hr_admin')` |
| `POST/PUT/PATCH /api/leave-types` | **Denied (`403`)** | **Denied (`403`)** | Allowed | `requireRole('hr_admin')` |
| `GET /api/reports/summary` | **Denied (`403`)** | Allowed | Allowed | `requireRole('hr_admin', 'manager')` |
| `GET /api/notifications/email-logs` | Own requests | Team + own | All | Scoped SQL `WHERE` clause |

---

## 2. Verified Negative Security Cases (`server/tests/emailAndRbac.test.js`)

- Unauthenticated request to `/api/leave-requests` or `/api/notifications/email-logs` → **`401 Unauthorized`**
- Employee reading another employee's request (`GET /api/leave-requests/4`) → **`403 Forbidden`**
- Employee calling `GET /api/employees` or `GET /api/reports/summary` → **`403 Forbidden`**
- Employee calling `PATCH /api/leave-requests/1/status` (`Approved`) → **`403 Forbidden`**
- Manager calling `POST /api/departments` (HR Admin route) → **`403 Forbidden`**
- Manager attempting to approve **their own** leave request (`LR-50`) → **`403 Forbidden`** (`You cannot approve or reject your own leave request.`)
- Manager attempting to approve an **unassigned** employee's request (`LR-60`) → **`403 Forbidden`** (`You can only approve or reject leave requests from your assigned team members.`)
