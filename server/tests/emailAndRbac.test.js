import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { createEmailService } from '../src/services/emailService.js';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

function makeToken(role = 'employee', id = 3, fullName = 'Test User') {
  return jwt.sign({ sub: id, email: 'test@indigohr.demo', role, fullName }, env.jwt.secret, {
    expiresIn: '1h',
  });
}

async function withServer(pool, options, fn) {
  const app = createApp(pool, options);
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('Email service sends submission, approval, and rejection via Nodemailer test transport', async () => {
  const capturedLogs = [];
  const sentMessages = [];
  const pool = {
    async execute(sql, params) {
      if (sql.includes('SELECT id, status FROM email_notifications')) return [[]];
      if (sql.includes('INSERT INTO email_notifications')) {
        capturedLogs.push({ sql, params });
        return [{ insertId: capturedLogs.length }];
      }
      return [[]];
    },
  };

  const jsonTransport = nodemailer.createTransport({ jsonTransport: true });
  const wrappedTransport = {
    async sendMail(msg) {
      const info = await jsonTransport.sendMail(msg);
      sentMessages.push(JSON.parse(info.message));
      return info;
    },
  };

  const emailService = createEmailService({ pool, customTransporter: wrappedTransport });

  const subRes = await emailService.sendLeaveSubmitted({
    leaveRequestId: 101,
    recipientEmail: 'priya.nair@indigohr.demo',
    managerName: 'Priya Nair',
    employeeName: 'Aarav Sharma',
    leaveTypeName: 'Annual Leave',
    startDate: '2027-02-01',
    endDate: '2027-02-03',
    totalDays: 3,
    reason: 'Family <script>alert(1)</script> trip',
    requestCode: 'LR-1101',
  });
  assert.equal(subRes.sent, true);
  assert.equal(subRes.status, 'sent');
  assert.ok(sentMessages[0].html.includes('&lt;script&gt;'), 'HTML must escape user input');

  // Duplicate notification prevention
  const dupRes = await emailService.sendLeaveSubmitted({
    leaveRequestId: 101,
    recipientEmail: 'priya.nair@indigohr.demo',
    managerName: 'Priya Nair',
    employeeName: 'Aarav Sharma',
    leaveTypeName: 'Annual Leave',
    startDate: '2027-02-01',
    endDate: '2027-02-03',
    totalDays: 3,
    reason: 'Retry duplicate',
    requestCode: 'LR-1101',
  });
  assert.equal(dupRes.duplicate, true);
  assert.equal(dupRes.status, 'duplicate_prevented');
  assert.equal(sentMessages.length, 1);

  const appRes = await emailService.sendLeaveApproved({
    leaveRequestId: 101,
    recipientEmail: 'aarav.sharma@indigohr.demo',
    employeeName: 'Aarav Sharma',
    leaveTypeName: 'Annual Leave',
    startDate: '2027-02-01',
    endDate: '2027-02-03',
    totalDays: 3,
    requestCode: 'LR-1101',
    reviewerName: 'Priya Nair',
    reviewComment: 'Approved with handover.',
  });
  assert.equal(appRes.sent, true);
  assert.match(sentMessages[1].subject, /Approved/);

  const rejRes = await emailService.sendLeaveRejected({
    leaveRequestId: 102,
    recipientEmail: 'rohan@indigohr.demo',
    employeeName: 'Rohan Kulkarni',
    leaveTypeName: 'Sick Leave',
    startDate: '2027-02-10',
    endDate: '2027-02-10',
    totalDays: 1,
    requestCode: 'LR-1102',
    reviewerName: 'Priya Nair',
    reviewComment: 'Coverage gap during release window.',
  });
  assert.equal(rejRes.sent, true);
  assert.match(sentMessages[2].text, /Coverage gap during release window/);
});

test('Email service handles SMTP failures gracefully without crashing', async () => {
  const loggedStatuses = [];
  const pool = {
    async execute(sql, params) {
      if (sql.includes('SELECT id, status FROM email_notifications')) return [[]];
      if (sql.includes('INSERT INTO email_notifications')) {
        loggedStatuses.push(params[4]);
        return [{ insertId: 1 }];
      }
      return [[]];
    },
  };
  const failingTransport = {
    async sendMail() {
      throw new Error('SMTP connection timeout');
    },
  };
  const service = createEmailService({ pool, customTransporter: failingTransport });
  const res = await service.sendLeaveSubmitted({
    leaveRequestId: 205,
    recipientEmail: 'mgr@indigohr.demo',
    managerName: 'Priya Nair',
    employeeName: 'Aarav Sharma',
    leaveTypeName: 'Casual Leave',
    startDate: '2027-03-01',
    endDate: '2027-03-01',
    totalDays: 1,
    reason: 'Personal work',
    requestCode: 'LR-1205',
  });
  assert.equal(res.sent, false);
  assert.equal(res.status, 'failed');
  assert.match(res.error, /timeout/i);
  assert.equal(loggedStatuses[0], 'failed');
});

test('Email service honestly skips when SMTP credentials are not configured', async () => {
  const service = createEmailService({ pool: null, customTransporter: null });
  const res = await service.sendLeaveSubmitted({
    leaveRequestId: 300,
    recipientEmail: 'mgr@indigohr.demo',
    managerName: 'Priya Nair',
    employeeName: 'Aarav Sharma',
    leaveTypeName: 'Annual Leave',
    startDate: '2027-04-01',
    endDate: '2027-04-02',
    totalDays: 2,
    reason: 'Trip',
    requestCode: 'LR-1300',
  });
  assert.equal(res.sent, false);
  assert.equal(res.status, 'skipped');
});

test('RBAC blocks Manager self-approval, unassigned team approval, HR routes, and cross-employee reads', async () => {
  const pool = {
    async execute(sql, params) {
      if (sql.includes('WHERE lr.id = ? LIMIT 1')) {
        // Request belongs to employee id 4 with manager id 99
        return [[{
          id: Number(params[0]),
          user_id: 4,
          manager_id: 99,
          employee_name: 'Ananya Verma',
          status: 'Pending',
        }]];
      }
      if (sql.includes('FROM email_notifications')) return [[]];
      return [[]];
    },
    async getConnection() {
      return {
        async beginTransaction() {},
        async commit() {},
        async rollback() {},
        release() {},
        async execute(sql, params) {
          const reqId = Number(params[0]);
          if (reqId === 50) {
            // Manager's OWN request (user_id === 2)
            return [[{
              id: 50,
              request_code: 'LR-50',
              user_id: 2,
              manager_id: 1,
              leave_type_id: 1,
              start_date: '2027-02-01',
              end_date: '2027-02-02',
              total_days: 2,
              status: 'Pending',
              balance_deducted: 0,
            }]];
          }
          // Unassigned employee (manager_id === 99, not 2)
          return [[{
            id: reqId,
            request_code: `LR-${reqId}`,
            user_id: 6,
            manager_id: 99,
            leave_type_id: 1,
            start_date: '2027-02-01',
            end_date: '2027-02-02',
            total_days: 2,
            status: 'Pending',
            balance_deducted: 0,
          }]];
        },
      };
    },
  };

  await withServer(pool, {}, async (base) => {
    const empToken = makeToken('employee', 3, 'Aarav');
    const mgrToken = makeToken('manager', 2, 'Priya');

    // Employee blocked from another employee's record
    const otherRead = await fetch(`${base}/api/leave-requests/4`, {
      headers: { Authorization: `Bearer ${empToken}` },
    });
    assert.equal(otherRead.status, 403);

    // Employee blocked from manager/HR endpoints
    assert.equal(
      (await fetch(`${base}/api/employees`, { headers: { Authorization: `Bearer ${empToken}` } })).status,
      403
    );
    assert.equal(
      (await fetch(`${base}/api/reports/summary`, { headers: { Authorization: `Bearer ${empToken}` } })).status,
      403
    );

    // Manager blocked from HR Admin endpoints
    const hrCreate = await fetch(`${base}/api/departments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mgrToken}` },
      body: JSON.stringify({ name: 'Legal', code: 'LGL' }),
    });
    assert.equal(hrCreate.status, 403);

    // Manager blocked from approving their OWN leave request
    const selfApprove = await fetch(`${base}/api/leave-requests/50/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mgrToken}` },
      body: JSON.stringify({ status: 'Approved' }),
    });
    assert.equal(selfApprove.status, 403);
    assert.match((await selfApprove.json()).message, /own leave request/i);

    // Manager blocked from approving unassigned employee's request
    const unassignedApprove = await fetch(`${base}/api/leave-requests/60/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mgrToken}` },
      body: JSON.stringify({ status: 'Approved' }),
    });
    assert.equal(unassignedApprove.status, 403);
    assert.match((await unassignedApprove.json()).message, /assigned team/i);

    // Email logs endpoint requires auth (401) and succeeds when authenticated (200)
    assert.equal((await fetch(`${base}/api/notifications/email-logs`)).status, 401);
    assert.equal(
      (await fetch(`${base}/api/notifications/email-logs`, { headers: { Authorization: `Bearer ${mgrToken}` } })).status,
      200
    );
  });
});
