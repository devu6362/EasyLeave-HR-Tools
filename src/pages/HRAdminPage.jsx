import { useMemo, useState } from 'react';
import {
  Users,
  Building2,
  Tags,
  Gift,
  Scale,
  BarChart3,
  Plus,
  Trash2,
  ShieldAlert,
  RotateCcw,
  Pencil,
  Power,
  AlertCircle,
  Save,
  X,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { DEMO_YEAR } from '../data/demoSeed';
import { formatShortDate } from '../utils/dateUtils';

const TABS = [
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'leave-types', label: 'Leave Types', icon: Tags },
  { id: 'holidays', label: 'Holidays', icon: Gift },
  { id: 'balances', label: 'Balances', icon: Scale },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export default function HRAdminPage() {
  const {
    currentUser,
    switchRole,
    store,
    enrichedRequests,
    getDepartmentName,
    getUserById,
    getBalancesForUser,
    addEmployee,
    deleteEmployee,
    addDepartment,
    deleteDepartment,
    addLeaveType,
    updateLeaveType,
    toggleLeaveTypeActive,
    addHoliday,
    deleteHoliday,
    updateLeaveBalance,
    resetAllDemoData,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('employees');
  const isAdmin = currentUser.role === 'hr_admin';

  // Form states
  const [empForm, setEmpForm] = useState({
    employeeCode: '',
    fullName: '',
    email: '',
    role: 'employee',
    jobTitle: '',
    departmentId: '2',
    managerId: '2',
  });
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '' });
  const [typeForm, setTypeForm] = useState({
    name: '',
    code: '',
    defaultQuota: '5',
    carryForwardMax: '0',
    isPaid: true,
    description: '',
  });
  const [editingTypeId, setEditingTypeId] = useState(null);
  const [typeFormError, setTypeFormError] = useState('');
  const [holidayForm, setHolidayForm] = useState({
    name: '',
    holidayDate: '',
    holidayType: 'Public',
    description: '',
  });
  const [balanceForm, setBalanceForm] = useState({
    userId: '3',
    leaveTypeId: '1',
    allocatedDays: '16',
    usedDays: '6',
    notes: '',
  });

  // Report computations from actual state
  const reportStats = useMemo(() => {
    const byType = store.leaveTypes.map((lt) => {
      const reqs = enrichedRequests.filter((r) => r.leave_type_id === lt.id);
      const approvedDays = reqs
        .filter((r) => r.status === 'Approved')
        .reduce((s, r) => s + Number(r.total_days), 0);
      return { name: lt.name, code: lt.code, count: reqs.length, approvedDays };
    });

    const byDept = store.departments.map((dept) => {
      const deptUsers = store.users.filter((u) => u.department_id === dept.id);
      const userIds = new Set(deptUsers.map((u) => u.id));
      const approvedDays = enrichedRequests
        .filter((r) => userIds.has(r.user_id) && r.status === 'Approved')
        .reduce((s, r) => s + Number(r.total_days), 0);
      return {
        name: dept.name,
        code: dept.code,
        employees: deptUsers.length,
        approvedDays,
      };
    });

    const maxTypeDays = Math.max(1, ...byType.map((x) => x.approvedDays));
    const maxDeptDays = Math.max(1, ...byDept.map((x) => x.approvedDays));

    return {
      totalApprovedDays: enrichedRequests
        .filter((r) => r.status === 'Approved')
        .reduce((s, r) => s + Number(r.total_days), 0),
      pendingCount: enrichedRequests.filter((r) => r.status === 'Pending').length,
      approvedCount: enrichedRequests.filter((r) => r.status === 'Approved').length,
      rejectedCount: enrichedRequests.filter((r) => r.status === 'Rejected').length,
      byType,
      byDept,
      maxTypeDays,
      maxDeptDays,
    };
  }, [store, enrichedRequests]);

  const handleAction = (result, successMsg, onSuccess) => {
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }
    showToast(successMsg, 'success');
    onSuccess?.();
  };

  return (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-bold">
                HR Admin Authorization Required (Current: {currentUser.role})
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                You can browse policies and reports below. Switch to{' '}
                <strong>HR Admin</strong> to create or edit organization records.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchRole('hr_admin')}
            className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Switch to HR Admin
          </button>
        </div>
      )}

      {/* Module Tabs */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="HR Administration sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            resetAllDemoData();
            showToast('Demo data restored to default seed records.', 'info');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Demo Data
        </button>
      </div>

      {/* TAB 1: EMPLOYEES */}
      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="card-surface overflow-hidden xl:col-span-8">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Employee Directory ({store.users.length})
              </h2>
              <PlaceholderBadge variant="teal">Active Roster</PlaceholderBadge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-3 py-3">Department</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">Manager</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {store.users.map((u) => (
                    <tr key={u.id} className="hover:bg-teal-50/30">
                      <td className="px-5 py-3">
                        <p className="font-bold text-slate-800">{u.full_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {u.employee_code} · {u.email}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {getDepartmentName(u.department_id)}
                      </td>
                      <td className="px-3 py-3">
                        <PlaceholderBadge
                          variant={
                            u.role === 'hr_admin'
                              ? 'teal'
                              : u.role === 'manager'
                                ? 'sky'
                                : 'slate'
                          }
                        >
                          {u.role.replace('_', ' ')}
                        </PlaceholderBadge>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {u.manager_id ? getUserById(u.manager_id)?.full_name || '—' : '—'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={!isAdmin || u.id === currentUser.id}
                          onClick={() =>
                            handleAction(
                              deleteEmployee(u.id),
                              `${u.full_name} removed from directory.`
                            )
                          }
                          aria-label={`Delete ${u.full_name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card-surface p-5 xl:col-span-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Add Employee
            </h3>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleAction(addEmployee(empForm), 'Employee added and leave balances initialized.', () =>
                  setEmpForm({
                    employeeCode: '',
                    fullName: '',
                    email: '',
                    role: 'employee',
                    jobTitle: '',
                    departmentId: '2',
                    managerId: '2',
                  })
                );
              }}
            >
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Code</label>
                  <input
                    required
                    disabled={!isAdmin}
                    placeholder="IND-007"
                    value={empForm.employeeCode}
                    onChange={(e) => setEmpForm((p) => ({ ...p, employeeCode: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Role</label>
                  <select
                    disabled={!isAdmin}
                    value={empForm.role}
                    onChange={(e) => setEmpForm((p) => ({ ...p, role: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="hr_admin">HR Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Full Name</label>
                <input
                  required
                  disabled={!isAdmin}
                  placeholder="Siddharth Rao"
                  value={empForm.fullName}
                  onChange={(e) => setEmpForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Email</label>
                <input
                  required
                  type="email"
                  disabled={!isAdmin}
                  placeholder="siddharth@indigohr.demo"
                  value={empForm.email}
                  onChange={(e) => setEmpForm((p) => ({ ...p, email: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Job Title</label>
                <input
                  disabled={!isAdmin}
                  placeholder="Backend Developer"
                  value={empForm.jobTitle}
                  onChange={(e) => setEmpForm((p) => ({ ...p, jobTitle: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Department</label>
                  <select
                    disabled={!isAdmin}
                    value={empForm.departmentId}
                    onChange={(e) => setEmpForm((p) => ({ ...p, departmentId: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  >
                    {store.departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Manager</label>
                  <select
                    disabled={!isAdmin}
                    value={empForm.managerId}
                    onChange={(e) => setEmpForm((p) => ({ ...p, managerId: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  >
                    <option value="">None</option>
                    {store.users
                      .filter((u) => u.role === 'manager' || u.role === 'hr_admin')
                      .map((m) => (
                        <option key={m.id} value={m.id}>{m.full_name}</option>
                      ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={!isAdmin}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Employee
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: DEPARTMENTS */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-8">
            {store.departments.map((dept) => {
              const count = store.users.filter((u) => u.department_id === dept.id).length;
              return (
                <div key={dept.id} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-teal-700">
                        {dept.code}
                      </span>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                        {dept.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() =>
                        handleAction(deleteDepartment(dept.id), `Deleted ${dept.name}.`)
                      }
                      aria-label={`Delete ${dept.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {dept.description || 'No description provided.'}
                  </p>
                  <div className="mt-4">
                    <PlaceholderBadge variant="teal">{count} employee(s)</PlaceholderBadge>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="card-surface p-5 xl:col-span-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Create Department
            </h3>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleAction(addDepartment(deptForm), 'Department created.', () =>
                  setDeptForm({ name: '', code: '', description: '' })
                );
              }}
            >
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Name</label>
                <input
                  required
                  disabled={!isAdmin}
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Customer Success"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Code</label>
                <input
                  required
                  disabled={!isAdmin}
                  value={deptForm.code}
                  onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
                  placeholder="CS"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Description</label>
                <textarea
                  rows={2}
                  disabled={!isAdmin}
                  value={deptForm.description}
                  onChange={(e) => setDeptForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Client onboarding and support..."
                  className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={!isAdmin}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Department
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 3: LEAVE TYPES */}
      {activeTab === 'leave-types' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-8">
            {store.leaveTypes.map((lt) => {
              const isActiveType = Boolean(lt.is_active);
              const isEditingThis = editingTypeId === lt.id;
              return (
                <article
                  key={lt.id}
                  className={`card-surface flex flex-col justify-between p-5 transition-colors ${
                    isEditingThis
                      ? 'border-teal-500 ring-2 ring-teal-500/20'
                      : !isActiveType
                        ? 'opacity-75 bg-slate-50/70'
                        : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-teal-700">
                          {lt.code}
                        </span>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {lt.name}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <PlaceholderBadge variant={lt.is_paid ? 'emerald' : 'slate'}>
                          {lt.is_paid ? 'Paid' : 'Unpaid'}
                        </PlaceholderBadge>
                        <PlaceholderBadge variant={isActiveType ? 'teal' : 'rose'}>
                          {isActiveType ? 'Active' : 'Inactive'}
                        </PlaceholderBadge>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {lt.description || 'No policy description provided.'}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                      <span>
                        Quota: <strong className="text-slate-900">{lt.default_quota}d/yr</strong>
                      </span>
                      <span>
                        Carry-forward:{' '}
                        <strong className="text-slate-900">{lt.carry_forward_max}d</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => {
                          setTypeFormError('');
                          setEditingTypeId(lt.id);
                          setTypeForm({
                            name: lt.name,
                            code: lt.code,
                            defaultQuota: String(lt.default_quota),
                            carryForwardMax: String(lt.carry_forward_max ?? 0),
                            isPaid: Boolean(lt.is_paid),
                            description: lt.description || '',
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => {
                          const res = toggleLeaveTypeActive(lt.id);
                          if (!res.ok) {
                            showToast(res.error, 'error');
                            return;
                          }
                          showToast(
                            `${res.name} ${res.isActive ? 'activated' : 'deactivated'}.`,
                            res.isActive ? 'success' : 'info'
                          );
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${
                          isActiveType
                            ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3 w-3" />
                        {isActiveType ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="card-surface p-5 xl:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                {editingTypeId ? 'Edit Leave Type' : 'Add Leave Type'}
              </h3>
              {editingTypeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTypeId(null);
                    setTypeFormError('');
                    setTypeForm({
                      name: '',
                      code: '',
                      defaultQuota: '5',
                      carryForwardMax: '0',
                      isPaid: true,
                      description: '',
                    });
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3 w-3" />
                  Cancel
                </button>
              )}
            </div>

            <form
              noValidate
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setTypeFormError('');
                const result = editingTypeId
                  ? updateLeaveType(editingTypeId, typeForm)
                  : addLeaveType(typeForm);
                if (!result.ok) {
                  setTypeFormError(result.error);
                  showToast(result.error, 'error');
                  return;
                }
                showToast(
                  editingTypeId
                    ? `Leave type "${typeForm.name.trim()}" updated.`
                    : `Leave type "${typeForm.name.trim()}" added and initialized for employees.`,
                  'success'
                );
                setEditingTypeId(null);
                setTypeForm({
                  name: '',
                  code: '',
                  defaultQuota: '5',
                  carryForwardMax: '0',
                  isPaid: true,
                  description: '',
                });
              }}
            >
              {typeFormError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span>{typeFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label htmlFor="lt-name" className="text-[11px] font-semibold text-slate-600">
                    Name
                  </label>
                  <input
                    id="lt-name"
                    required
                    disabled={!isAdmin}
                    value={typeForm.name}
                    onChange={(e) => {
                      setTypeFormError('');
                      setTypeForm((p) => ({ ...p, name: e.target.value }));
                    }}
                    placeholder="Bereavement Leave"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label htmlFor="lt-code" className="text-[11px] font-semibold text-slate-600">
                    Code
                  </label>
                  <input
                    id="lt-code"
                    required
                    disabled={!isAdmin}
                    value={typeForm.code}
                    onChange={(e) => {
                      setTypeFormError('');
                      setTypeForm((p) => ({ ...p, code: e.target.value }));
                    }}
                    placeholder="BL"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="lt-quota" className="text-[11px] font-semibold text-slate-600">
                    Annual Quota
                  </label>
                  <input
                    id="lt-quota"
                    type="number"
                    disabled={!isAdmin}
                    value={typeForm.defaultQuota}
                    onChange={(e) => {
                      setTypeFormError('');
                      setTypeForm((p) => ({ ...p, defaultQuota: e.target.value }));
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label htmlFor="lt-carry" className="text-[11px] font-semibold text-slate-600">
                    Carry Forward
                  </label>
                  <input
                    id="lt-carry"
                    type="number"
                    disabled={!isAdmin}
                    value={typeForm.carryForwardMax}
                    onChange={(e) => {
                      setTypeFormError('');
                      setTypeForm((p) => ({ ...p, carryForwardMax: e.target.value }));
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  disabled={!isAdmin}
                  checked={typeForm.isPaid}
                  onChange={(e) => setTypeForm((p) => ({ ...p, isPaid: e.target.checked }))}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Paid leave category
              </label>
              <div>
                <label htmlFor="lt-desc" className="text-[11px] font-semibold text-slate-600">
                  Description
                </label>
                <input
                  id="lt-desc"
                  disabled={!isAdmin}
                  value={typeForm.description}
                  onChange={(e) => setTypeForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Policy summary..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={!isAdmin}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                {editingTypeId ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {editingTypeId ? 'Update Leave Type' : 'Save Leave Type'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 4: HOLIDAYS */}
      {activeTab === 'holidays' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="card-surface overflow-hidden xl:col-span-8">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Company Holiday Calendar ({store.holidays.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {store.holidays.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-teal-50/30"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{h.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatShortDate(h.holiday_date)} · {h.description || 'Holiday observance'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <PlaceholderBadge variant={h.holiday_type === 'Public' ? 'teal' : 'amber'}>
                      {h.holiday_type}
                    </PlaceholderBadge>
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => handleAction(deleteHoliday(h.id), `Removed ${h.name}.`)}
                      aria-label={`Remove ${h.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card-surface p-5 xl:col-span-4">
            <h3 className="font-display text-sm font-bold text-slate-900">Add Holiday</h3>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleAction(addHoliday(holidayForm), 'Holiday added to calendar.', () =>
                  setHolidayForm({ name: '', holidayDate: '', holidayType: 'Public', description: '' })
                );
              }}
            >
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Holiday Name</label>
                <input
                  required
                  disabled={!isAdmin}
                  value={holidayForm.name}
                  onChange={(e) => setHolidayForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Christmas Day"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Date</label>
                  <input
                    required
                    type="date"
                    disabled={!isAdmin}
                    value={holidayForm.holidayDate}
                    onChange={(e) => setHolidayForm((p) => ({ ...p, holidayDate: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Type</label>
                  <select
                    disabled={!isAdmin}
                    value={holidayForm.holidayType}
                    onChange={(e) => setHolidayForm((p) => ({ ...p, holidayType: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  >
                    <option value="Public">Public</option>
                    <option value="Optional">Optional</option>
                    <option value="Company">Company</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Notes</label>
                <input
                  disabled={!isAdmin}
                  value={holidayForm.description}
                  onChange={(e) => setHolidayForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Optional description"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={!isAdmin}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Holiday
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 5: BALANCES */}
      {activeTab === 'balances' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="card-surface overflow-hidden xl:col-span-8">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Leave Balances Ledger (FY {DEMO_YEAR})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Employee</th>
                    {store.leaveTypes.map((lt) => (
                      <th key={lt.id} className="px-3 py-3 text-center">
                        {lt.code} Left
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {store.users.map((u) => {
                    const bList = getBalancesForUser(u.id, DEMO_YEAR);
                    return (
                      <tr key={u.id} className="hover:bg-teal-50/30">
                        <td className="px-5 py-3">
                          <p className="font-bold text-slate-800">{u.full_name}</p>
                          <p className="text-[11px] text-slate-500">{u.employee_code}</p>
                        </td>
                        {store.leaveTypes.map((lt) => {
                          const match = bList.find((b) => b.leave_type_id === lt.id);
                          return (
                            <td key={lt.id} className="px-3 py-3 text-center">
                              <span className="font-bold text-teal-800">
                                {match ? match.available_days : '—'}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {match ? `/${match.allocated_days + match.carried_forward_days}` : ''}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card-surface p-5 xl:col-span-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Adjust Balance
            </h3>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleAction(updateLeaveBalance(balanceForm), 'Leave balance updated.');
              }}
            >
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Employee</label>
                <select
                  disabled={!isAdmin}
                  value={balanceForm.userId}
                  onChange={(e) => setBalanceForm((p) => ({ ...p, userId: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                >
                  {store.users.map((u) => (
                    <option key={u.id} value={u.id}>{u.full_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Leave Type</label>
                <select
                  disabled={!isAdmin}
                  value={balanceForm.leaveTypeId}
                  onChange={(e) => setBalanceForm((p) => ({ ...p, leaveTypeId: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                >
                  {store.leaveTypes.map((lt) => (
                    <option key={lt.id} value={lt.id}>{lt.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Allocated</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!isAdmin}
                    value={balanceForm.allocatedDays}
                    onChange={(e) => setBalanceForm((p) => ({ ...p, allocatedDays: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Used</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!isAdmin}
                    value={balanceForm.usedDays}
                    onChange={(e) => setBalanceForm((p) => ({ ...p, usedDays: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Audit Note</label>
                <input
                  disabled={!isAdmin}
                  value={balanceForm.notes}
                  onChange={(e) => setBalanceForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Reason for adjustment..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs disabled:bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={!isAdmin}
                className="w-full rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                Update Balance
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 6: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Active Employees', value: store.users.length, tone: 'text-teal-700' },
              { label: 'Approved Days', value: reportStats.totalApprovedDays, tone: 'text-emerald-700' },
              { label: 'Pending Requests', value: reportStats.pendingCount, tone: 'text-amber-700' },
              { label: 'Rejected Requests', value: reportStats.rejectedCount, tone: 'text-rose-700' },
            ].map((kpi) => (
              <div key={kpi.label} className="card-surface p-5">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className={`mt-1 font-display text-3xl font-bold ${kpi.tone}`}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-[10.5px] text-slate-400">
                  Computed from live app state
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="card-surface p-5 sm:p-6">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Approved Leave Days by Type
              </h3>
              <div className="mt-4 space-y-3.5">
                {reportStats.byType.map((row) => (
                  <div key={row.code}>
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{row.name}</span>
                      <span className="text-slate-500">
                        {row.approvedDays} day(s) · {row.count} req(s)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-teal-600 transition-all"
                        style={{
                          width: `${Math.round((row.approvedDays / reportStats.maxTypeDays) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Approved Leave Days by Department
              </h3>
              <div className="mt-4 space-y-3.5">
                {reportStats.byDept.map((row) => (
                  <div key={row.code}>
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        {row.name} ({row.employees} staff)
                      </span>
                      <span className="text-slate-500">{row.approvedDays} day(s)</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.round((row.approvedDays / reportStats.maxDeptDays) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
