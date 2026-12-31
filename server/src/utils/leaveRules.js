/**
 * Shared business rules for leave validation, duration calculation,
 * date overlap detection, and valid status transitions.
 */

export const VALID_ROLES = ['employee', 'manager', 'hr_admin'];
export const VALID_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled'];
export const VALID_HOLIDAY_TYPES = ['Public', 'Optional', 'Company'];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

/**
 * Calculates inclusive calendar days and weekday (Mon-Fri) business days
 * excluding public holidays between startDate and endDate (YYYY-MM-DD).
 */
export function calculateLeaveDays(startDate, endDate, holidayDates = []) {
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return 0;
  }
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (end < start) {
    return 0;
  }

  const holidaySet = new Set(holidayDates);
  let workingDays = 0;
  const cursor = new Date(start);

  while (cursor <= end) {
    const dayOfWeek = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidaySet.has(iso)) {
      workingDays += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return workingDays;
}

/**
 * Checks whether two inclusive ISO date ranges overlap.
 */
export function datesOverlap(startA, endA, startB, endB) {
  return startA <= endB && endA >= startB;
}

/**
 * Validates leave request input payload.
 */
export function validateLeaveRequestInput(payload = {}) {
  const errors = [];
  const leaveTypeId = Number(payload.leaveTypeId ?? payload.leave_type_id);
  const startDate = String(payload.startDate ?? payload.start_date ?? '').trim();
  const endDate = String(payload.endDate ?? payload.end_date ?? '').trim();
  const reason = String(payload.reason ?? '').trim();

  if (!Number.isInteger(leaveTypeId) || leaveTypeId <= 0) {
    errors.push('A valid leave type is required.');
  }
  if (!isValidIsoDate(startDate)) {
    errors.push('Start date must be a valid YYYY-MM-DD date.');
  }
  if (!isValidIsoDate(endDate)) {
    errors.push('End date must be a valid YYYY-MM-DD date.');
  }
  if (isValidIsoDate(startDate) && isValidIsoDate(endDate) && endDate < startDate) {
    errors.push('End date cannot be earlier than start date.');
  }
  if (reason.length < 5) {
    errors.push('Please provide a reason of at least 5 characters.');
  }
  if (reason.length > 500) {
    errors.push('Reason cannot exceed 500 characters.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { leaveTypeId, startDate, endDate, reason },
  };
}

/**
 * Validates status transitions for a leave request.
 */
export function canTransitionStatus(currentStatus, nextStatus, actorRole, isOwner) {
  if (!VALID_STATUSES.includes(nextStatus)) {
    return { allowed: false, reason: 'Invalid target status.' };
  }
  if (currentStatus !== 'Pending') {
    return {
      allowed: false,
      reason: `Cannot change a request that is already ${currentStatus}.`,
    };
  }
  if (nextStatus === 'Cancelled') {
    if (isOwner || actorRole === 'hr_admin') {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Only the requester or HR Admin can cancel.' };
  }
  if (nextStatus === 'Approved' || nextStatus === 'Rejected') {
    if (isOwner) {
      return {
        allowed: false,
        reason: 'You cannot approve or reject your own leave request.',
      };
    }
    if (actorRole === 'manager' || actorRole === 'hr_admin') {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: 'Only a Manager or HR Administrator can approve or reject requests.',
    };
  }
  return { allowed: false, reason: 'Unsupported status transition.' };
}

/**
 * Generates a readable request code such as LR-2026-4821.
 */
export function generateRequestCode() {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `LR-${randomPart}`;
}
