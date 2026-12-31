import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

/**
 * HTTP integration & contract tests against a MOCKED MySQL pool.
 * NOTE: These tests verify routing, JWT auth, RBAC, validation, error handling,
 * and parameterized query usage WITHOUT claiming a live MySQL instance was tested.
 */

function createMockPool({ failHealth = false, inactiveLeaveType = false, alreadyDeducted = false } = {}) {
  const capturedQueries = [];
  const pool = {
    capturedQueries,
    async query(sql) {
      capturedQueries.push({ sql, params: [] });
      if (failHealth) {
        const err = new Error('connect ECONNREFUSED 127.0.0.1:3306');
        err.code = 'ECONNREFUSED';
        throw err;
      }
      if (sql.includes('SELECT 1')) return [[{ ok: 1 }]];
      return [[]];
    },
    async execute(sql, params = []) {
      capturedQueries.push({ sql, params });
      if (sql.includes('FROM leave_types WHERE id = ? LIMIT 1')) {
        return [[{ id: params[0], name: 'Archived Leave', is_active: inactiveLeaveType ? 0 : 1 }]];
      }
      if (sql.includes('INSERT INTO leave_types')) return [{ insertId: 12 }];
      if (sql.includes('UPDATE leave_types') && Number(params[params.length - 1]) === 999) {
        return [{ affectedRows: 0 }];
      }
      if (sql.includes('UPDATE leave_types')) return [{ affectedRows: 1 }];
      if (sql.includes('FROM holidays') && sql.includes('BETWEEN')) return [[]];
      if (sql.includes('FROM leave_requests') && sql.includes('WHERE user_id = ?')) return [[]];
      if (sql.includes('FROM leave_balances') && sql.includes('LIMIT 1')) {
        return [[{ allocated_days: 16, used_days: 6, carried_forward_days: 0 }]];
      }
      if (sql.includes('INSERT INTO leave_requests')) return [{ insertId: 99 }];
      if (sql.includes('FROM users u') && sql.includes('WHERE u.id = ? LIMIT 1')) return [[]];
      if (sql.includes('DELETE FROM departments')) return [{ affectedRows: 0 }];
      return [[]];
    },
    async getConnection() {
      return {
        async beginTransaction() {},
        async commit() {},
        async rollback() {},
        release() {},
        async execute(sql, params = []) {
          capturedQueries.push({ sql, params });
          if (sql.includes('WHERE lr.id = ? FOR UPDATE') || sql.includes('FROM leave_requests WHERE id = ? FOR UPDATE')) {
            return [[{
              id: 1,
              request_code: 'LR-1042',
              user_id: 3,
              manager_id: 2,
              leave_type_id: 1,
              leave_type_name: 'Annual Leave',
              employee_name: 'Aarav Sharma',
              employee_email: 'aarav.sharma@indigohr.demo',
              start_date: '2027-01-12',
              end_date: '2027-01-14',
              total_days: 3,
              status: 'Pending',
              balance_deducted: alreadyDeducted ? 1 : 0,
            }]];
          }
          if (sql.includes('FROM leave_balances') && sql.includes('FOR UPDATE')) {
            return [[{ id: 10, allocated_days: 16, used_days: 6, carried_forward_days: 0 }]];
          }
          return [{ affectedRows: 1 }];
        },
      };
    },
  };
  return pool;
}

function makeToken(role = 'employee', id = 3) {
  return jwt.sign({ sub: id, email: 'test@indigohr.demo', role, fullName: 'Test User' }, env.jwt.secret, {
    expiresIn: '1h',
  });
}

async function withServer(pool, fn) {
  const app = createApp(pool);
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/health returns 503 and honest disconnected status when MySQL is unreachable', async () => {
  const pool = createMockPool({ failHealth: true });
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.database.connected, false);
  });
});

test('GET /api/health returns 200 when database responds', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.database.connected, true);
  });
});

test('Protected routes return 401 without Bearer token', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/leave-requests`);
    assert.equal(res.status, 401);
  });
});

test('RBAC blocks Employee from HR Admin endpoints (403)', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${makeToken('employee', 3)}`,
      },
      body: JSON.stringify({ name: 'Security', code: 'SEC' }),
    });
    assert.equal(res.status, 403);
  });
});

test('POST /api/leave-requests validates input and uses parameterized SQL', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const token = makeToken('employee', 3);

    // Invalid payload
    const badRes = await fetch(`${base}/api/leave-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ leaveTypeId: 1, startDate: '2027-01-20', endDate: '2027-01-10', reason: 'no' }),
    });
    assert.equal(badRes.status, 400);

    // Valid payload (with SQL-like text inside reason to confirm parameterized binding)
    const maliciousReason = "Family trip'; DROP TABLE users; --";
    const okRes = await fetch(`${base}/api/leave-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        leaveTypeId: 1,
        startDate: '2027-02-01',
        endDate: '2027-02-03',
        reason: maliciousReason,
      }),
    });
    assert.equal(okRes.status, 201);
    const body = await okRes.json();
    assert.equal(body.data.total_days, 3);

    const insertQuery = pool.capturedQueries.find((q) =>
      q.sql.includes('INSERT INTO leave_requests')
    );
    assert.ok(insertQuery, 'Insert query should have executed');
    assert.equal(insertQuery.sql.includes('DROP TABLE'), false, 'SQL must use ? placeholders');
    assert.ok(insertQuery.params.includes(maliciousReason));
  });
});

