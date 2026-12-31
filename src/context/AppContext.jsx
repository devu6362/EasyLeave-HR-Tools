import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_YEAR } from '../data/demoSeed';
import { checkBackendHealth } from '../services/api';
import { loadDemoState, resetDemoState, saveDemoState } from '../services/localStore';
import { calculateWorkingDays, datesOverlap, isValidIsoDate } from '../utils/dateUtils';
import {
  canDeductBalanceForApproval,
  computeBalanceSummary,
  validateLeaveTypeInput,
} from '../utils/leaveConfigRules';

const AppContext = createContext(null);

const ROLE_DEFAULT_USER = {
  employee: 3, // Aarav Sharma
  manager: 2, // Priya Nair
  hr_admin: 1, // Meera Deshmukh
};

export function AppProvider({ children }) {
  const [store, setStore] = useState(() => loadDemoState());
  const [currentUserId, setCurrentUserId] = useState(ROLE_DEFAULT_USER.employee);
  const [searchQuery, setSearchQuery] = useState('');
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    reachable: false,
    dbConnected: false,
  });

  // Persist browser Demo Mode state changes to localStorage
  useEffect(() => {
    saveDemoState(store);
  }, [store]);

  // Honesty check: probe backend health endpoint on mount
  useEffect(() => {
    let active = true;
    checkBackendHealth().then((result) => {
      if (active) {
        setBackendStatus({
          checked: true,
          reachable: result.reachable,
          dbConnected: result.dbConnected,
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const currentUser = useMemo(() => {
    return (
      store.users.find((u) => u.id === currentUserId) ||
      store.users.find((u) => u.role === 'employee') ||
      store.users[0]
    );
  }, [store.users, currentUserId]);

  const switchRole = useCallback(
    (role) => {
      const targetId = ROLE_DEFAULT_USER[role];
      const match =
        store.users.find((u) => u.id === targetId && u.is_active) ||
        store.users.find((u) => u.role === role && u.is_active) ||
        store.users[0];
      if (match) setCurrentUserId(match.id);
    },
    [store.users]
  );

  const publicHolidayDates = useMemo(
    () =>
      store.holidays
        .filter((h) => h.holiday_type === 'Public')
        .map((h) => h.holiday_date),
    [store.holidays]
  );

  // Helper lookups
  const getDepartmentName = useCallback(
    (deptId) => store.departments.find((d) => d.id === deptId)?.name || 'Unassigned',
    [store.departments]
  );
  const getUserById = useCallback(
    (userId) => store.users.find((u) => u.id === userId) || null,
    [store.users]
  );
  const getLeaveTypeById = useCallback(
    (typeId) => store.leaveTypes.find((lt) => lt.id === typeId) || null,
    [store.leaveTypes]
  );

  // Enriched leave requests
  const enrichedRequests = useMemo(() => {
    return store.leaveRequests
      .map((req) => {
        const employee = getUserById(req.user_id);
        const reviewer = req.reviewer_id ? getUserById(req.reviewer_id) : null;
        const leaveType = getLeaveTypeById(req.leave_type_id);
        return {
          ...req,
          employee_name: employee?.full_name || 'Unknown Employee',
          employee_code: employee?.employee_code || '—',
          job_title: employee?.job_title || 'Team Member',
          manager_id: employee?.manager_id ?? null,
          department_name: employee ? getDepartmentName(employee.department_id) : '—',
          leave_type_name: leaveType?.name || 'Leave',
          leave_type_code: leaveType?.code || 'LV',
          reviewer_name: reviewer?.full_name || null,
        };
      })
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id);
  }, [store.leaveRequests, getUserById, getLeaveTypeById, getDepartmentName]);

  // Leave balances for any user (pending requests tracked separately and NEVER deducted from available)
  const getBalancesForUser = useCallback(
    (userId, year = DEMO_YEAR) => {
      return store.leaveTypes
        .filter((lt) => lt.is_active)
        .map((lt) => {
          const entry = store.leaveBalances.find(
            (b) => b.user_id === userId && b.leave_type_id === lt.id && b.year === year
          );
          const pendingDays = store.leaveRequests
            .filter(
              (r) =>
                r.user_id === userId &&
                r.leave_type_id === lt.id &&
                r.status === 'Pending' &&
                Number(String(r.start_date || '').slice(0, 4)) >= year
            )
            .reduce((sum, r) => sum + Number(r.total_days || 0), 0);
          const summary = computeBalanceSummary({
            allocatedDays: entry ? entry.allocated_days : lt.default_quota,
            carriedForwardDays: entry ? entry.carried_forward_days || 0 : 0,
            usedDays: entry ? entry.used_days : 0,
            pendingDays,
          });
          return {
            id: entry?.id || `${userId}-${lt.id}-${year}`,
            user_id: userId,
            leave_type_id: lt.id,
            leave_type_name: lt.name,
            leave_type_code: lt.code,
            color_token: lt.color_token || 'teal',
            year,
            allocated_days: summary.allocated,
            carried_forward_days: summary.carried,
            used_days: summary.used,
            pending_days: summary.pending,
            available_days: summary.remaining,
            projected_remaining: summary.projectedRemaining,
            notes: entry?.notes || '',
          };
        });
    },
    [store.leaveTypes, store.leaveBalances, store.leaveRequests]
  );

  // Module 2: Submit new leave request with real validation
  const submitLeaveRequest = useCallback(
    ({ leaveTypeId, startDate, endDate, reason }) => {
      const parsedTypeId = Number(leaveTypeId);
      const trimmedReason = String(reason || '').trim();
      const targetLeaveType = getLeaveTypeById(parsedTypeId);

      if (!parsedTypeId || !targetLeaveType) {
        return { ok: false, error: 'Please select a valid leave type.' };
      }
      if (!targetLeaveType.is_active) {
        return {
          ok: false,
          error: `"${targetLeaveType.name}" is currently inactive and cannot be requested.`,
        };
      }
      if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
        return { ok: false, error: 'Please provide valid start and end dates.' };
      }
      if (endDate < startDate) {
        return { ok: false, error: 'End date cannot be earlier than start date.' };
      }
      if (trimmedReason.length < 5) {
        return { ok: false, error: 'Reason must be at least 5 characters long.' };
      }
      if (trimmedReason.length > 500) {
        return { ok: false, error: 'Reason cannot exceed 500 characters.' };
      }

      const totalDays = calculateWorkingDays(startDate, endDate, publicHolidayDates);
      if (totalDays <= 0) {
        return {
          ok: false,
          error: 'Selected dates contain no working days (only weekends or public holidays).',
        };
      }

      const overlap = store.leaveRequests.find(
        (r) =>
          r.user_id === currentUser.id &&
          (r.status === 'Pending' || r.status === 'Approved') &&
          datesOverlap(startDate, endDate, r.start_date, r.end_date)
      );
      if (overlap) {
        return {
          ok: false,
          error: `Dates overlap with existing ${overlap.status.toLowerCase()} request ${overlap.request_code}.`,
        };
      }

      const userBalances = getBalancesForUser(currentUser.id, DEMO_YEAR);
      const matchBal = userBalances.find((b) => b.leave_type_id === parsedTypeId);
      if (matchBal && totalDays > matchBal.available_days) {
        return {
          ok: false,
          error: `Insufficient ${matchBal.leave_type_name} balance. Requested ${totalDays} day(s), available ${matchBal.available_days} day(s).`,
        };
      }

      const nextId =
        store.leaveRequests.reduce((max, r) => Math.max(max, r.id), 0) + 1;
      const requestCode = `LR-${1044 + nextId}`;
      const newReq = {
        id: nextId,
        request_code: requestCode,
        user_id: currentUser.id,
        leave_type_id: parsedTypeId,
        start_date: startDate,
        end_date: endDate,
        total_days: totalDays,
        reason: trimmedReason,
        status: 'Pending',
        balance_deducted: false,
        reviewer_id: null,
        review_comment: null,
        reviewed_at: null,
        created_at: new Date().toISOString(),
      };

      const assignedManager = currentUser.manager_id
        ? getUserById(currentUser.manager_id)
        : store.users.find((u) => u.role === 'hr_admin');
      const notifEntry = assignedManager
        ? {
            id: `notif-${nextId}-submitted`,
            leave_request_id: nextId,
            request_code: requestCode,
            event_type: 'submitted',
            recipient_name: assignedManager.full_name,
            recipient_email: assignedManager.email,
            subject: `[EasyLeave] New Leave Request ${requestCode} from ${currentUser.full_name}`,
            summary: `${targetLeaveType.name} · ${startDate} to ${endDate} (${totalDays}d)`,
            status: 'Simulated (SMTP Not Configured)',
            created_at: new Date().toISOString(),
          }
        : null;

      setStore((prev) => {
        const existingNotifs = prev.emailNotifications || [];
        const hasDup =
          notifEntry &&
          existingNotifs.some(
            (n) => n.leave_request_id === nextId && n.event_type === 'submitted'
          );
        return {
          ...prev,
          leaveRequests: [newReq, ...prev.leaveRequests],
          emailNotifications:
            notifEntry && !hasDup ? [notifEntry, ...existingNotifs] : existingNotifs,
        };
      });

      return { ok: true, data: newReq, notification: notifEntry };
    },
    [store.leaveRequests, store.users, currentUser, publicHolidayDates, getLeaveTypeById, getUserById, getBalancesForUser]
  );

  // Module 2: Cancel pending request (owner or HR admin)
  const cancelLeaveRequest = useCallback(
    (requestId) => {
      const target = store.leaveRequests.find((r) => r.id === requestId);
      if (!target) return { ok: false, error: 'Leave request not found.' };
      if (target.status !== 'Pending') {
        return { ok: false, error: `Cannot cancel a ${target.status.toLowerCase()} request.` };
      }
      if (target.user_id !== currentUser.id && currentUser.role !== 'hr_admin') {
        return { ok: false, error: 'Only the requester or HR Admin can cancel this request.' };
      }

      setStore((prev) => ({
        ...prev,
        leaveRequests: prev.leaveRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Cancelled',
                reviewed_at: new Date().toISOString(),
                review_comment: 'Cancelled by requester.',
              }
            : r
        ),
      }));
      return { ok: true };
    },
    [store.leaveRequests, currentUser]
  );

  // Module 3: Approve or reject request (Manager / HR Admin authorization check + balance deduction)
  const reviewLeaveRequest = useCallback(
    (requestId, decision, comment = '') => {
      if (currentUser.role !== 'manager' && currentUser.role !== 'hr_admin') {
        return {
          ok: false,
          error: 'Authorization required: switch to Manager or HR Admin role to review requests.',
        };
      }
      if (decision !== 'Approved' && decision !== 'Rejected') {
        return { ok: false, error: 'Invalid review decision.' };
      }

      const target = store.leaveRequests.find((r) => r.id === requestId);
      if (!target) return { ok: false, error: 'Leave request not found.' };
      if (target.user_id === currentUser.id) {
        return {
          ok: false,
          error: 'You cannot approve or reject your own leave request.',
        };
      }
      const requester = getUserById(target.user_id);
      if (currentUser.role === 'manager' && requester?.manager_id !== currentUser.id) {
        return {
          ok: false,
          error: 'Authorization denied: you can only review requests from your assigned team.',
        };
      }
      if (target.status !== 'Pending') {
        return { ok: false, error: `Request is already ${target.status}.` };
      }
      if (decision === 'Rejected' && comment.trim().length < 3) {
        return { ok: false, error: 'Please add a brief reason when rejecting a request.' };
      }

      if (decision === 'Approved') {
        const bal = getBalancesForUser(target.user_id, DEMO_YEAR).find(
          (b) => b.leave_type_id === target.leave_type_id
        );
        const check = canDeductBalanceForApproval({
          requestStatus: target.status,
          alreadyDeducted: Boolean(target.balance_deducted),
          requestedDays: target.total_days,
          availableDays: bal ? bal.available_days : 0,
        });
        if (!check.allowed) {
          return { ok: false, error: check.reason };
        }
      }

      setStore((prev) => {
        const updatedRequests = prev.leaveRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: decision,
                reviewer_id: currentUser.id,
                review_comment: comment.trim() || (decision === 'Approved' ? 'Approved.' : null),
                reviewed_at: new Date().toISOString(),
                balance_deducted: decision === 'Approved' ? true : Boolean(r.balance_deducted),
              }
            : r
        );

        let updatedBalances = prev.leaveBalances;
        if (decision === 'Approved') {
          const exists = prev.leaveBalances.some(
            (b) =>
              b.user_id === target.user_id &&
              b.leave_type_id === target.leave_type_id &&
              b.year === DEMO_YEAR
          );
          if (exists) {
            updatedBalances = prev.leaveBalances.map((b) =>
              b.user_id === target.user_id &&
              b.leave_type_id === target.leave_type_id &&
              b.year === DEMO_YEAR
                ? { ...b, used_days: Number(b.used_days) + Number(target.total_days) }
                : b
            );
          } else {
            const lt = prev.leaveTypes.find((t) => t.id === target.leave_type_id);
            updatedBalances = [
              ...prev.leaveBalances,
              {
                id: Date.now(),
                user_id: target.user_id,
                leave_type_id: target.leave_type_id,
                year: DEMO_YEAR,
                allocated_days: Number(lt?.default_quota || 0),
                used_days: Number(target.total_days),
                carried_forward_days: 0,
                notes: 'Auto-created on approval',
              },
            ];
          }
        }

        const eventType = decision === 'Approved' ? 'approved' : 'rejected';
        const existingNotifs = prev.emailNotifications || [];
        const hasDup = existingNotifs.some(
          (n) => n.leave_request_id === target.id && n.event_type === eventType
        );
        const empObj = prev.users.find((u) => u.id === target.user_id);
        const ltObj = prev.leaveTypes.find((t) => t.id === target.leave_type_id);
        const decisionNotif =
          empObj && !hasDup
            ? {
                id: `notif-${target.id}-${eventType}`,
                leave_request_id: target.id,
                request_code: target.request_code,
                event_type: eventType,
                recipient_name: empObj.full_name,
                recipient_email: empObj.email,
                subject: `[EasyLeave] Leave Request ${target.request_code} ${decision}`,
                summary: `${ltObj?.name || 'Leave'} · ${target.start_date} to ${target.end_date} (${target.total_days}d)${comment.trim() ? ` · Note: ${comment.trim()}` : ''}`,
                status: 'Simulated (SMTP Not Configured)',
                created_at: new Date().toISOString(),
              }
            : null;

        return {
          ...prev,
          leaveRequests: updatedRequests,
          leaveBalances: updatedBalances,
          emailNotifications: decisionNotif
            ? [decisionNotif, ...existingNotifs]
            : existingNotifs,
        };
      });

      return { ok: true };
    },
    [store.leaveRequests, currentUser, getBalancesForUser, getUserById]
  );

  // Module 4: HR Admin CRUD helpers
  const addDepartment = useCallback(
    ({ name, code, description }) => {
      const cleanName = name.trim();
      const cleanCode = code.trim().toUpperCase();
      if (cleanName.length < 2 || cleanCode.length < 2) {
        return { ok: false, error: 'Department name and code (min 2 chars) are required.' };
      }
      if (
        store.departments.some(
          (d) => d.code.toLowerCase() === cleanCode.toLowerCase() || d.name.toLowerCase() === cleanName.toLowerCase()
        )
      ) {
        return { ok: false, error: 'Department name or code already exists.' };
      }
      const nextId = store.departments.reduce((m, d) => Math.max(m, d.id), 0) + 1;
      setStore((prev) => ({
        ...prev,
        departments: [
          ...prev.departments,
          { id: nextId, name: cleanName, code: cleanCode, description: description.trim(), is_active: 1 },
        ],
      }));
      return { ok: true };
    },
    [store.departments]
  );

  const deleteDepartment = useCallback(
    (deptId) => {
      const assignedCount = store.users.filter((u) => u.department_id === deptId).length;
      if (assignedCount > 0) {
        return {
          ok: false,
          error: `Cannot delete department with ${assignedCount} assigned employee(s). Reassign them first.`,
        };
      }
      setStore((prev) => ({
        ...prev,
        departments: prev.departments.filter((d) => d.id !== deptId),
      }));
      return { ok: true };
    },
    [store.users]
  );

  const addEmployee = useCallback(
    ({ fullName, email, employeeCode, role, jobTitle, departmentId, managerId }) => {
      const cleanName = fullName.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanCode = employeeCode.trim().toUpperCase();
      if (cleanName.length < 2 || !cleanCode || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Valid name, employee code, and email are required.' };
      }
      if (store.users.some((u) => u.email.toLowerCase() === cleanEmail || u.employee_code === cleanCode)) {
        return { ok: false, error: 'An employee with that email or code already exists.' };
      }

      const nextId = store.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
      const newUser = {
        id: nextId,
        employee_code: cleanCode,
        full_name: cleanName,
        email: cleanEmail,
        role: role || 'employee',
        job_title: jobTitle.trim() || 'Team Member',
        department_id: departmentId ? Number(departmentId) : null,
        manager_id: managerId ? Number(managerId) : null,
        join_date: new Date().toISOString().slice(0, 10),
        is_active: 1,
      };

      const newBalances = store.leaveTypes.map((lt, idx) => ({
        id: Date.now() + idx,
        user_id: nextId,
        leave_type_id: lt.id,
        year: DEMO_YEAR,
        allocated_days: Number(lt.default_quota),
        used_days: 0,
        carried_forward_days: 0,
        notes: 'Initial allocation',
      }));

      setStore((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        leaveBalances: [...prev.leaveBalances, ...newBalances],
      }));
      return { ok: true };
    },
    [store.users, store.leaveTypes]
  );

  const deleteEmployee = useCallback(
    (userId) => {
      if (userId === currentUser.id) {
        return { ok: false, error: 'You cannot delete the currently active user profile.' };
      }
      setStore((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        leaveBalances: prev.leaveBalances.filter((b) => b.user_id !== userId),
        leaveRequests: prev.leaveRequests.filter((r) => r.user_id !== userId),
      }));
      return { ok: true };
    },
    [currentUser]
  );

  const addLeaveType = useCallback(
    (payload) => {
      if (currentUser.role !== 'hr_admin') {
        return { ok: false, error: 'Only HR Administrators can add leave types.' };
      }
      const validation = validateLeaveTypeInput(payload, store.leaveTypes);
      if (!validation.valid) {
        return { ok: false, error: validation.error };
      }
      const { name, code, defaultQuota, carryForwardMax, description } = validation.data;
      const nextId = store.leaveTypes.reduce((m, t) => Math.max(m, t.id), 0) + 1;
      const newLeaveType = {
        id: nextId,
        name,
        code,
        default_quota: defaultQuota,
        is_paid: payload.isPaid ? 1 : 0,
        carry_forward_max: carryForwardMax,
        description,
        color_token: 'teal',
        is_active: 1,
      };
      setStore((prev) => {
        // Initialize current-year leave_balances for every existing employee
        const newBalances = prev.users.map((u, idx) => ({
          id: Date.now() + idx,
          user_id: u.id,
          leave_type_id: nextId,
          year: DEMO_YEAR,
          allocated_days: defaultQuota,
          used_days: 0,
          carried_forward_days: 0,
          notes: 'Auto-initialized for new leave type',
        }));
        return {
          ...prev,
          leaveTypes: [...prev.leaveTypes, newLeaveType],
          leaveBalances: [...prev.leaveBalances, ...newBalances],
        };
      });
      return { ok: true, data: newLeaveType };
    },
    [store.leaveTypes, currentUser]
  );

  const updateLeaveType = useCallback(
    (leaveTypeId, payload) => {
      if (currentUser.role !== 'hr_admin') {
        return { ok: false, error: 'Only HR Administrators can edit leave types.' };
      }
      const existing = store.leaveTypes.find((lt) => lt.id === leaveTypeId);
      if (!existing) {
        return { ok: false, error: 'Leave type not found.' };
      }
      const validation = validateLeaveTypeInput(payload, store.leaveTypes, leaveTypeId);
      if (!validation.valid) {
        return { ok: false, error: validation.error };
      }
      const { name, code, defaultQuota, carryForwardMax, description } = validation.data;
      setStore((prev) => ({
        ...prev,
        leaveTypes: prev.leaveTypes.map((lt) =>
          lt.id === leaveTypeId
            ? {
                ...lt,
                name,
                code,
                default_quota: defaultQuota,
                is_paid: payload.isPaid ? 1 : 0,
                carry_forward_max: carryForwardMax,
                description,
              }
            : lt
        ),
        leaveBalances: prev.leaveBalances.map((b) =>
          b.leave_type_id === leaveTypeId &&
          b.year === DEMO_YEAR &&
          Number(b.allocated_days) === Number(existing.default_quota)
            ? { ...b, allocated_days: defaultQuota }
            : b
        ),
      }));
      return { ok: true };
    },
    [store.leaveTypes, currentUser]
  );

  const toggleLeaveTypeActive = useCallback(
    (leaveTypeId) => {
      if (currentUser.role !== 'hr_admin') {
        return { ok: false, error: 'Only HR Administrators can activate or deactivate leave types.' };
      }
      const existing = store.leaveTypes.find((lt) => lt.id === leaveTypeId);
      if (!existing) {
        return { ok: false, error: 'Leave type not found.' };
      }
      const nextActive = existing.is_active ? 0 : 1;
      setStore((prev) => ({
        ...prev,
        leaveTypes: prev.leaveTypes.map((lt) =>
          lt.id === leaveTypeId ? { ...lt, is_active: nextActive } : lt
        ),
      }));
      return { ok: true, isActive: Boolean(nextActive), name: existing.name };
    },
    [store.leaveTypes, currentUser]
  );

  const addHoliday = useCallback(
    ({ name, holidayDate, holidayType, description }) => {
      if (name.trim().length < 2 || !isValidIsoDate(holidayDate)) {
        return { ok: false, error: 'Valid holiday name and date are required.' };
      }
      const nextId = store.holidays.reduce((m, h) => Math.max(m, h.id), 0) + 1;
      setStore((prev) => ({
        ...prev,
        holidays: [...prev.holidays, {
          id: nextId,
          name: name.trim(),
          holiday_date: holidayDate,
          holiday_type: holidayType || 'Public',
          description: description.trim(),
        }].sort((a, b) => a.holiday_date.localeCompare(b.holiday_date)),
      }));
      return { ok: true };
    },
    [store.holidays]
  );

  const deleteHoliday = useCallback((holidayId) => {
    setStore((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((h) => h.id !== holidayId),
    }));
    return { ok: true };
  }, []);

  const updateLeaveBalance = useCallback(
    ({ userId, leaveTypeId, allocatedDays, usedDays, notes }) => {
      const alloc = Number(allocatedDays);
      const used = Number(usedDays);
      if (!Number.isFinite(alloc) || alloc < 0 || !Number.isFinite(used) || used < 0) {
        return { ok: false, error: 'Allocated and used days must be non-negative numbers.' };
      }
      setStore((prev) => {
        const idx = prev.leaveBalances.findIndex(
          (b) => b.user_id === Number(userId) && b.leave_type_id === Number(leaveTypeId) && b.year === DEMO_YEAR
        );
        if (idx >= 0) {
          const copy = [...prev.leaveBalances];
          copy[idx] = {
            ...copy[idx],
            allocated_days: alloc,
            used_days: used,
            notes: notes?.trim() || copy[idx].notes,
          };
          return { ...prev, leaveBalances: copy };
        }
        return {
          ...prev,
          leaveBalances: [
            ...prev.leaveBalances,
            {
              id: Date.now(),
              user_id: Number(userId),
              leave_type_id: Number(leaveTypeId),
              year: DEMO_YEAR,
              allocated_days: alloc,
              used_days: used,
              carried_forward_days: 0,
              notes: notes?.trim() || 'Manual HR adjustment',
            },
          ],
        };
      });
      return { ok: true };
    },
    []
  );

  const saveMilestoneSubmission = useCallback((weekNumber, submission) => {
    setStore((prev) => ({
      ...prev,
      submissions: {
        ...prev.submissions,
        [weekNumber]: {
          ...submission,
          submittedAt: new Date().toISOString(),
          status: 'Submitted (Local Record)',
        },
      },
    }));
    return { ok: true };
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDemoState();
    setStore(fresh);
  }, []);

  // Notifications computed from real pending / recent status events
  const notifications = useMemo(() => {
    const items = [];
    if (currentUser.role === 'manager' || currentUser.role === 'hr_admin') {
      const pending = enrichedRequests.filter((r) => r.status === 'Pending');
      pending.slice(0, 4).forEach((req) => {
        items.push({
          id: `pend-${req.id}`,
          title: `${req.employee_name} requested ${req.leave_type_name}`,
          meta: `${req.total_days} day(s) · ${req.start_date}`,
          targetPage: 'manager',
        });
      });
    } else {
      const mine = enrichedRequests.filter((r) => r.user_id === currentUser.id);
      mine.slice(0, 4).forEach((req) => {
        items.push({
          id: `mine-${req.id}`,
          title: `${req.request_code}: ${req.status}`,
          meta: `${req.leave_type_name} · ${req.start_date}`,
          targetPage: 'leave',
        });
      });
    }
    return items;
  }, [currentUser, enrichedRequests]);

  const value = {
    store,
    currentUser,
    switchRole,
    searchQuery,
    setSearchQuery,
    backendStatus,
    publicHolidayDates,
    enrichedRequests,
    notifications,
    getDepartmentName,
    getUserById,
    getLeaveTypeById,
    getBalancesForUser,
    submitLeaveRequest,
    cancelLeaveRequest,
    reviewLeaveRequest,
    addDepartment,
    deleteDepartment,
    addEmployee,
    deleteEmployee,
    addLeaveType,
    updateLeaveType,
    toggleLeaveTypeActive,
    addHoliday,
    deleteHoliday,
    updateLeaveBalance,
    saveMilestoneSubmission,
    resetAllDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
