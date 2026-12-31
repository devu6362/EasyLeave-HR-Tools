import { INTERNSHIP_WEEKS_SEED } from '../data/internshipPlan.js';

/**
 * Local storage persistence layer for the Internship Progress & Milestone
 * Management Dashboard.
 *
 * IMPORTANT: Intentionally isolated from the Express/MySQL API client
 * (`src/services/api.js`) so a real backend/file-upload endpoint can be
 * swapped in cleanly once configured and tested.
 */

const STORAGE_KEY = 'easyleave_internship_dashboard_v3';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_EXTENSIONS = [
  'pdf',
  'docx',
  'xlsx',
  'zip',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
];

export const ACCEPT_ATTR =
  '.pdf,.docx,.xlsx,.zip,.png,.jpg,.jpeg,.webp,.gif,image/*';

export function createInitialBoardState() {
  return {
    weeks: INTERNSHIP_WEEKS_SEED.map((w) => ({
      ...w,
      tasks: w.tasks.map((t) => ({ ...t })),
    })),
    submissions: [],
  };
}

export function loadInternshipData() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialBoardState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialBoardState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.weeks) || parsed.weeks.length === 0) {
      return createInitialBoardState();
    }
    return {
      weeks: parsed.weeks,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
  } catch {
    return createInitialBoardState();
  }
}

export function saveInternshipData(data) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function resetInternshipData() {
  const fresh = createInitialBoardState();
  saveInternshipData(fresh);
  return fresh;
}

/**
 * Calculates exact task-count and percentage progress for a single week.
 * Progress = rounded percentage of tasks marked "Done".
 */
export function calculateWeekProgress(tasks = []) {
  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === 'To Do').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const done = tasks.filter((t) => t.status === 'Done').length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, todo, inProgress, done, percent };
}

/**
 * Calculates overall internship progress across all weeks.
 */
export function calculateOverallProgress(weeks = []) {
  const allTasks = weeks.flatMap((w) => w.tasks || []);
  return calculateWeekProgress(allTasks);
}

/**
 * Validates an uploaded milestone file against allowed formats and 10 MB limit.
 */
export function validateMilestoneFile(file) {
  if (!file) {
    return { valid: true, fileMeta: null };
  }
  const name = String(file.name || '').trim();
  const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
  const size = Number(file.size || 0);

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file format (.${ext || 'unknown'}). Allowed: PDF, DOCX, XLSX, ZIP, PNG, JPG, JPEG, WEBP, GIF.`,
    };
  }
  if (size <= 0) {
    return { valid: false, error: 'Selected file appears to be empty.' };
  }
  if (size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 10 MB maximum size limit (${formatFileSize(size)} selected).`,
    };
  }

  return {
    valid: true,
    fileMeta: {
      name,
      extension: ext.toUpperCase(),
      size,
      sizeLabel: formatFileSize(size),
      type: file.type || 'application/octet-stream',
    },
  };
}

export function formatFileSize(bytes) {
  const num = Number(bytes || 0);
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function isDuplicateSubmission(existingSubmissions, weekNumber, summary, fileName = '') {
  const normSummary = String(summary || '').trim().toLowerCase();
  const normFile = String(fileName || '').trim().toLowerCase();
  return existingSubmissions.some(
    (sub) =>
      sub.week === weekNumber &&
      String(sub.summary || '').trim().toLowerCase() === normSummary &&
      String(sub.file?.name || '').trim().toLowerCase() === normFile
  );
}
