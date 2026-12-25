# REST API Documentation — EasyLeave HR Tools

**Base URL (local dev):** `http://localhost:5000/api`  
**Content Type:** `application/json`  
**Authentication:** Bearer JWT (`Authorization: Bearer <token>`) on all routes except `/` , `/api/health`, and `/api/auth/login`.

> **Testing Status:** Endpoints are implemented in `server/src/` and verified via automated HTTP contract tests against a **mocked MySQL pool** (`server/tests/api.test.js`). Live MySQL end-to-end verification is pending local MySQL setup.

---

## 1. Standard Response Envelope

### Success
```json
{
  "success": true,
  "message": "Leave requests fetched.",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Validation failed.",
  "error": "Validation failed.",
  "details": ["End date cannot be earlier than start date."]
}
```

---

## 2. Endpoint Reference

### Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Returns service info and **real** MySQL connectivity (`200` if connected, `503` if disconnected). |

### Authentication
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates email/password with `bcryptjs` and returns signed JWT + user profile. |
| `GET` | `/api/auth/me` | Any role | Returns the currently authenticated user's profile. |

### Departments
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/departments` | Any role | Lists departments with active employee counts. |
| `POST` | `/api/departments` | `hr_admin` | Creates a new department (`name`, `code`, `description`). |
| `PUT` | `/api/departments/:id` | `hr_admin` | Updates an existing department. |
| `DELETE` | `/api/departments/:id` | `hr_admin` | Deletes a department (`409` if referenced, `404` if missing). |

### Employees
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/employees` | `manager`, `hr_admin` | Lists employees (optional `?role=` and `?departmentId=` filters). |
| `GET` | `/api/employees/:id` | `manager`, `hr_admin` | Fetches single employee record. |
| `POST` | `/api/employees` | `hr_admin` | Creates employee (hashes password, initializes current-year balances). |
| `PUT` | `/api/employees/:id` | `hr_admin` | Updates employee profile, department, role, manager, or active status. |
| `DELETE` | `/api/employees/:id` | `hr_admin` | Deletes employee record. |

### Leave Types
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/leave-types` | Any role | Lists all configured leave categories. |
| `POST` | `/api/leave-types` | `hr_admin` | Creates a new leave category (`defaultQuota >= 0`). |
| `PUT` | `/api/leave-types/:id` | `hr_admin` | Updates leave category policy & quota. |

### Leave Balances
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/leave-balances` | Any role | Lists leave balances (employees are restricted to their own records). Supports `?year=` and `?userId=`. |
| `PUT` | `/api/leave-balances` | `hr_admin` | Upserts allocated/used/carried-forward balance days with audit notes. |

### Leave Requests
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/leave-requests` | Any role | Lists requests (`?status=`, `?scope=mine\|team`). Employees see only their own. |
| `POST` | `/api/leave-requests` | Any role | Validates dates, calculates business days excluding weekends & public holidays, checks overlaps & balance, creates `Pending` request. |
| `PATCH` | `/api/leave-requests/:id/status` | Role-checked | `Pending → Cancelled` (owner or HR Admin); `Pending → Approved / Rejected` (`manager` or `hr_admin`). Approval deducts leave balance inside a MySQL transaction. |

### Holidays
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/holidays` | Any role | Lists company holidays ordered by date. |
| `POST` | `/api/holidays` | `hr_admin` | Adds a holiday (`Public`, `Optional`, or `Company`). |
| `DELETE` | `/api/holidays/:id` | `hr_admin` | Removes a holiday by ID. |

### Reports
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/reports/summary` | `manager`, `hr_admin` | Aggregated totals, approved days by leave type, and approved days by department. |

---

## 3. HTTP Status Codes

| Code | Meaning |
| :--- | :--- |
| `200` | Request succeeded |
| `201` | Resource created successfully |
| `400` | Validation error / invalid ID / insufficient balance |
| `401` | Missing, invalid, or expired JWT token |
| `403` | Authenticated user lacks required role or ownership |
| `404` | Route or target record not found |
| `409` | Duplicate unique value, date overlap, or FK conflict |
| `503` | MySQL database unreachable |
