import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import {
  buildApprovalEmail,
  buildRejectionEmail,
  buildSubmissionEmail,
} from './emailTemplates.js';

/**
 * Email notification service backed by Nodemailer.
 *
 * Safety & honesty guarantees:
 * - Never hardcodes SMTP credentials (reads strictly from process.env via config/env.js).
 * - Never exposes credentials to the frontend.
 * - Prevents duplicate notifications for the same (leaveRequestId, eventType).
 * - Logs send failures without crashing leave request workflows.
 * - Reports 'skipped' honestly when SMTP is not configured / disabled.
 */
export function createEmailService({ pool, customTransporter = null } = {}) {
  const sentKeysFallback = new Set();

  function getTransporter() {
    if (customTransporter) return customTransporter;
    if (!env.email.enabled || !env.email.isConfigured) return null;
    return nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.secure,
      auth: {
        user: env.email.user,
        pass: env.email.pass,
      },
    });
  }

  async function hasAlreadyLogged(leaveRequestId, eventType) {
    const key = `${leaveRequestId}:${eventType}`;
    if (sentKeysFallback.has(key)) return true;

    if (!pool?.execute) return false;
    try {
      const [rows] = await pool.execute(
        `SELECT id, status FROM email_notifications
         WHERE leave_request_id = ? AND event_type = ? AND status IN ('sent', 'skipped')
         LIMIT 1`,
        [leaveRequestId, eventType]
      );
      return Array.isArray(rows) && rows.length > 0;
    } catch {
      return false;
    }
  }

  async function recordLog({
    leaveRequestId,
    eventType,
    recipientEmail,
    subject,
    status,
    providerMessageId = null,
    errorMessage = null,
  }) {
    const key = `${leaveRequestId}:${eventType}`;
    if (status === 'sent' || status === 'skipped') {
      sentKeysFallback.add(key);
    }

    if (!pool?.execute) return;
    try {
      await pool.execute(
        `INSERT INTO email_notifications
         (leave_request_id, event_type, recipient_email, subject, status, provider_message_id, error_message, sent_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           recipient_email = VALUES(recipient_email),
           subject = VALUES(subject),
           status = VALUES(status),
           provider_message_id = VALUES(provider_message_id),
           error_message = VALUES(error_message),
           sent_at = VALUES(sent_at)`,
        [
          leaveRequestId,
          eventType,
          recipientEmail,
          subject,
          status,
          providerMessageId,
          errorMessage,
          status === 'sent' ? new Date() : null,
        ]
      );
    } catch (err) {
      console.warn('[EMAIL_LOG] Failed to persist notification log:', err.message);
    }
  }

  async function dispatch({ leaveRequestId, eventType, recipientEmail, subject, text, html }) {
    if (!recipientEmail) {
      const msg = 'Recipient email address is missing.';
      await recordLog({
        leaveRequestId,
        eventType,
        recipientEmail: 'missing@invalid',
        subject,
        status: 'failed',
        errorMessage: msg,
      });
      return { sent: false, status: 'failed', error: msg };
    }

    // Duplicate notification prevention
    if (await hasAlreadyLogged(leaveRequestId, eventType)) {
      return {
        sent: false,
        duplicate: true,
        status: 'duplicate_prevented',
        message: `Notification for ${eventType} on request ${leaveRequestId} already processed.`,
      };
    }

    const transporter = getTransporter();
    if (!transporter) {
      const msg = 'SMTP not configured (set EMAIL_ENABLED=true and SMTP_* in server/.env).';
      await recordLog({
        leaveRequestId,
        eventType,
        recipientEmail,
        subject,
        status: 'skipped',
        errorMessage: msg,
      });
      return { sent: false, status: 'skipped', error: msg, recipientEmail, subject };
    }

    try {
      const info = await transporter.sendMail({
        from: env.email.from,
        to: recipientEmail,
        subject,
        text,
        html,
      });
      const providerMessageId = info?.messageId || null;
      await recordLog({
        leaveRequestId,
        eventType,
        recipientEmail,
        subject,
        status: 'sent',
        providerMessageId,
      });
      return { sent: true, status: 'sent', messageId: providerMessageId, recipientEmail, subject };
    } catch (err) {
      const errMsg = err?.message || 'Unknown email delivery error';
      console.error(`[EMAIL_ERROR] ${eventType} for request ${leaveRequestId} failed:`, errMsg);
      await recordLog({
        leaveRequestId,
        eventType,
        recipientEmail,
        subject,
        status: 'failed',
        errorMessage: errMsg,
      });
      return { sent: false, status: 'failed', error: errMsg, recipientEmail, subject };
    }
  }

  return {
    async sendLeaveSubmitted({ leaveRequestId, recipientEmail, ...templateData }) {
      const tpl = buildSubmissionEmail(templateData);
      return dispatch({ leaveRequestId, eventType: 'submitted', recipientEmail, ...tpl });
    },

    async sendLeaveApproved({ leaveRequestId, recipientEmail, ...templateData }) {
      const tpl = buildApprovalEmail(templateData);
      return dispatch({ leaveRequestId, eventType: 'approved', recipientEmail, ...tpl });
    },

    async sendLeaveRejected({ leaveRequestId, recipientEmail, ...templateData }) {
      const tpl = buildRejectionEmail(templateData);
      return dispatch({ leaveRequestId, eventType: 'rejected', recipientEmail, ...tpl });
    },
  };
}