test('PATCH /api/leave-requests/:id/status rejects Employee approval (403) and permits Manager approval (200)', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const empRes = await fetch(`${base}/api/leave-requests/1/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${makeToken('employee', 3)}`,
      },
      body: JSON.stringify({ status: 'Approved' }),
    });
    assert.equal(empRes.status, 403);

    const mgrRes = await fetch(`${base}/api/leave-requests/1/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${makeToken('manager', 2)}`,
      },
      body: JSON.stringify({ status: 'Approved', reviewComment: 'Looks good.' }),
    });
    assert.equal(mgrRes.status, 200);
    const body = await mgrRes.json();
    assert.equal(body.data.status, 'Approved');
    assert.ok(
      pool.capturedQueries.some((q) => q.sql.includes('UPDATE leave_balances SET used_days')),
      'Balance deduction query must run inside approval transaction'
    );
  });
});

test('DELETE missing department returns 404 and unknown routes return 404', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const notFound = await fetch(`${base}/api/nonexistent`);
    assert.equal(notFound.status, 404);

    const missingDept = await fetch(`${base}/api/departments/999`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${makeToken('hr_admin', 1)}` },
    });
    assert.equal(missingDept.status, 404);
  });
});

test('POST /api/auth/login rejects malformed email or empty password', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    });
    assert.equal(res.status, 400);
  });
});

test('Leave Type CRUD enforces HR Admin RBAC, validation, and status toggle', async () => {
  const pool = createMockPool();
  await withServer(pool, async (base) => {
    const hrToken = makeToken('hr_admin', 1);
    const empToken = makeToken('employee', 3);

    // Employee blocked from adding leave type
    const empRes = await fetch(`${base}/api/leave-types`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${empToken}` },
      body: JSON.stringify({ name: 'Study Leave', code: 'STL', defaultQuota: 4 }),
    });
    assert.equal(empRes.status, 403);

    // Invalid negative quota rejected
    const badQuota = await fetch(`${base}/api/leave-types`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hrToken}` },
      body: JSON.stringify({ name: 'Study Leave', code: 'STL', defaultQuota: -3 }),
    });
    assert.equal(badQuota.status, 400);

    // Carry-forward exceeding quota rejected
    const badCarry = await fetch(`${base}/api/leave-types`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hrToken}` },
      body: JSON.stringify({ name: 'Study Leave', code: 'STL', defaultQuota: 4, carryForwardMax: 6 }),
    });
    assert.equal(badCarry.status, 400);

    // Valid creation succeeds and provisions balances
    const okCreate = await fetch(`${base}/api/leave-types`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hrToken}` },
      body: JSON.stringify({ name: 'Study Leave', code: 'STL', defaultQuota: 4, carryForwardMax: 1 }),
    });
    assert.equal(okCreate.status, 201);
    assert.ok(pool.capturedQueries.some((q) => q.sql.includes('INSERT IGNORE INTO leave_balances')));

    // Missing leave type returns 404 on edit
    const missingEdit = await fetch(`${base}/api/leave-types/999`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hrToken}` },
      body: JSON.stringify({ name: 'Study Leave', code: 'STL', defaultQuota: 5 }),
    });
    assert.equal(missingEdit.status, 404);

    // Toggle active status works
    const toggleRes = await fetch(`${base}/api/leave-types/12/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hrToken}` },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(toggleRes.status, 200);
    const toggleBody = await toggleRes.json();
    assert.equal(toggleBody.data.is_active, 0);
  });
});

test('POST /api/leave-requests blocks inactive leave types (400)', async () => {
  const pool = createMockPool({ inactiveLeaveType: true });
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/leave-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${makeToken('employee', 3)}` },
      body: JSON.stringify({
        leaveTypeId: 5,
        startDate: '2027-02-01',
        endDate: '2027-02-02',
        reason: 'Requesting an inactive leave category.',
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /inactive/i);
  });
});

test('PATCH /api/leave-requests/:id/status blocks duplicate balance deduction (409)', async () => {
  const pool = createMockPool({ alreadyDeducted: true });
  await withServer(pool, async (base) => {
    const res = await fetch(`${base}/api/leave-requests/1/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${makeToken('manager', 2)}` },
      body: JSON.stringify({ status: 'Approved' }),
    });
    assert.equal(res.status, 409);
    const body = await res.json();
    assert.match(body.message, /already been deducted/i);
  });
});
