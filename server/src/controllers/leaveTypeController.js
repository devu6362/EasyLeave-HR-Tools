import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';

function validateLeaveTypePayload(body = {}) {
  const name = String(body.name || '').trim();
  const code = String(body.code || '').trim().toUpperCase();
  const description = String(body.description || '').trim() || null;
  const defaultQuota = Number(body.defaultQuota ?? body.default_quota);
  const carryForwardMax = Number(body.carryForwardMax ?? body.carry_forward_max ?? 0);
  const isPaid = body.isPaid === false || body.is_paid === 0 ? 0 : 1;
  const colorToken = String(body.colorToken || body.color_token || 'teal').trim();

  if (name.length < 2) {
    throw new AppError('Leave type name must be at least 2 characters.', 400);
  }
  if (!/^[A-Z0-9_-]{1,12}$/.test(code)) {
    throw new AppError('Code must be 1-12 characters (letters, numbers, hyphen, or underscore).', 400);
  }
  if (!Number.isFinite(defaultQuota) || defaultQuota < 0 || defaultQuota > 365) {
    throw new AppError('Default quota must be a number between 0 and 365.', 400);
  }
  if (!Number.isFinite(carryForwardMax) || carryForwardMax < 0) {
    throw new AppError('Carry-forward max must be a non-negative number.', 400);
  }
  if (defaultQuota > 0 && carryForwardMax > defaultQuota) {
    throw new AppError('Carry-forward max cannot exceed the annual quota.', 400);
  }

  return { name, code, description, defaultQuota, carryForwardMax, isPaid, colorToken };
}

export function createLeaveTypeController(pool) {
  return {
    async list(req, res) {
      const onlyActive = req.query.activeOnly === 'true' || req.query.activeOnly === '1';
      const whereClause = onlyActive ? 'WHERE is_active = 1' : '';
      const [rows] = await pool.execute(
        `SELECT id, name, code, description, default_quota, is_paid,
                carry_forward_max, requires_approval, color_token, is_active
         FROM leave_types
         ${whereClause}
         ORDER BY id ASC`
      );
      return sendSuccess(res, rows, 'Leave types fetched.');
    },

    async create(req, res) {
      const { name, code, description, defaultQuota, carryForwardMax, isPaid, colorToken } =
        validateLeaveTypePayload(req.body);

      const [result] = await pool.execute(
        `INSERT INTO leave_types
         (name, code, description, default_quota, is_paid, carry_forward_max, color_token)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, code, description, defaultQuota, isPaid, carryForwardMax, colorToken]
      );

      // Provision current-year leave balances for active employees
      const currentYear = new Date().getUTCFullYear();
      await pool.execute(
        `INSERT IGNORE INTO leave_balances (user_id, leave_type_id, year, allocated_days, used_days)
         SELECT id, ?, ?, ?, 0 FROM users WHERE is_active = 1`,
        [result.insertId, currentYear, defaultQuota]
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
      const { name, code, description, defaultQuota, carryForwardMax, isPaid } =
        validateLeaveTypePayload(req.body);
      const isActive = req.body?.isActive === false || req.body?.is_active === 0 ? 0 : 1;

      const [result] = await pool.execute(
        `UPDATE leave_types
         SET name = ?, code = ?, description = ?, default_quota = ?, is_paid = ?, carry_forward_max = ?, is_active = ?
         WHERE id = ?`,
        [name, code, description, defaultQuota, isPaid, carryForwardMax, isActive, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Leave type not found.', 404);
      }
      return sendSuccess(
        res,
        {
          id,
          name,
          code,
          description,
          default_quota: defaultQuota,
          carry_forward_max: carryForwardMax,
          is_paid: isPaid,
          is_active: isActive,
        },
        'Leave type updated.'
      );
    },

    async toggleStatus(req, res) {
      const id = parsePositiveInt(req.params.id, 'leave type ID');
      const rawActive = req.body?.isActive ?? req.body?.is_active;
      if (typeof rawActive !== 'boolean' && rawActive !== 0 && rawActive !== 1) {
        throw new AppError('isActive boolean value is required.', 400);
      }
      const nextActive = rawActive === true || rawActive === 1 ? 1 : 0;

      const [result] = await pool.execute(
        `UPDATE leave_types SET is_active = ? WHERE id = ?`,
        [nextActive, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Leave type not found.', 404);
      }
      return sendSuccess(
        res,
        { id, is_active: nextActive },
        nextActive ? 'Leave type activated.' : 'Leave type deactivated.'
      );
    },
  };
}
