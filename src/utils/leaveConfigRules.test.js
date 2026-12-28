import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeductBalanceForApproval,
  computeBalanceSummary,
  validateLeaveTypeInput,
} from './leaveConfigRules.js';

const EXISTING = [
  { id: 1, name: 'Annual Leave', code: 'AL', default_quota: 16 },
  { id: 2, name: 'Sick Leave', code: 'SL', default_quota: 6 },
];

test('validateLeaveTypeInput accepts valid create and edit payloads', () => {
  const createRes = validateLeaveTypeInput(
    { name: 'Bereavement Leave', code: 'bl', defaultQuota: 5, carryForwardMax: 0, description: 'Family loss' },
    EXISTING
  );
  assert.equal(createRes.valid, true);
  assert.equal(createRes.data.code, 'BL');

  // Editing an existing type keeping its own name/code is allowed
  const editRes = validateLeaveTypeInput(
    { name: 'Annual Leave', code: 'AL', defaultQuota: 18, carryForwardMax: 5 },
    EXISTING,
    1
  );
  assert.equal(editRes.valid, true);
  assert.equal(editRes.data.defaultQuota, 18);
});

test('validateLeaveTypeInput rejects invalid or duplicate configurations', () => {
  assert.equal(
    validateLeaveTypeInput({ name: 'A', code: 'X', defaultQuota: 5 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'Study Leave', code: 'ST@', defaultQuota: 5 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'Study Leave', code: 'ST', defaultQuota: -2 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'Study Leave', code: 'ST', defaultQuota: 400 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'Study Leave', code: 'ST', defaultQuota: 5, carryForwardMax: 8 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'annual leave', code: 'AN', defaultQuota: 5 }, EXISTING).valid,
    false
  );
  assert.equal(
    validateLeaveTypeInput({ name: 'Paid Off', code: 'SL', defaultQuota: 5 }, EXISTING).valid,
    false
  );
});

test('computeBalanceSummary separates remaining from pending requests', () => {
  const summary = computeBalanceSummary({
    allocatedDays: 16,
    carriedForwardDays: 2,
    usedDays: 6,
    pendingDays: 3,
  });
  assert.equal(summary.totalEntitled, 18);
  assert.equal(summary.used, 6);
  // Pending does NOT reduce available/remaining balance
  assert.equal(summary.remaining, 12);
  assert.equal(summary.pending, 3);
  assert.equal(summary.projectedRemaining, 9);
});

test('canDeductBalanceForApproval blocks duplicate deduction, non-pending, and insufficient balance', () => {
  assert.equal(
    canDeductBalanceForApproval({
      requestStatus: 'Pending',
      alreadyDeducted: false,
      requestedDays: 3,
      availableDays: 10,
    }).allowed,
    true
  );

  // Already approved / non-pending
  assert.equal(
    canDeductBalanceForApproval({
      requestStatus: 'Approved',
      alreadyDeducted: true,
      requestedDays: 3,
      availableDays: 10,
    }).allowed,
    false
  );

  // Duplicate deduction guard even if status were mistakenly Pending
  const dup = canDeductBalanceForApproval({
    requestStatus: 'Pending',
    alreadyDeducted: true,
    requestedDays: 3,
    availableDays: 10,
  });
  assert.equal(dup.allowed, false);
  assert.match(dup.reason, /already been deducted/);

  // Insufficient balance
  const low = canDeductBalanceForApproval({
    requestStatus: 'Pending',
    alreadyDeducted: false,
    requestedDays: 5,
    availableDays: 2,
  });
  assert.equal(low.allowed, false);
  assert.match(low.reason, /Insufficient balance/);
});
