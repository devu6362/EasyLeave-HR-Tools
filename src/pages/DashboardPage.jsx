import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
  Ban,
  CalendarPlus,
  ArrowRight,
  Gift,
  Users,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import LeaveBalanceCard from '../components/LeaveBalanceCard';
import PlaceholderBadge from '../components/PlaceholderBadge';
import EmptyState from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { DEMO_YEAR } from '../data/demoSeed';
import { formatDateRange, formatMonthDay, formatWeekday } from '../utils/dateUtils';

const BAR_COLORS = {
  teal: { bar: 'bg-teal-600', chip: 'bg-teal-50 text-teal-700' },
  emerald: { bar: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700' },
  cyan: { bar: 'bg-cyan-600', chip: 'bg-cyan-50 text-cyan-700' },
  sky: { bar: 'bg-sky-500', chip: 'bg-sky-50 text-sky-700' },
};

const STATUS_STYLES = {
  Approved: { classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  Pending: { classes: 'bg-amber-50 text-amber-700 border-amber-200', icon: CalendarClock },
  Rejected: { classes: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
  Cancelled: { classes: 'bg-slate-100 text-slate-600 border-slate-200', icon: Ban },
};

export default function DashboardPage({ onNavigate }) {
  const {
    currentUser,
    enrichedRequests,
    getBalancesForUser,
    store,
    searchQuery,
    backendStatus,
    getDepartmentName,
  } = useApp();

  const balances = getBalancesForUser(currentUser.id, DEMO_YEAR);
  const myRequests = enrichedRequests.filter((r) => r.user_id === currentUser.id);
  const filteredRequests = myRequests.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.request_code.toLowerCase().includes(q) ||
      r.leave_type_name.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q) ||
      (r.reason || '').toLowerCase().includes(q)
    );
  });

  const totalAllocated = balances.reduce(
    (sum, b) => sum + b.allocated_days + b.carried_forward_days,
    0
  );
  const totalAvailable = balances.reduce((sum, b) => sum + b.available_days, 0);
  const totalUsed = balances.reduce((sum, b) => sum + b.used_days, 0);
  const pendingCount = myRequests.filter((r) => r.status === 'Pending').length;
  const usedPct = totalAllocated > 0 ? Math.round((totalUsed / totalAllocated) * 100) : 0;

  const upcomingHolidays = store.holidays.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Clean Teal Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-teal-700 p-6 text-white shadow-sm sm:p-8">
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-50">
              Indigo HR Solutions · {getDepartmentName(currentUser.department_id)}
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {currentUser.full_name}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-teal-100">
              {currentUser.job_title} ({currentUser.employee_code}) · Track your FY{' '}
              {DEMO_YEAR} leave balances, submit new applications, and monitor approval
              status in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('leave')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm transition-colors hover:bg-teal-50"
            >
              <CalendarPlus className="h-4 w-4" />
              Apply for Leave
            </button>
            <button
              type="button"
              onClick={() => onNavigate('internship')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Internship Progress
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section aria-label="Employee leave summary metrics">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-slate-800">
            Personal Leave Summary (FY {DEMO_YEAR})
          </h3>
          <PlaceholderBadge variant={backendStatus.dbConnected ? 'emerald' : 'amber'}>
            {backendStatus.dbConnected ? 'MySQL Live Data' : 'Interactive Demo Data'}
          </PlaceholderBadge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={CalendarDays}
            label="Annual Allowance"
            value={String(totalAllocated)}
            caption="Allocated + carried-forward days"
            badgeText={`FY ${DEMO_YEAR}`}
            tone="teal"
          />
          <StatCard
            icon={CalendarCheck}
            label="Available Balance"
            value={String(totalAvailable)}
            caption="Eligible days remaining"
            badgeText={totalAvailable > 5 ? 'Healthy' : 'Low'}
            tone="emerald"
          />
          <StatCard
            icon={CalendarClock}
            label="Pending Requests"
            value={String(pendingCount).padStart(2, '0')}
            caption="Awaiting manager review"
            badgeText={pendingCount > 0 ? 'In Review' : 'Clear'}
            tone="amber"
          />
          <StatCard
            icon={Clock}
            label="Days Used"
            value={String(totalUsed)}
            caption="Approved days deducted"
            badgeText={`${usedPct}% used`}
            tone="slate"
          />
        </div>
      </section>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Leave Balances */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Leave Balance Breakdown
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Automatically updates when a Manager or HR Admin approves a request.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leave')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                New Request →
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {balances.map((item) => {
                const palette = BAR_COLORS[item.color_token] || BAR_COLORS.teal;
                return (
                  <LeaveBalanceCard
                    key={item.id}
                    category={item.leave_type_name}
                    available={item.available_days}
                    used={item.used_days}
                    total={item.allocated_days + item.carried_forward_days}
                    barColor={palette.bar}
                    chipColor={palette.chip}
                  />
                );
              })}
            </div>
          </section>

          {/* Recent Leave History */}
          <section className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Recent Leave History
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Showing requests submitted by {currentUser.full_name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leave')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={CalendarDays}
                  title="No matching leave requests"
                  description={
                    searchQuery
                      ? 'Try clearing the search bar to see all requests.'
                      : 'Submit your first leave request to track it here.'
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3">Request ID</th>
                      <th className="px-4 py-3">Leave Type</th>
                      <th className="px-4 py-3">Dates</th>
                      <th className="px-4 py-3 text-center">Days</th>
                      <th className="px-4 py-3">Reviewer</th>
                      <th className="px-6 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.slice(0, 6).map((req) => {
                      const statusConfig = STATUS_STYLES[req.status] || STATUS_STYLES.Pending;
                      const StatusIcon = statusConfig.icon;
                      return (
                        <tr key={req.id} className="transition-colors hover:bg-teal-50/30">
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-teal-700">
                            {req.request_code}
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-800">
                            {req.leave_type_name}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {formatDateRange(req.start_date, req.end_date)}
                          </td>
                          <td className="px-4 py-3.5 text-center font-semibold text-slate-700">
                            {req.total_days}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {req.reviewer_name || 'Awaiting review'}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusConfig.classes}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              {req.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Side Column */}
        <div className="space-y-6">
          {/* Upcoming Holidays */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Gift className="h-4 w-4" />
                </span>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Upcoming Holidays
                </h3>
              </div>
              <PlaceholderBadge variant="slate">{store.holidays.length} Total</PlaceholderBadge>
            </div>

            <ul className="mt-4 space-y-2.5">
              {upcomingHolidays.map((holiday) => (
                <li
                  key={holiday.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{holiday.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatWeekday(holiday.holiday_date)} · {holiday.holiday_type}
                    </p>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-teal-700 shadow-sm ring-1 ring-slate-200/80">
                    {formatMonthDay(holiday.holiday_date)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Role Quick Access */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Users className="h-4 w-4" />
              </span>
              <h3 className="font-display text-base font-bold text-slate-900">
                Quick Module Access
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Use the role dropdown in the top bar to test Employee, Manager, and HR
              Admin permissions.
            </p>
            <div className="mt-4 space-y-2">
              {[
                { id: 'leave', title: 'Leave Management', desc: 'Apply & cancel requests' },
                { id: 'manager', title: 'Manager Dashboard', desc: 'Approve or reject team leave' },
                { id: 'hr-admin', title: 'HR Administration', desc: 'Employees, policies & reports' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition-colors hover:border-teal-200 hover:bg-teal-50/40"
                >
                  <div>
                    <p className="text-xs font-bold text-teal-800">{link.title}</p>
                    <p className="text-[11px] text-slate-500">{link.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-teal-600" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
