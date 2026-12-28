/**
 * Shared validation and balance calculation helpers for configurable
 * leave types and leave balance ledger calculations (Week 2).
 */

/**
 * Validates leave type input for create and edit operations.
 * Prevents empty/short names, invalid codes, negative quotas,
 * negative carry-forward values, and duplicate names/codes.
 */
export function validateLeaveTypeInput(
  { name, code, defaultQuota, carryForwardMax = 0, description = '' },
  existingLeaveTypes = [],
  excludeId = null
) {
  const cleanName = String(name ?? '').trim();
  const cleanCode = String(code ?? '').trim().toUpperCase();
  const quota = Number(defaultQuota);
  const carry = Number(carryForwardMax ?? 0);
  const cleanDesc = String(description ?? '').trim();

  if (cleanName.length < 2) {
    return { valid: false, error: 'Leave type name must be at least 2 characters.' };
  }
  if (!/^[A-Z0-9_-]{1,12}$/.test(cleanCode)) {
    return {
      valid: false,
      error: 'Code must be 1–12 characters (letters, numbers, hyphen, or underscore).',
    };
  }
  if (defaultQuota === '' || defaultQuota === null || !Number.isFinite(quota) || quota < 0) {
    return { valid: false, error: 'Annual quota must be a non-negative number (0 or higher).' };
  }
  if (quota > 365) {
    return { valid: false, error: 'Annual quota cannot exceed 365 days.' };
  }
  if (!Number.isFinite(carry) || carry < 0) {
    return { valid: false, error: 'Carry-forward limit must be a non-negative number.' };
  }
  if (carry > quota && quota > 0) {
    return {
      valid: false,
      error: 'Carry-forward limit cannot exceed the annual quota.',
    };
  }

  const duplicate = existingLeaveTypes.find(
    (lt) =>
      lt.id !== excludeId &&
      (lt.name.trim().toLowerCase() === cleanName.toLowerCase() ||
        lt.code.trim().toUpperCase() === cleanCode)
  );
  if (duplicate) {
    return {
      valid: false,
      error: `A leave type with name "${duplicate.name}" or code "${duplicate.code}" already exists.`,
    };
  }

  return {
    valid: true,
    data: {
      name: cleanName,
      code: cleanCode,
      defaultQuota: quota,
      carryForwardMax: carry,
      description: cleanDesc,
    },
  };
}

/**
 * Computes consistent allocated, carried-forward, used, and remaining leave balance.
 * Pending requests never reduce available balance; only approved used_days deducts.
 */
export function computeBalanceSummary({
  allocatedDays = 0,
  carriedForwardDays = 0,
  usedDays = 0,
  pendingDays = 0,
}) {
  const allocated = Math.max(0, Number(allocatedDays) || 0);
  const carried = Math.max(0, Number(carriedForwardDays) || 0);
  const used = Math.max(0, Number(usedDays) || 0);
  const pending = Math.max(0, Number(pendingDays) || 0);
  const totalEntitled = allocated + carried;
  const remaining = Math.max(0, totalEntitled - used);
  const projectedRemaining = Math.max(0, remaining - pending);

  return {
    allocated,
    carried,
    totalEntitled,
    used,
    pending,
    remaining,
    projectedRemaining,
  };
}

/**
 * Checks whether approving a request would cause duplicate deduction or overdraw balance.
 */
export function canDeductBalanceForApproval({
  requestStatus,
  alreadyDeducted = false,
  requestedDays,
  availableDays,
}) {
  if (requestStatus !== 'Pending') {
    return { allowed: false, reason: `Request is already ${requestStatus}.` };
  }
  if (alreadyDeducted) {
    return { allowed: false, reason: 'Balance has already been deducted for this request.' };
  }
  const req = Number(requestedDays);
  const avail = Number(availableDays);
  if (!Number.isFinite(req) || req <= 0) {
    return { allowed: false, reason: 'Requested days must be greater than zero.' };
  }
  if (req > avail) {
    return {
      allowed: false,
      reason: `Insufficient balance. Requested ${req} day(s), available ${avail} day(s).`,
    };
  }
  return { allowed: true };
}
