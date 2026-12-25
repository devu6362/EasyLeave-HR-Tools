import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';

export function createLeaveBalanceController(pool) {
  return {
    async list(req, res) {
      const year = Number(req.query.year) || new Date().getUTCFullYear();
      const requestedUserId = req.query.userId ? Number(req.query.userId) : null;

      // Employees can only inspect their own balances
      const targetUserId =
        req.user.role === 'employee' ? req.user.id : requestedUserId;

      const params = [year];
      let userFilter = '';
      if (targetUserId) {
        userFilter = 'AND lb.user_id = ?';
        params.push(targetUserId);
      }

      const [rows] = await pool.execute(
        `SELECT lb.id, lb.user_id, u.full_name, u.employee_code,
                lb.leave_type_id, lt.name AS leave_type_name, lt.code AS leave_type_code,
                lt.color_token, lb.year, lb.allocated_days, lb.used_days,
                lb.carried_forward_days,
                (lb.allocated_days + lb.carried_forward_days - lb.used_days) AS available_days,
                lb.notes
         FROM leave_balances lb
         INNER JOIN users u ON u.id = lb.user_id
         INNER JOIN leave_types lt ON lt.id = lb.leave_type_id
         WHERE lb.year = ? ${userFilter}
         ORDER BY u.full_name ASC, lt.id ASC`,
        params
      );

      return sendSuccess(res, rows, 'Leave balances fetched.');
    },

    async upsert(req, res) {
      const userId = parsePositiveInt(req.body?.userId ?? req.body?.user_id, 'user ID');
      const leaveTypeId = parsePositiveInt(
        req.body?.leaveTypeId ?? req.body?.leave_type_id,
        'leave type ID'
      );
      const year = Number(req.body?.year) || new Date().getUTCFullYear();
      const allocatedDays = Number(req.body?.allocatedDays ?? req.body?.allocated_days);
      const usedDays = Number(req.body?.usedDays ?? req.body?.used_days ?? 0);
      const carriedForwardDays = Number(req.body?.carriedForwardDays ?? 0);
      const notes = String(req.body?.notes || '').trim() || null;

      if (
        !Number.isFinite(allocatedDays) ||
        allocatedDays < 0 ||
        !Number.isFinite(usedDays) ||
        usedDays < 0 ||
        !Number.isFinite(carriedForwardDays) ||
        carriedForwardDays < 0
      ) {
        throw new AppError('Allocated, used, and carried-forward days must be >= 0.', 400);
      }

      await pool.execute(
        `INSERT INTO leave_balances
         (user_id, leave_type_id, year, allocated_days, used_days, carried_forward_days, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           allocated_days = VALUES(allocated_days),
           used_days = VALUES(used_days),
           carried_forward_days = VALUES(carried_forward_days),
           notes = VALUES(notes)`,
        [userId, leaveTypeId, year, allocatedDays, usedDays, carriedForwardDays, notes]
      );

      return sendSuccess(
        res,
        {
          user_id: userId,
          leave_type_id: leaveTypeId,
          year,
          allocated_days: allocatedDays,
          used_days: usedDays,
          carried_forward_days: carriedForwardDays,
          available_days: allocatedDays + carriedForwardDays - usedDays,
          notes,
        },
        'Leave balance updated.'
      );
    },
  };
}
