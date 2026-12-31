import { sendSuccess } from '../utils/response.js';

/**
 * Controller exposing email notification logs scoped strictly by user role.
 * Never returns SMTP credentials or internal secrets.
 */
export function createNotificationController(pool) {
  return {
    async listEmailLogs(req, res) {
      const conditions = [];
      const params = [];

      if (req.user.role === 'employee') {
        conditions.push('lr.user_id = ?');
        params.push(req.user.id);
      } else if (req.user.role === 'manager') {
        conditions.push('(u.manager_id = ? OR lr.user_id = ?)');
        params.push(req.user.id, req.user.id);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await pool.execute(
        `SELECT en.id, en.leave_request_id, lr.request_code, en.event_type,
                en.recipient_email, en.subject, en.status,
                en.provider_message_id, en.error_message, en.sent_at, en.created_at
         FROM email_notifications en
         INNER JOIN leave_requests lr ON lr.id = en.leave_request_id
         INNER JOIN users u ON u.id = lr.user_id
         ${whereClause}
         ORDER BY en.created_at DESC, en.id DESC
         LIMIT 100`,
        params
      );

      return sendSuccess(res, rows, 'Email notification logs fetched.');
    },
  };
}
