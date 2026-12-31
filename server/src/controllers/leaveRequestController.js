import { AppError, sendSuccess } from '../utils/response.js';
import { parsePositiveInt } from '../middleware/validate.js';
import {
  calculateLeaveDays,
  canTransitionStatus,
  datesOverlap,
  generateRequestCode,
  validateLeaveRequestInput,
  VALID_STATUSES,
} from '../utils/leaveRules.js';

export function createLeaveRequestController(pool, emailService = null) {
  return {
    async list(req, res) {
      const status = req.query.status ? String(req.query.status) : null;
      const scope = req.query.scope ? String(req.query.scope) : null;

      const conditions = [];
      const params = [];

      if (req.user.role === 'employee' || scope === 'mine') {
        conditions.push('lr.user_id = ?');
        params.push(req.user.id);
      } else if (req.user.role === 'manager') {
        if (scope === 'team') {
          conditions.push('u.manager_id = ?');
          params.push(req.user.id);
        } else {
          // Managers see only their assigned team + their own requests
          conditions.push('(u.manager_id = ? OR lr.user_id = ?)');
          params.push(req.user.id, req.user.id);
        }
      }

      if (status) {
        if (!VALID_STATUSES.includes(status)) {
          throw new AppError('Invalid status filter.', 400);
        }
        conditions.push('lr.status = ?');
        params.push(status);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await pool.execute(
        `SELECT lr.id, lr.request_code, lr.user_id, u.full_name AS employee_name,
                u.employee_code, u.job_title, u.manager_id, d.name AS department_name,
                lr.leave_type_id, lt.name AS leave_type_name, lt.code AS leave_type_code,
                lr.start_date, lr.end_date, lr.total_days, lr.reason, lr.status,
                lr.balance_deducted, lr.reviewer_id, r.full_name AS reviewer_name,
                lr.review_comment, lr.reviewed_at, lr.created_at
         FROM leave_requests lr
         INNER JOIN users u ON u.id = lr.user_id
         LEFT JOIN departments d ON d.id = u.department_id
         INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
         LEFT JOIN users r ON r.id = lr.reviewer_id
         ${whereClause}
         ORDER BY lr.created_at DESC, lr.id DESC`,
        params
      );

      return sendSuccess(res, rows, 'Leave requests fetched.');
    },

    async getById(req, res) {
      const id = parsePositiveInt(req.params.id, 'leave request ID');
      const [rows] = await pool.execute(
        `SELECT lr.id, lr.request_code, lr.user_id, u.full_name AS employee_name,
                u.email AS employee_email, u.employee_code, u.job_title, u.manager_id,
                d.name AS department_name, lr.leave_type_id, lt.name AS leave_type_name,
                lt.code AS leave_type_code, lr.start_date, lr.end_date, lr.total_days,
                lr.reason, lr.status, lr.balance_deducted, lr.reviewer_id,
                r.full_name AS reviewer_name, lr.review_comment, lr.reviewed_at, lr.created_at
         FROM leave_requests lr
         INNER JOIN users u ON u.id = lr.user_id
         LEFT JOIN departments d ON d.id = u.department_id
         INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
         LEFT JOIN users r ON r.id = lr.reviewer_id
         WHERE lr.id = ? LIMIT 1`,
        [id]
      );
      const record = rows[0];
      if (!record) {
        throw new AppError('Leave request not found.', 404);
      }

      const isOwner = Number(record.user_id) === Number(req.user.id);
      const isAssignedManager =
        req.user.role === 'manager' && Number(record.manager_id) === Number(req.user.id);
      if (!isOwner && !isAssignedManager && req.user.role !== 'hr_admin') {
        throw new AppError('You are not authorized to view this leave request.', 403);
      }

      return sendSuccess(res, record, 'Leave request fetched.');
    },

    async create(req, res) {
      const validation = validateLeaveRequestInput(req.body);
      if (!validation.isValid) {
        throw new AppError('Validation failed.', 400, validation.errors);
      }
      const { leaveTypeId, startDate, endDate, reason } = validation.data;

      // Ensure the requested leave type exists and is active
      const [leaveTypeRows] = await pool.execute(
        `SELECT id, name, is_active FROM leave_types WHERE id = ? LIMIT 1`,
        [leaveTypeId]
      );
      const leaveTypeRecord = leaveTypeRows[0];
      if (leaveTypeRecord && !leaveTypeRecord.is_active) {
        throw new AppError(
          `Leave type "${leaveTypeRecord.name}" is inactive and cannot be requested.`,
          400
        );
      }

      // Load public holidays within range for accurate business-day calculation
      const [holidays] = await pool.execute(
        `SELECT holiday_date FROM holidays
         WHERE holiday_type = 'Public' AND holiday_date BETWEEN ? AND ?`,
        [startDate, endDate]
      );
      const holidayDates = holidays.map((h) => h.holiday_date);
      const totalDays = calculateLeaveDays(startDate, endDate, holidayDates);

      if (totalDays <= 0) {
        throw new AppError(
          'Selected date range contains no working days (only weekends or public holidays).',
          400
        );
      }

      // Check overlapping pending/approved requests for the same user
      const [existingRequests] = await pool.execute(
        `SELECT id, start_date, end_date, status FROM leave_requests
         WHERE user_id = ? AND status IN ('Pending', 'Approved')`,
        [req.user.id]
      );
      const hasOverlap = existingRequests.some((item) =>
        datesOverlap(startDate, endDate, item.start_date, item.end_date)
      );
      if (hasOverlap) {
        throw new AppError(
          'These dates overlap with an existing pending or approved leave request.',
          409
        );
      }

      // Check available leave balance for the request year
      const requestYear = Number(startDate.slice(0, 4));
      const [balanceRows] = await pool.execute(
        `SELECT allocated_days, used_days, carried_forward_days
         FROM leave_balances
         WHERE user_id = ? AND leave_type_id = ? AND year = ? LIMIT 1`,
        [req.user.id, leaveTypeId, requestYear]
      );
      if (balanceRows[0]) {
        const available =
          Number(balanceRows[0].allocated_days) +
          Number(balanceRows[0].carried_forward_days) -
          Number(balanceRows[0].used_days);
        if (totalDays > available) {
          throw new AppError(
            `Insufficient leave balance. Requested ${totalDays} day(s), available ${available} day(s).`,
            400
          );
        }
      }

      const requestCode = generateRequestCode();
      const [result] = await pool.execute(
        `INSERT INTO leave_requests
         (request_code, user_id, leave_type_id, start_date, end_date, total_days, reason, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [requestCode, req.user.id, leaveTypeId, startDate, endDate, totalDays, reason]
      );

      // Dispatch email notification to assigned manager (non-blocking failure handling)
      let notification = { sent: false, status: 'skipped' };
      if (emailService) {
        const [mgrRows] = await pool.execute(
          `SELECT u.full_name AS employee_name, m.full_name AS manager_name, m.email AS manager_email
           FROM users u
           LEFT JOIN users m ON m.id = u.manager_id
           WHERE u.id = ? LIMIT 1`,
          [req.user.id]
        );
        const info = mgrRows[0];
        if (info?.manager_email) {
          notification = await emailService.sendLeaveSubmitted({
            leaveRequestId: result.insertId,
            recipientEmail: info.manager_email,
            managerName: info.manager_name,
            employeeName: info.employee_name || req.user.fullName || 'Employee',
            leaveTypeName: leaveTypeRecord?.name || `Leave Type #${leaveTypeId}`,
            startDate,
            endDate,
            totalDays,
            reason,
            requestCode,
          });
        } else {
          notification = { sent: false, status: 'skipped', error: 'No assigned manager email found.' };
        }
      }

      return sendSuccess(
        res,
        {
          id: result.insertId,
          request_code: requestCode,
          user_id: req.user.id,
          leave_type_id: leaveTypeId,
          start_date: startDate,
          end_date: endDate,
          total_days: totalDays,
          reason,
          status: 'Pending',
          notification,
        },
        'Leave request submitted successfully.',
        201
      );
    },

    async updateStatus(req, res) {
      const id = parsePositiveInt(req.params.id, 'leave request ID');
      const nextStatus = String(req.body?.status || '').trim();
      const reviewComment = String(req.body?.reviewComment || req.body?.comment || '').trim() || null;

      if (!VALID_STATUSES.includes(nextStatus)) {
        throw new AppError('Invalid leave request status.', 400);
      }

      let decisionInfo = null;
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        const [rows] = await conn.execute(
          `SELECT lr.id, lr.request_code, lr.user_id, lr.leave_type_id, lr.start_date, lr.end_date,
                  lr.total_days, lr.status, lr.balance_deducted,
                  u.full_name AS employee_name, u.email AS employee_email, u.manager_id,
                  lt.name AS leave_type_name
           FROM leave_requests lr
           INNER JOIN users u ON u.id = lr.user_id
           LEFT JOIN leave_types lt ON lt.id = lr.leave_type_id
           WHERE lr.id = ? FOR UPDATE`,
          [id]
        );
        const existing = rows[0];
        if (!existing) {
          throw new AppError('Leave request not found.', 404);
        }

        const isOwner = Number(existing.user_id) === Number(req.user.id);
        const transition = canTransitionStatus(
          existing.status,
          nextStatus,
          req.user.role,
          isOwner
        );
        if (!transition.allowed) {
          throw new AppError(transition.reason, 403);
        }

        // Managers can ONLY approve/reject requests belonging to their assigned direct reports
        if (
          (nextStatus === 'Approved' || nextStatus === 'Rejected') &&
          req.user.role === 'manager' &&
          Number(existing.manager_id) !== Number(req.user.id)
        ) {
          throw new AppError(
            'You can only approve or reject leave requests from your assigned team members.',
            403
          );
        }

        let balanceDeducted = existing.balance_deducted ? 1 : 0;
        if (nextStatus === 'Approved') {
          if (balanceDeducted) {
            throw new AppError('Balance has already been deducted for this request.', 409);
          }
          const requestYear = Number(String(existing.start_date).slice(0, 4));
          const [balanceRows] = await conn.execute(
            `SELECT id, allocated_days, used_days, carried_forward_days
             FROM leave_balances
             WHERE user_id = ? AND leave_type_id = ? AND year = ? FOR UPDATE`,
            [existing.user_id, existing.leave_type_id, requestYear]
          );
          if (balanceRows[0]) {
            const available =
              Number(balanceRows[0].allocated_days) +
              Number(balanceRows[0].carried_forward_days) -
              Number(balanceRows[0].used_days);
            if (Number(existing.total_days) > available) {
              throw new AppError(
                'Employee no longer has sufficient leave balance to approve this request.',
                400
              );
            }
            await conn.execute(
              `UPDATE leave_balances SET used_days = used_days + ? WHERE id = ?`,
              [existing.total_days, balanceRows[0].id]
            );
            balanceDeducted = 1;
          }
        }

        const reviewerId = nextStatus === 'Cancelled' ? null : req.user.id;
        await conn.execute(
          `UPDATE leave_requests
           SET status = ?, reviewer_id = ?, review_comment = ?, balance_deducted = ?, reviewed_at = NOW()
           WHERE id = ?`,
          [nextStatus, reviewerId, reviewComment, balanceDeducted, id]
        );

        await conn.commit();
        decisionInfo = existing;
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }

      // Send email decision notification after DB commit (non-fatal on SMTP error)
      let notification = { sent: false, status: 'skipped' };
      if (emailService && decisionInfo && (nextStatus === 'Approved' || nextStatus === 'Rejected')) {
        const emailPayload = {
          leaveRequestId: id,
          recipientEmail: decisionInfo.employee_email,
          employeeName: decisionInfo.employee_name || 'Employee',
          leaveTypeName: decisionInfo.leave_type_name || `Leave Type #${decisionInfo.leave_type_id}`,
          startDate: decisionInfo.start_date,
          endDate: decisionInfo.end_date,
          totalDays: decisionInfo.total_days,
          requestCode: decisionInfo.request_code || `LR-${id}`,
          reviewerName: req.user.fullName || 'Manager',
          reviewComment,
        };
        notification =
          nextStatus === 'Approved'
            ? await emailService.sendLeaveApproved(emailPayload)
            : await emailService.sendLeaveRejected(emailPayload);
      }

      return sendSuccess(
        res,
        {
          id,
          status: nextStatus,
          reviewer_id: nextStatus === 'Cancelled' ? null : req.user.id,
          review_comment: reviewComment,
          notification,
        },
        `Leave request ${nextStatus.toLowerCase()}.`
      );
    },
  };
}
