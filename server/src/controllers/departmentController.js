import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';

export function createDepartmentController(pool) {
  return {
    async list(_req, res) {
      const [rows] = await pool.execute(
        `SELECT d.id, d.name, d.code, d.description, d.is_active,
                COUNT(u.id) AS employee_count
         FROM departments d
         LEFT JOIN users u ON u.department_id = d.id AND u.is_active = 1
         GROUP BY d.id
         ORDER BY d.name ASC`
      );
      return sendSuccess(res, rows, 'Departments fetched.');
    },

    async create(req, res) {
      const name = String(req.body?.name || '').trim();
      const code = String(req.body?.code || '').trim().toUpperCase();
      const description = String(req.body?.description || '').trim() || null;

      if (name.length < 2 || code.length < 2 || code.length > 20) {
        throw new AppError(
          'Department name (min 2 chars) and code (2-20 chars) are required.',
          400
        );
      }

      const [result] = await pool.execute(
        `INSERT INTO departments (name, code, description) VALUES (?, ?, ?)`,
        [name, code, description]
      );

      return sendSuccess(
        res,
        { id: result.insertId, name, code, description, is_active: 1 },
        'Department created.',
        201
      );
    },

    async update(req, res) {
      const id = parsePositiveInt(req.params.id, 'department ID');
      const name = String(req.body?.name || '').trim();
      const code = String(req.body?.code || '').trim().toUpperCase();
      const description = String(req.body?.description || '').trim() || null;
      const isActive = req.body?.isActive === false ? 0 : 1;

      if (name.length < 2 || code.length < 2) {
        throw new AppError('Valid department name and code are required.', 400);
      }

      const [result] = await pool.execute(
        `UPDATE departments SET name = ?, code = ?, description = ?, is_active = ? WHERE id = ?`,
        [name, code, description, isActive, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Department not found.', 404);
      }
      return sendSuccess(res, { id, name, code, description, is_active: isActive }, 'Department updated.');
    },

    async remove(req, res) {
      const id = parsePositiveInt(req.params.id, 'department ID');
      const [result] = await pool.execute(`DELETE FROM departments WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        throw new AppError('Department not found.', 404);
      }
      return sendSuccess(res, { id }, 'Department deleted.');
    },
  };
}
