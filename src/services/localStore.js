import { buildInitialDemoState } from '../data/demoSeed';

const STORAGE_KEY = 'easyleave_hr_tools_demo_v2';

/**
 * Loads the persisted interactive browser Demo Store from localStorage.
 * Falls back cleanly to initial seed data if missing or corrupted.
 */
export function loadDemoState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialDemoState();
    const parsed = JSON.parse(raw);
    const seed = buildInitialDemoState();
    return {
      departments: Array.isArray(parsed.departments) ? parsed.departments : seed.departments,
      users: Array.isArray(parsed.users) ? parsed.users : seed.users,
      leaveTypes: Array.isArray(parsed.leaveTypes) ? parsed.leaveTypes : seed.leaveTypes,
      leaveBalances: Array.isArray(parsed.leaveBalances) ? parsed.leaveBalances : seed.leaveBalances,
      leaveRequests: Array.isArray(parsed.leaveRequests) ? parsed.leaveRequests : seed.leaveRequests,
      holidays: Array.isArray(parsed.holidays) ? parsed.holidays : seed.holidays,
      emailNotifications: Array.isArray(parsed.emailNotifications) ? parsed.emailNotifications : [],
      submissions: parsed.submissions && typeof parsed.submissions === 'object' ? parsed.submissions : {},
    };
  } catch {
    return buildInitialDemoState();
  }
}

export function saveDemoState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function resetDemoState() {
  const fresh = buildInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}
