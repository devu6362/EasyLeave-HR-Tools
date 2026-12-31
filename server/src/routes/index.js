import { Router } from 'express';
import { checkDatabaseConnection } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createAuthController } from '../controllers/authController.js';
import { createDepartmentController } from '../controllers/departmentController.js';
import { createEmployeeController } from '../controllers/employeeController.js';
import { createLeaveTypeController } from '../controllers/leaveTypeController.js';
import { createLeaveBalanceController } from '../controllers/leaveBalanceController.js';
import { createLeaveRequestController } from '../controllers/leaveRequestController.js';
import { createHolidayController } from '../controllers/holidayController.js';
import { createReportController } from '../controllers/reportController.js';
import { createNotificationController } from '../controllers/notificationController.js';
import { createEmailService } from '../services/emailService.js';

export function buildApiRouter(pool, { emailTransporter = null } = {}) {
  const router = Router();
  const emailService = createEmailService({ pool, customTransporter: emailTransporter });

  const auth = createAuthController(pool);
  const departments = createDepartmentController(pool);
  const employees = createEmployeeController(pool);
  const leaveTypes = createLeaveTypeController(pool);
  const leaveBalances = createLeaveBalanceController(pool);
  const leaveRequests = createLeaveRequestController(pool, emailService);
  const holidays = createHolidayController(pool);
  const reports = createReportController(pool);
  const notifications = createNotificationController(pool);

  // Public health endpoint (honestly reports live MySQL connectivity)
  router.get(
    '/health',
    asyncHandler(async (_req, res) => {
      const db = await checkDatabaseConnection(pool);
      return res.status(db.connected ? 200 : 503).json({
        success: db.connected,
        service: 'easyleave-hr-tools-api',
        version: '0.2.0',
        timestamp: new Date().toISOString(),
        database: db,
      });
    })
  );

  // Authentication
  router.post('/auth/login', asyncHandler(auth.login));
  router.get('/auth/me', authenticate, asyncHandler(auth.me));

  // Public read of holidays & leave types can still require auth for production security;
  // here all HR data routes require a valid JWT token.
  router.get('/departments', authenticate, asyncHandler(departments.list));
  router.post('/departments', authenticate, requireRole('hr_admin'), asyncHandler(departments.create));
  router.put('/departments/:id', authenticate, requireRole('hr_admin'), asyncHandler(departments.update));
  router.delete('/departments/:id', authenticate, requireRole('hr_admin'), asyncHandler(departments.remove));

  router.get('/employees', authenticate, requireRole('manager', 'hr_admin'), asyncHandler(employees.list));
  router.get('/employees/:id', authenticate, requireRole('manager', 'hr_admin'), asyncHandler(employees.getById));
  router.post('/employees', authenticate, requireRole('hr_admin'), asyncHandler(employees.create));
  router.put('/employees/:id', authenticate, requireRole('hr_admin'), asyncHandler(employees.update));
  router.delete('/employees/:id', authenticate, requireRole('hr_admin'), asyncHandler(employees.remove));

  router.get('/leave-types', authenticate, asyncHandler(leaveTypes.list));
  router.post('/leave-types', authenticate, requireRole('hr_admin'), asyncHandler(leaveTypes.create));
  router.put('/leave-types/:id', authenticate, requireRole('hr_admin'), asyncHandler(leaveTypes.update));
  router.patch('/leave-types/:id/status', authenticate, requireRole('hr_admin'), asyncHandler(leaveTypes.toggleStatus));

  router.get('/leave-balances', authenticate, asyncHandler(leaveBalances.list));
  router.put('/leave-balances', authenticate, requireRole('hr_admin'), asyncHandler(leaveBalances.upsert));

  router.get('/leave-requests', authenticate, asyncHandler(leaveRequests.list));
  router.get('/leave-requests/:id', authenticate, asyncHandler(leaveRequests.getById));
  router.post('/leave-requests', authenticate, asyncHandler(leaveRequests.create));
  router.patch('/leave-requests/:id/status', authenticate, asyncHandler(leaveRequests.updateStatus));

  router.get('/notifications/email-logs', authenticate, asyncHandler(notifications.listEmailLogs));

  router.get('/holidays', authenticate, asyncHandler(holidays.list));
  router.post('/holidays', authenticate, requireRole('hr_admin'), asyncHandler(holidays.create));
  router.delete('/holidays/:id', authenticate, requireRole('hr_admin'), asyncHandler(holidays.remove));

  router.get('/reports/summary', authenticate, requireRole('hr_admin', 'manager'), asyncHandler(reports.summary));

  return router;
}
