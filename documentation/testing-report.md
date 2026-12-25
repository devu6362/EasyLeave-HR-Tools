# Testing & Quality Assurance Report — EasyLeave HR Tools

**Organization:** Indigo HR Solutions  
**Date:** December 25, 2026  
**Environment:** Windows · Node.js `v22.24.0` · npm `10.9.9` · Google Chrome (headless CDP) · Vite `6.4.6`  
**Database Environment:** No local MySQL server installed/running (`ECONNREFUSED` on `localhost:3306`)

> **Honesty Principle:** Every test result below reflects an actual command or browser check executed in this workspace. Tests against a live MySQL server are explicitly marked **Not Run / Blocked**.

---

## 1. Automated Test Summary

| Suite | Command | Tests | Pass | Fail | Scope |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Frontend date & overlap logic | `npm test` | 5 | 5 | 0 | Pure unit tests (`src/utils/dateUtils.test.js`) |
| Backend leave rules & validation | `npm --prefix server test` | 5 | 5 | 0 | Pure unit tests (`server/tests/leaveRules.test.js`) |
| Backend Express API contract | `npm --prefix server test` | 8 | 8 | 0 | HTTP integration tests via **mocked MySQL pool** (`server/tests/api.test.js`) |
| **Total Executed** | | **18** | **18** | **0** | |

### Verified API Contract Cases (`server/tests/api.test.js`)
- `GET /api/health` returns `503` with `database.connected: false` when MySQL is unreachable.
- `GET /api/health` returns `200` with `database.connected: true` when MySQL responds.
- Protected endpoints return `401` when Bearer JWT is missing.
- `POST /api/departments` returns `403` when called by an `employee` token (RBAC enforcement).
- `POST /api/leave-requests` rejects invalid payloads (`400`) and executes parameterized SQL (`?` placeholders) when given SQL-like characters in `reason`.
- `PATCH /api/leave-requests/:id/status` blocks employee self-approval (`403`), permits manager approval (`200`), and executes the balance deduction query inside a transaction.
- Deleting a missing department returns `404`; unknown routes return `404`.
- `POST /api/auth/login` rejects malformed email or empty password (`400`).

---

## 2. Production Build Verification

| Check | Command | Result | Output |
| :--- | :--- | :---: | :--- |
| Backend dependencies | `npm --prefix server install` | Pass | 93 packages installed, **0 vulnerabilities** |
| Frontend production bundle | `npm run build` | Pass | `1654 modules transformed`, 0 errors (`dist/` built cleanly) |

---

## 3. Live Browser QA (Headless Chrome CDP)

Target: Vite production preview server (`http://localhost:4173`)

| Check | Result | Notes |
| :--- | :---: | :--- |
| Employee Dashboard loads | Pass | Displays KPI cards, leave balances, recent history, upcoming holidays |
| Leave Management & live form submission | Pass | Dates `2027-02-01` → `2027-02-04` calculated `4` working days; submission succeeded and displayed confirmation toast + new row `LR-1052` |
| Role Switcher (`Employee` → `Manager` → `HR Admin`) | Pass | Updates header profile, queue authorization, and HR Admin write controls |
| Manager Dashboard approval queue | Pass | Pending badge updated dynamically from `3` to `4` after new request |
| HR Administration & Reports tab | Pass | All tabs render dynamically without errors |
| Internship Progress Dashboard | Pass | Weeks 1–4 progress, overview, 3-column task board, submission form verified |
| Preserved Week 1 pages | Pass | `UI Wireframes`, `Roles & Workflow`, `Design System`, `Project Roadmap` all load cleanly |
| Mobile viewport (`390×844`) | Pass | `MOBILE_HORIZONTAL_OVERFLOW: false`; fixed header `"Demo Mode"` badge wrapping found during visual screenshot review and resolved |
| Desktop sidebar layout | Fixed | Upgraded desktop sidebar to `lg:sticky lg:top-0 lg:h-screen` so the `"Local Demo Mode"` status card remains visible |
| Console errors & warnings | Pass | `0` errors, `0` warnings |
| Uncaught runtime exceptions | Pass | `0` exceptions |

---

## 4. Security & Configuration Audit

| Check | Result | Details |
| :--- | :---: | :--- |
| `.gitignore` excludes `.env`, `node_modules/`, `dist/`, keys | Pass | Verified in root `.gitignore` |
| No credentials committed in source | Pass | Only `.env.example` placeholder templates exist; real password hash in `seed.sql` is explicitly marked dev-only |
| SQL injection protection | Pass | All queries in `server/src/controllers/*.js` use `mysql2/promise` `?` placeholders |
| Password hashing | Pass | `bcryptjs` (10 rounds); verified real hash generated for `seed.sql` |
| Auth & role guards | Pass | JWT middleware (`authenticate`) + `requireRole(...)` tested via automated suite |
| HTTP security headers & CORS | Pass | `helmet()` and origin allowlist configured in `server/src/app.js` |

---

## 5. Live MySQL Database Check *(Not Passed — Server Absent)*

Command executed against local MySQL defaults (`localhost:3306`, `easyleave_hr`):
```text
DB_CHECK: {"connected":false,"host":"localhost","port":3306,"database":"easyleave_hr","error":"ECONNREFUSED"}
```

**Required Manual Steps to Complete Live DB Testing:**
1. Install and start MySQL 8.0+ locally.
2. Run `mysql -u root -p < server/sql/schema.sql` and `mysql -u root -p < server/sql/seed.sql`.
3. Copy `server/.env.example` to `server/.env`, enter real MySQL credentials and a strong `JWT_SECRET`.
4. Start backend (`npm --prefix server run dev`) and confirm `GET /api/health` returns HTTP `200` with `database.connected: true`.
5. Run Postman tests against all CRUD endpoints.

---

## 6. Known Limitations
- Backend live MySQL integration tests are blocked until a local MySQL instance is installed.
- Frontend currently operates in **Local Demo Mode** (`localStorage`) when `/api/health` cannot reach MySQL.
- Credential login screen (`/api/auth/login`) and live API data sync are planned for Week 3.
- Team leave overlap calendar and CSV report export are planned for Weeks 3–4.
