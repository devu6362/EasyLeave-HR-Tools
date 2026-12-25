import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';

export function createLeaveTypeController(pool) {
  return {
    async list(_req, res) {
      const [rows] = await pool.execute(
        `SELECT id, name, code, description, default_quota, is_paid,
                carry_forward_max, requires_approval, color_token, is_active
         FROM leave_types
         ORDER BY id ASC`
      );
      return sendSuccess(res, rows, 'Leave types fetched.');
    },

    async create(req, res) {
      const name = String(req.body?.name || '').trim();
      const code = String(req.body?.code || '').trim().toUpperCase();
      const description = String(req.body?.description || '').trim() || null;
      const defaultQuota = Number(req.body?.defaultQuota ?? req.body?.default_quota ?? 0);
      const isPaid = req.body?.isPaid === false ? 0 : 1;
      const carryForwardMax = Number(req.body?.carryForwardMax ?? 0);
      const colorToken = String(req.body?.colorToken || 'teal').trim();

      if (name.length < 2 || code.length < 1 || code.length > 20) {
        throw new AppError('Leave type name and code are required.', 400);
      }
      if (!Number.isFinite(defaultQuota) || defaultQuota < 0) {
        throw new AppError('Default quota must be a non-negative number.', 400);
      }
      if (!Number.isFinite(carryForwardMax) || carryForwardMax < 0) {
        throw new AppError('Carry-forward max must be a non-negative number.', 400);
      }

      const [result] = await pool.execute(
        `INSERT INTO leave_types
         (name, code, description, default_quota, is_paid, carry_forward_max, color_token)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, code, description, defaultQuota, isPaid, carryForwardMax, colorToken]
      );

      return sendSuccess(
        res,
        {
          id: result.insertId,
          name,
          code,
          description,
          default_quota: defaultQuota,
          is_paid: isPaid,
          carry_forward_max: carryForwardMax,
          color_token: colorToken,
          is_active: 1,
        },
        'Leave type created.',
        201
      );
    },

    async update(req, res) {
      const id = parsePositiveInt(req.params.id, 'leave type ID');
      const name = String(req.body?.name || '').trim();
      const code = String(req.body?.code || '').trim().toUpperCase();
      const description = String(req.body?.description || '').trim() || null;
      const defaultQuota = Number(req.body?.defaultQuota ?? req.body?.default_quota ?? 0);
      const isPaid = req.body?.isPaid === false ? 0 : 1;
      const carryForwardMax = Number(req.body?.carryForwardMax ?? 0);
      const isActive = req.body?.isActive === false ? 0 : 1;

      if (name.length < 2 || code.length < 1 || !Number.isFinite(defaultQuota) || defaultQuota < 0) {
        throw new AppError('Valid name, code, and non-negative quota are required.', 400);
      }

      const [result] = await pool.execute(
        `UPDATE leave_types
         SET name = ?, code = ?, description = ?, default_quota = ?, is_paid = ?, carry_forward_max = ?, is_active = ?
         WHERE id = ?`,
        [name, code, description, defaultQuota, isPaid, carryForwardMax, isActive, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Leave type not found.', 404);
      }
      return sendSuccess(res, { id, name, code, default_quota: defaultQuota, is_paid: isPaid, is_active: isActive }, 'Leave type updated.');
    },
  };
}
