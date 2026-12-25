import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOverallProgress,
  calculateWeekProgress,
  formatFileSize,
  isDuplicateSubmission,
  MAX_UPLOAD_BYTES,
  validateMilestoneFile,
} from './internshipStore.js';

test('calculateWeekProgress computes counts and rounded Done percentage', () => {
  const tasks = [
    { status: 'Done' },
    { status: 'Done' },
    { status: 'In Progress' },
    { status: 'To Do' },
  ];
  assert.deepEqual(calculateWeekProgress(tasks), {
    total: 4,
    todo: 1,
    inProgress: 1,
    done: 2,
    percent: 50,
  });
  assert.deepEqual(calculateWeekProgress([]), {
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    percent: 0,
  });
});

test('calculateOverallProgress aggregates all tasks across weeks', () => {
  const weeks = [
    { tasks: [{ status: 'Done' }, { status: 'Done' }] },
    { tasks: [{ status: 'To Do' }, { status: 'In Progress' }] },
  ];
  assert.deepEqual(calculateOverallProgress(weeks), {
    total: 4,
    todo: 1,
    inProgress: 1,
    done: 2,
    percent: 50,
  });
});

test('validateMilestoneFile enforces allowed extensions and 10 MB cap', () => {
  assert.equal(validateMilestoneFile(null).valid, true);
  assert.equal(
    validateMilestoneFile({ name: 'report.pdf', size: 2048, type: 'application/pdf' }).valid,
    true
  );
  assert.equal(
    validateMilestoneFile({ name: 'notes.docx', size: 5000 }).valid,
    true
  );
  assert.equal(
    validateMilestoneFile({ name: 'metrics.xlsx', size: 4000 }).valid,
    true
  );
  assert.equal(
    validateMilestoneFile({ name: 'bundle.zip', size: 10000 }).valid,
    true
  );
  assert.equal(
    validateMilestoneFile({ name: 'screen.png', size: 12000 }).valid,
    true
  );

  // Disallowed format
  const badExt = validateMilestoneFile({ name: 'script.exe', size: 500 });
  assert.equal(badExt.valid, false);
  assert.match(badExt.error, /Unsupported file format/);

  // Exceeds 10 MB
  const tooBig = validateMilestoneFile({ name: 'huge.pdf', size: MAX_UPLOAD_BYTES + 1 });
  assert.equal(tooBig.valid, false);
  assert.match(tooBig.error, /10 MB/);

  // Empty file
  assert.equal(validateMilestoneFile({ name: 'empty.pdf', size: 0 }).valid, false);
});

test('isDuplicateSubmission blocks identical week + summary + file', () => {
  const existing = [
    { week: 1, summary: 'Finished Week 1 foundation tasks.', file: { name: 'report.pdf' } },
  ];
  assert.equal(
    isDuplicateSubmission(existing, 1, '  Finished Week 1 foundation tasks.  ', 'report.pdf'),
    true
  );
  assert.equal(
    isDuplicateSubmission(existing, 1, 'Finished Week 1 foundation tasks.', 'v2.pdf'),
    false
  );
  assert.equal(
    isDuplicateSubmission(existing, 2, 'Finished Week 1 foundation tasks.', 'report.pdf'),
    false
  );
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});
