import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError, sendSuccess } from '../utils/response.js';
import { isValidEmail } from '../middleware/validate.js';

/**
 * POST /api/auth/login
 * Authenticates a user with email & password using bcryptjs + signed JWT.
 */
export function createAuthController(pool) {
  return {
    async login(req, res) {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');

      if (!isValidEmail(email) || !password) {
        throw new AppError('Valid email and password are required.', 400);
      }

      const [rows] = await pool.execute(
        `SELECT u.id, u.employee_code, u.full_name, u.email, u.password_hash,
                u.role, u.job_title, u.department_id, u.manager_id, u.is_active,
                d.name AS department_name
         FROM users u
         LEFT JOIN departments d ON d.id = u.department_id
         WHERE u.email = ? LIMIT 1`,
        [email]
      );

      const user = rows[0];
      if (!user || !user.is_active) {
        throw new AppError('Invalid email or password.', 401);
      }

      const matches = await bcrypt.compare(password, user.password_hash);
      if (!matches) {
        throw new AppError('Invalid email or password.', 401);
      }

      const token = jwt.sign(
        {
          sub: user.id,
          email: user.email,
          role: user.role,
          fullName: user.full_name,
        },
        env.jwt.secret,
        { expiresIn: env.jwt.expiresIn }
      );

      return sendSuccess(
        res,
        {
          token,
          user: {
            id: user.id,
            employeeCode: user.employee_code,
            fullName: user.full_name,
            email: user.email,
            role: user.role,
            jobTitle: user.job_title,
            departmentId: user.department_id,
            departmentName: user.department_name,
            managerId: user.manager_id,
          },
        },
        'Login successful.'
      );
    },

    async me(req, res) {
      const [rows] = await pool.execute(
        `SELECT u.id, u.employee_code, u.full_name, u.email, u.role, u.job_title,
                u.department_id, u.manager_id, u.join_date, u.is_active,
                d.name AS department_name, m.full_name AS manager_name
         FROM users u
         LEFT JOIN departments d ON d.id = u.department_id
         LEFT JOIN users m ON m.id = u.manager_id
         WHERE u.id = ? LIMIT 1`,
        [req.user.id]
      );

      if (!rows[0]) {
        throw new AppError('User account not found.', 404);
      }

      return sendSuccess(res, rows[0], 'Profile fetched.');
    },
  };
}
