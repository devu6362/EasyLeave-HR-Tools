import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';
import { isValidIsoDate, VALID_HOLIDAY_TYPES } from '../utils/leaveRules.js';

export function createHolidayController(pool) {
  return {
    async list(_req, res) {
      const [rows] = await pool.execute(
        `SELECT id, name, holiday_date, holiday_type, description
         FROM holidays
         ORDER BY holiday_date ASC`
      );
      return sendSuccess(res, rows, 'Holidays fetched.');
    },

    async create(req, res) {
      const name = String(req.body?.name || '').trim();
      const holidayDate = String(req.body?.holidayDate ?? req.body?.holiday_date ?? '').trim();
      const holidayType = String(req.body?.holidayType ?? req.body?.holiday_type ?? 'Public').trim();
      const description = String(req.body?.description || '').trim() || null;

      if (name.length < 2) {
        throw new AppError('Holiday name is required.', 400);
      }
      if (!isValidIsoDate(holidayDate)) {
        throw new AppError('Holiday date must be a valid YYYY-MM-DD date.', 400);
      }
      if (!VALID_HOLIDAY_TYPES.includes(holidayType)) {
        throw new AppError('Holiday type must be Public, Optional, or Company.', 400);
      }

      const [result] = await pool.execute(
        `INSERT INTO holidays (name, holiday_date, holiday_type, description)
         VALUES (?, ?, ?, ?)`,
        [name, holidayDate, holidayType, description]
      );

      return sendSuccess(
        res,
        { id: result.insertId, name, holiday_date: holidayDate, holiday_type: holidayType, description },
        'Holiday added.',
        201
      );
    },

    async remove(req, res) {
      const id = parsePositiveInt(req.params.id, 'holiday ID');
      const [result] = await pool.execute(`DELETE FROM holidays WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        throw new AppError('Holiday not found.', 404);
      }
      return sendSuccess(res, { id }, 'Holiday removed.');
    },
  };
}
