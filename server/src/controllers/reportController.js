import { sendSuccess } from '../utils/response.js';

export function createReportController(pool) {
  return {
    async summary(_req, res) {
      const [totalsRows] = await pool.execute(
        `SELECT
           (SELECT COUNT(*) FROM users WHERE is_active = 1) AS active_employees,
           (SELECT COUNT(*) FROM departments WHERE is_active = 1) AS active_departments,
           (SELECT COUNT(*) FROM leave_requests WHERE status = 'Pending') AS pending_requests,
           (SELECT COUNT(*) FROM leave_requests WHERE status = 'Approved') AS approved_requests,
           (SELECT COUNT(*) FROM leave_requests WHERE status = 'Rejected') AS rejected_requests,
           (SELECT COALESCE(SUM(total_days), 0) FROM leave_requests WHERE status = 'Approved') AS total_approved_days`
      );

      const [byTypeRows] = await pool.execute(
        `SELECT lt.name AS leave_type, lt.code,
                COUNT(lr.id) AS request_count,
                COALESCE(SUM(CASE WHEN lr.status = 'Approved' THEN lr.total_days ELSE 0 END), 0) AS approved_days
         FROM leave_types lt
         LEFT JOIN leave_requests lr ON lr.leave_type_id = lt.id
         GROUP BY lt.id
         ORDER BY approved_days DESC`
      );

      const [byDepartmentRows] = await pool.execute(
        `SELECT d.name AS department_name,
                COUNT(DISTINCT u.id) AS employee_count,
                COALESCE(SUM(CASE WHEN lr.status = 'Approved' THEN lr.total_days ELSE 0 END), 0) AS approved_days
         FROM departments d
         LEFT JOIN users u ON u.department_id = d.id AND u.is_active = 1
         LEFT JOIN leave_requests lr ON lr.user_id = u.id
         GROUP BY d.id
         ORDER BY d.name ASC`
      );

      return sendSuccess(
        res,
        {
          totals: totalsRows[0] || {},
          byLeaveType: byTypeRows,
          byDepartment: byDepartmentRows,
        },
        'HR summary report generated.'
      );
    },
  };
}
