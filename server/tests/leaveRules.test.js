import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLeaveDays,
  canTransitionStatus,
  datesOverlap,
  isValidIsoDate,
  validateLeaveRequestInput,
} from '../src/utils/leaveRules.js';

test('isValidIsoDate validates strict calendar dates', () => {
  assert.equal(isValidIsoDate('2026-12-25'), true);
  assert.equal(isValidIsoDate('2026-13-01'), false);
  assert.equal(isValidIsoDate('2026-02-30'), false);
  assert.equal(isValidIsoDate('invalid'), false);
});

test('calculateLeaveDays skips weekends and public holidays', () => {
  // Thu Jan 14 to Tue Jan 19, 2027 (Sat 16, Sun 17 skipped; no holidays) -> 4 working days
  assert.equal(calculateLeaveDays('2027-01-14', '2027-01-19', []), 4);
  // Excluding Fri Jan 15 holiday -> 3 working days
  assert.equal(calculateLeaveDays('2027-01-14', '2027-01-19', ['2027-01-15']), 3);
  // Weekend only -> 0
  assert.equal(calculateLeaveDays('2027-01-16', '2027-01-17', []), 0);
});

test('datesOverlap accurately identifies conflicts', () => {
  assert.equal(datesOverlap('2027-01-01', '2027-01-05', '2027-01-05', '2027-01-08'), true);
  assert.equal(datesOverlap('2027-01-01', '2027-01-04', '2027-01-05', '2027-01-08'), false);
});

test('validateLeaveRequestInput rejects invalid payloads and accepts valid ones', () => {
  const invalid = validateLeaveRequestInput({
    leaveTypeId: 0,
    startDate: '2027-02-10',
    endDate: '2027-02-05',
    reason: 'hi',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.length >= 3);

  const valid = validateLeaveRequestInput({
    leaveTypeId: 1,
    startDate: '2027-02-10',
    endDate: '2027-02-12',
    reason: 'Family travel planned in advance.',
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.errors.length, 0);
});

test('canTransitionStatus enforces role, self-approval block, and state transition rules', () => {
  assert.equal(canTransitionStatus('Pending', 'Approved', 'employee', true).allowed, false);
  assert.equal(canTransitionStatus('Pending', 'Approved', 'manager', false).allowed, true);
  assert.equal(canTransitionStatus('Pending', 'Approved', 'manager', true).allowed, false);
  assert.equal(canTransitionStatus('Pending', 'Rejected', 'manager', true).allowed, false);
  assert.equal(canTransitionStatus('Pending', 'Approved', 'hr_admin', true).allowed, false);
  assert.equal(canTransitionStatus('Pending', 'Rejected', 'hr_admin', false).allowed, true);
  assert.equal(canTransitionStatus('Pending', 'Cancelled', 'employee', true).allowed, true);
  assert.equal(canTransitionStatus('Pending', 'Cancelled', 'employee', false).allowed, false);
  assert.equal(canTransitionStatus('Approved', 'Rejected', 'hr_admin', false).allowed, false);
});
