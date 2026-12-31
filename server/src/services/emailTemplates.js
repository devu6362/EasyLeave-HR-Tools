/**
 * Reusable plain-text and HTML email templates for Week 3 leave notifications.
 * Escapes dynamic user fields inside HTML to prevent HTML injection.
 */

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(heading, badgeText, badgeBg, bodyHtml) {
  return `
  <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#f8fafc;padding:24px;color:#1e293b;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f766e;color:#ffffff;padding:18px 22px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#ccfbf1;font-weight:700;">EasyLeave HR Tools</div>
        <h2 style="margin:6px 0 0 0;font-size:18px;">${escapeHtml(heading)}</h2>
      </div>
      <div style="padding:20px 22px;font-size:13px;line-height:1.55;">
        <span style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;background:${badgeBg};color:#0f172a;margin-bottom:12px;">
          ${escapeHtml(badgeText)}
        </span>
        ${bodyHtml}
      </div>
      <div style="padding:12px 22px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
        This is an automated message from EasyLeave HR Tools. Please do not reply directly to this email.
      </div>
    </div>
  </div>`;
}

export function buildSubmissionEmail({
  managerName,
  employeeName,
  leaveTypeName,
  startDate,
  endDate,
  totalDays,
  reason,
  requestCode,
}) {
  const subject = `[EasyLeave] New Leave Request ${requestCode} from ${employeeName}`;
  const text = [
    `Hello ${managerName || 'Manager'},`,
    '',
    `${employeeName} has submitted a new leave request awaiting your review.`,
    `Request Code: ${requestCode}`,
    `Leave Type: ${leaveTypeName}`,
    `Dates: ${startDate} to ${endDate} (${totalDays} working day(s))`,
    `Reason: ${reason}`,
    '',
    'Please log in to EasyLeave HR Tools to approve or reject this request.',
  ].join('\n');

  const html = wrapLayout(
    'New Leave Request Submitted',
    'Pending Review',
    '#fef3c7',
    `
    <p>Hello <strong>${escapeHtml(managerName || 'Manager')}</strong>,</p>
    <p><strong>${escapeHtml(employeeName)}</strong> submitted a leave request requiring your review.</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:12.5px;">
      <tr><td style="padding:6px 0;color:#64748b;width:130px;">Request Code</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(requestCode)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Leave Type</td><td style="padding:6px 0;">${escapeHtml(leaveTypeName)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Dates</td><td style="padding:6px 0;">${escapeHtml(startDate)} to ${escapeHtml(endDate)} (${escapeHtml(totalDays)} working day(s))</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Reason</td><td style="padding:6px 0;">${escapeHtml(reason)}</td></tr>
    </table>
    <p>Please open the Manager Dashboard in EasyLeave HR Tools to review and record your decision.</p>
    `
  );

  return { subject, text, html };
}

export function buildApprovalEmail({
  employeeName,
  leaveTypeName,
  startDate,
  endDate,
  totalDays,
  requestCode,
  reviewerName,
  reviewComment,
}) {
  const subject = `[EasyLeave] Leave Request ${requestCode} Approved`;
  const text = [
    `Hello ${employeeName},`,
    '',
    `Your leave request ${requestCode} has been APPROVED by ${reviewerName || 'your Manager'}.`,
    `Leave Type: ${leaveTypeName}`,
    `Dates: ${startDate} to ${endDate} (${totalDays} working day(s))`,
    reviewComment ? `Reviewer Note: ${reviewComment}` : '',
    '',
    'Your leave balance has been updated accordingly.',
  ]
    .filter(Boolean)
    .join('\n');

  const html = wrapLayout(
    'Leave Request Approved',
    'Approved',
    '#d1fae5',
    `
    <p>Hello <strong>${escapeHtml(employeeName)}</strong>,</p>
    <p>Your leave request <strong>${escapeHtml(requestCode)}</strong> has been <strong>approved</strong> by ${escapeHtml(reviewerName || 'your Manager')}.</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:12.5px;">
      <tr><td style="padding:6px 0;color:#64748b;width:130px;">Leave Type</td><td style="padding:6px 0;">${escapeHtml(leaveTypeName)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Dates</td><td style="padding:6px 0;">${escapeHtml(startDate)} to ${escapeHtml(endDate)} (${escapeHtml(totalDays)} working day(s))</td></tr>
      ${reviewComment ? `<tr><td style="padding:6px 0;color:#64748b;">Reviewer Note</td><td style="padding:6px 0;">${escapeHtml(reviewComment)}</td></tr>` : ''}
    </table>
    <p>Your leave balance has been updated in EasyLeave HR Tools.</p>
    `
  );

  return { subject, text, html };
}

export function buildRejectionEmail({
  employeeName,
  leaveTypeName,
  startDate,
  endDate,
  totalDays,
  requestCode,
  reviewerName,
  reviewComment,
}) {
  const subject = `[EasyLeave] Leave Request ${requestCode} Rejected`;
  const text = [
    `Hello ${employeeName},`,
    '',
    `Your leave request ${requestCode} has been REJECTED by ${reviewerName || 'your Manager'}.`,
    `Leave Type: ${leaveTypeName}`,
    `Dates: ${startDate} to ${endDate} (${totalDays} working day(s))`,
    `Reason / Comment: ${reviewComment || 'No additional comment provided.'}`,
    '',
    'Your leave balance remains unchanged.',
  ].join('\n');

  const html = wrapLayout(
    'Leave Request Rejected',
    'Rejected',
    '#ffe4e6',
    `
    <p>Hello <strong>${escapeHtml(employeeName)}</strong>,</p>
    <p>Your leave request <strong>${escapeHtml(requestCode)}</strong> has been <strong>rejected</strong> by ${escapeHtml(reviewerName || 'your Manager')}.</p>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:12.5px;">
      <tr><td style="padding:6px 0;color:#64748b;width:130px;">Leave Type</td><td style="padding:6px 0;">${escapeHtml(leaveTypeName)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Dates</td><td style="padding:6px 0;">${escapeHtml(startDate)} to ${escapeHtml(endDate)} (${escapeHtml(totalDays)} working day(s))</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Decision / Reason</td><td style="padding:6px 0;">${escapeHtml(reviewComment || 'No additional comment provided.')}</td></tr>
    </table>
    <p>Your leave balance remains unchanged.</p>
    `
  );

  return { subject, text, html };
}
