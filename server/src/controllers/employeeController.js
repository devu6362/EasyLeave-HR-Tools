import bcrypt from 'bcryptjs';
import { AppError, sendSuccess } from '../utils/response.js';
import { isValidEmail, parsePositiveInt } from '../middleware/validate.js';
import { VALID_ROLES } from '../utils/leaveRules.js';

export function createEmployeeController(pool) {
  return {
    async list(req, res) {
      const roleFilter = req.query.role ? String(req.query.role) : null;
      const departmentId = req.query.departmentId ? Number(req.query.departmentId) : null;

      const conditions = [];
      const params = [];

      if (roleFilter) {
        if (!VALID_ROLES.includes(roleFilter)) {
          throw new AppError('Invalid role filter.', 400);
        }
        conditions.push('u.role = ?');
        params.push(roleFilter);
      }
      if (departmentId) {
        conditions.push('u.department_id = ?');
        params.push(departmentId);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await pool.execute(
        `SELECT u.id, u.employee_code, u.full_name, u.email, u.role, u.job_title,
                u.department_id, d.name AS department_name,
                u.manager_id, m.full_name AS manager_name,
                u.join_date, u.is_active
         FROM users u
         LEFT JOIN departments d ON d.id = u.department_id
         LEFT JOIN users m ON m.id = u.manager_id
         ${whereClause}
         ORDER BY u.full_name ASC`,
        params
      );

      return sendSuccess(res, rows, 'Employees fetched.');
    },

    async getById(req, res) {
      const id = parsePositiveInt(req.params.id, 'employee ID');
      const [rows] = await pool.execute(
        `SELECT u.id, u.employee_code, u.full_name, u.email, u.role, u.job_title,
                u.department_id, d.name AS department_name,
                u.manager_id, m.full_name AS manager_name,
                u.join_date, u.is_active
         FROM users u
         LEFT JOIN departments d ON d.id = u.department_id
         LEFT JOIN users m ON m.id = u.manager_id
         WHERE u.id = ? LIMIT 1`,
        [id]
      );
      if (!rows[0]) {
        throw new AppError('Employee not found.', 404);
      }
      return sendSuccess(res, rows[0], 'Employee fetched.');
    },

    async create(req, res) {
      const employeeCode = String(req.body?.employeeCode || '').trim().toUpperCase();
      const fullName = String(req.body?.fullName || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const role = String(req.body?.role || 'employee').trim();
      const jobTitle = String(req.body?.jobTitle || 'Team Member').trim();
      const departmentId = req.body?.departmentId ? Number(req.body.departmentId) : null;
      const managerId = req.body?.managerId ? Number(req.body.managerId) : null;
      const tempPassword = String(req.body?.password || 'ChangeMe@123');

      if (!employeeCode || fullName.length < 2) {
        throw new AppError('Employee code and full name are required.', 400);
      }
      if (!isValidEmail(email)) {
        throw new AppError('A valid email address is required.', 400);
      }
      if (!VALID_ROLES.includes(role)) {
        throw new AppError('Role must be employee, manager, or hr_admin.', 400);
      }
      if (tempPassword.length < 8) {
        throw new AppError('Password must be at least 8 characters.', 400);
      }

      const passwordHash = await bcrypt.hash(tempPassword, 10);
      const [result] = await pool.execute(
        `INSERT INTO users
         (employee_code, full_name, email, password_hash, role, job_title, department_id, manager_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [employeeCode, fullName, email, passwordHash, role, jobTitle, departmentId, managerId]
      );

      // Provision current-year balances from active leave types
      const currentYear = new Date().getUTCFullYear();
      await pool.execute(
        `INSERT IGNORE INTO leave_balances (user_id, leave_type_id, year, allocated_days, used_days)
         SELECT ?, id, ?, default_quota, 0 FROM leave_types WHERE is_active = 1`,
        [result.insertId, currentYear]
      );

      return sendSuccess(
        res,
        {
          id: result.insertId,
          employee_code: employeeCode,
          full_name: fullName,
          email,
          role,
          job_title: jobTitle,
          department_id: departmentId,
          manager_id: managerId,
          is_active: 1,
        },
        'Employee created.',
        201
      );
    },

    async update(req, res) {
      const id = parsePositiveInt(req.params.id, 'employee ID');
      const fullName = String(req.body?.fullName || '').trim();
      const role = String(req.body?.role || 'employee').trim();
      const jobTitle = String(req.body?.jobTitle || 'Team Member').trim();
      const departmentId = req.body?.departmentId ? Number(req.body.departmentId) : null;
      const managerId = req.body?.managerId ? Number(req.body.managerId) : null;
      const isActive = req.body?.isActive === false ? 0 : 1;

      if (fullName.length < 2 || !VALID_ROLES.includes(role)) {
        throw new AppError('Valid full name and role are required.', 400);
      }

      const [result] = await pool.execute(
        `UPDATE users
         SET full_name = ?, role = ?, job_title = ?, department_id = ?, manager_id = ?, is_active = ?
         WHERE id = ?`,
        [fullName, role, jobTitle, departmentId, managerId, isActive, id]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Employee not found.', 404);
      }

      return sendSuccess(
        res,
        { id, full_name: fullName, role, job_title: jobTitle, department_id: departmentId, manager_id: managerId, is_active: isActive },
        'Employee updated.'
      );
    },

    async remove(req, res) {
      const id = parsePositiveInt(req.params.id, 'employee ID');
      const [result] = await pool.execute(`DELETE FROM users WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        throw new AppError('Employee not found.', 404);
      }
      return sendSuccess(res, { id }, 'Employee deleted.');
    },
  };
}
