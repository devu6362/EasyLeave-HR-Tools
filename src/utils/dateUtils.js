/**
 * Date, duration calculation, and overlap helpers shared across
 * the frontend HR modules. Mirrors server/src/utils/leaveRules.js.
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

/**
 * Counts working days (Monday–Friday, excluding Public holidays) inclusively.
 */
export function calculateWorkingDays(startDate, endDate, publicHolidayDates = []) {
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate) || endDate < startDate) {
    return 0;
  }
  const holidaySet = new Set(publicHolidayDates);
  const cursor = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  let days = 0;

  while (cursor <= end) {
    const dow = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (dow !== 0 && dow !== 6 && !holidaySet.has(iso)) {
      days += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

/**
 * Inclusive calendar day count between two YYYY-MM-DD dates.
 */
export function calculateCalendarDays(startDate, endDate) {
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate) || endDate < startDate) {
    return 0;
  }
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  return Math.floor((end - start) / 86400000) + 1;
}

/**
 * Returns true if two inclusive ISO date ranges overlap.
 */
export function datesOverlap(startA, endA, startB, endB) {
  return startA <= endB && endA >= startB;
}

export function formatShortDate(isoDate) {
  if (!isValidIsoDate(isoDate)) return isoDate || '—';
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatMonthDay(isoDate) {
  if (!isValidIsoDate(isoDate)) return isoDate || '—';
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

export function formatWeekday(isoDate) {
  if (!isValidIsoDate(isoDate)) return '';
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

export function formatDateRange(startDate, endDate) {
  if (!startDate) return '—';
  if (!endDate || startDate === endDate) return formatShortDate(startDate);
  return `${formatMonthDay(startDate)} – ${formatShortDate(endDate)}`;
}

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}
