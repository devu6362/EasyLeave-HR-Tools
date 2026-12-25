import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCalendarDays,
  calculateWorkingDays,
  datesOverlap,
  formatDateRange,
  isValidIsoDate,
} from './dateUtils.js';

test('isValidIsoDate accepts valid YYYY-MM-DD dates and rejects invalid calendar dates', () => {
  assert.equal(isValidIsoDate('2027-01-12'), true);
  assert.equal(isValidIsoDate('2027-02-29'), false);
  assert.equal(isValidIsoDate('2024-02-29'), true);
  assert.equal(isValidIsoDate('12-01-2027'), false);
  assert.equal(isValidIsoDate(''), false);
});

test('calculateWorkingDays excludes weekends and public holidays', () => {
  // Fri 2027-01-01 to Mon 2027-01-04 (Fri is holiday, Sat/Sun weekend -> only Mon = 1 day)
  assert.equal(
    calculateWorkingDays('2027-01-01', '2027-01-04', ['2027-01-01']),
    1
  );
  // Mon 2027-01-11 to Fri 2027-01-15 -> 5 working days
  assert.equal(calculateWorkingDays('2027-01-11', '2027-01-15', []), 5);
  // Invalid range returns 0
  assert.equal(calculateWorkingDays('2027-01-20', '2027-01-10', []), 0);
});

test('calculateCalendarDays counts inclusive calendar days', () => {
  assert.equal(calculateCalendarDays('2027-01-01', '2027-01-04'), 4);
  assert.equal(calculateCalendarDays('2027-01-12', '2027-01-12'), 1);
  assert.equal(calculateCalendarDays('2027-01-12', '2027-01-10'), 0);
});

test('datesOverlap detects overlapping and adjacent ranges correctly', () => {
  assert.equal(datesOverlap('2027-01-10', '2027-01-14', '2027-01-12', '2027-01-16'), true);
  assert.equal(datesOverlap('2027-01-10', '2027-01-12', '2027-01-12', '2027-01-15'), true);
  assert.equal(datesOverlap('2027-01-10', '2027-01-12', '2027-01-13', '2027-01-15'), false);
});

test('formatDateRange renders single and multi-day ranges cleanly', () => {
  assert.equal(formatDateRange('2027-01-12', '2027-01-12'), 'Jan 12, 2027');
  assert.equal(formatDateRange('2027-01-12', '2027-01-14'), 'Jan 12 – Jan 14, 2027');
});
