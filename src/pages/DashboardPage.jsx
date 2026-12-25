import { useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  CalendarPlus,
  Users,
  ArrowRight,
  Info,
  Gift,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import LeaveBalanceCard from '../components/LeaveBalanceCard';
import PlaceholderBadge from '../components/PlaceholderBadge';

/**
 * DashboardPage.jsx
 * -----------------
 * Initial Week 1 Employee Dashboard UI layout for Indigo HR Solutions.
 *
 * IMPORTANT: All metrics, balances, holidays, and leave request rows below
 * are STATIC SAMPLE DATA for visual layout verification only. No backend API,
 * authentication, or MySQL database is connected during Week 1.
 */
const SUMMARY_STATS = [
  {
    label: 'Annual Allowance',
    value: '28',
    caption: 'Sample full-year leave quota',
    badgeText: 'FY 2026',
    icon: CalendarDays,
    tone: 'teal',
  },
  {
    label: 'Available Balance',
    value: '18',
    caption: 'Remaining eligible days (sample)',
    badgeText: 'Healthy',
    icon: CalendarCheck,
    tone: 'emerald',
  },
  {
    label: 'Pending Requests',
    value: '02',
    caption: 'Awaiting manager review (mock)',
    badgeText: 'Preview',
    icon: CalendarClock,
    tone: 'amber',
  },
  {
    label: 'Days Taken',
    value: '10',
    caption: 'Approved days in current year',
    badgeText: '36% used',
    icon: Clock,
    tone: 'slate',
  },
];

const LEAVE_BALANCES = [
  {
    category: 'Annual Leave',
    available: 10,
    used: 6,
    total: 16,
    barColor: 'bg-teal-600',
    chipColor: 'bg-teal-50 text-teal-700',
  },
  {
    category: 'Sick Leave',
    available: 4,
    used: 2,
    total: 6,
    barColor: 'bg-emerald-500',
    chipColor: 'bg-emerald-50 text-emerald-700',
  },
  {
    category: 'Casual Leave',
    available: 2,
    used: 2,
    total: 4,
    barColor: 'bg-cyan-600',
    chipColor: 'bg-cyan-50 text-cyan-700',
  },
  {
    category: 'Optional Holiday',
    available: 2,
    used: 0,
    total: 2,
    barColor: 'bg-teal-400',
    chipColor: 'bg-teal-50 text-teal-700',
  },
];

const SAMPLE_REQUESTS = [
  {
    id: 'LR-1042',
    type: 'Annual Leave',
    dates: 'Jan 12 – Jan 14, 2027',
    days: 3,
    status: 'Pending',
    manager: 'Priya Nair',
  },
  {
    id: 'LR-1038',
    type: 'Sick Leave',
    dates: 'Dec 08 – Dec 09, 2026',
    days: 2,
    status: 'Approved',
    manager: 'Priya Nair',
  },
  {
    id: 'LR-1031',
    type: 'Casual Leave',
    dates: 'Nov 20, 2026',
    days: 1,
    status: 'Approved',
    manager: 'Priya Nair',
  },
  {
    id: 'LR-1024',
    type: 'Annual Leave',
    dates: 'Oct 28 – Oct 29, 2026',
    days: 2,
    status: 'Rejected',
    manager: 'Priya Nair',
  },
];

const UPCOMING_HOLIDAYS = [
  { date: 'Jan 01', day: 'Friday', name: "New Year's Day" },
  { date: 'Jan 26', day: 'Tuesday', name: 'Republic Day' },
  { date: 'Mar 04', day: 'Thursday', name: 'Holi Festival' },
];

const STATUS_STYLES = {
  Approved: {
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  Pending: {
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: CalendarClock,
  },
  Rejected: {
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: XCircle,
  },
};

export default function DashboardPage({ onNavigate }) {
  // Only displays a static informational banner when the preview button is clicked.
  // No leave application logic is implemented in Week 1.
  const [showComingSoonNote, setShowComingSoonNote] = useState(false);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-800 via-teal-700 to-teal-600 p-6 text-white shadow-lg shadow-teal-900/10 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-teal-300/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-50 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-teal-200" />
              Indigo HR Solutions · Week 1 UI Foundation
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to EasyLeave HR Tools
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-teal-50/90 sm:text-base">
              A clean, responsive dashboard foundation for managing employee leave
              balances, application tracking, manager reviews, and HR administration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowComingSoonNote((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm transition-all hover:bg-teal-50 active:scale-[0.98]"
            >
              <CalendarPlus className="h-4 w-4" />
              Apply for Leave
              <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                Soon
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wireframes')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              View Wireframes
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showComingSoonNote && (
          <div className="relative mt-5 flex items-start gap-3 rounded-xl border border-white/20 bg-teal-950/35 px-4 py-3 text-xs text-teal-50 backdrop-blur-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-200" />
            <p className="leading-relaxed">
              <strong>Week 1 Notice:</strong> Leave application submission, validation,
              and MySQL persistence are intentionally <em>not</em> implemented yet. Visit{' '}
              <button
                type="button"
                onClick={() => onNavigate('wireframes')}
                className="font-semibold underline decoration-teal-200 underline-offset-2 hover:text-white"
              >
                Leave UI Wireframe
              </button>{' '}
              to preview the planned form layout.
            </p>
          </div>
        )}
      </section>

      {/* KPI Summary Cards */}
      <section aria-label="Leave summary metrics">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-slate-800">
            Employee Summary Overview
          </h3>
          <PlaceholderBadge variant="slate">Static Sample Data</PlaceholderBadge>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SUMMARY_STATS.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      {/* Main Content Split: Balance + Recent Table (Left) | Holidays + Roles (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 xl:col-span-2">
          {/* Leave Balances Section */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Leave Balance Breakdown
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Visual preview of annual leave quotas by category (sample data).
                </p>
              </div>
              <PlaceholderBadge variant="teal">UI Preview</PlaceholderBadge>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {LEAVE_BALANCES.map((item) => (
                <LeaveBalanceCard key={item.category} {...item} />
              ))}
            </div>
          </section>

          {/* Recent Leave Requests Table Preview */}
          <section className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Recent Leave Requests
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Read-only table layout for tracking employee leave status.
                </p>
              </div>
              <PlaceholderBadge variant="amber">Mock Rows · Read Only</PlaceholderBadge>
            </div>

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
                  {SAMPLE_REQUESTS.map((req) => {
                    const statusConfig = STATUS_STYLES[req.status];
                    const StatusIcon = statusConfig.icon;
                    return (
                      <tr
                        key={req.id}
                        className="transition-colors hover:bg-teal-50/30"
                      >
                        <td className="px-6 py-3.5 font-mono text-xs font-semibold text-teal-700">
                          {req.id}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800">
                          {req.type}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {req.dates}
                        </td>
                        <td className="px-4 py-3.5 text-center font-semibold text-slate-700">
                          {req.days}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {req.manager}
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
          </section>
        </div>

        {/* Right Side Column */}
        <div className="space-y-6">
          {/* Upcoming Holidays Preview */}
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
              <PlaceholderBadge variant="slate">Sample</PlaceholderBadge>
            </div>

            <ul className="mt-4 space-y-3">
              {UPCOMING_HOLIDAYS.map((holiday) => (
                <li
                  key={holiday.name}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{holiday.name}</p>
                    <p className="text-xs text-slate-500">{holiday.day}</p>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-teal-700 shadow-sm ring-1 ring-slate-200/80">
                    {holiday.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Planned System Roles Quick Card */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Users className="h-4 w-4" />
                </span>
                <h3 className="font-display text-base font-bold text-slate-900">
                  System User Roles
                </h3>
              </div>
              <PlaceholderBadge variant="teal">3 Roles</PlaceholderBadge>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Requirements analysis identified three core user roles to be built in
              Phase 2.
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  name: 'Employee',
                  desc: 'Apply for leave, view balances, track status',
                },
                {
                  name: 'Manager',
                  desc: 'Review team requests, approve or reject leaves',
                },
                {
                  name: 'HR Administrator',
                  desc: 'Manage policies, leave quotas, and reports',
                },
              ].map((role) => (
                <div
                  key={role.name}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <p className="text-xs font-bold text-teal-800">{role.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{role.desc}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('roles')}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100"
            >
              Explore Roles &amp; Workflow
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </div>
      </div>

      {/* Clear Week 1 Disclaimer Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/50 px-4 py-3 text-xs text-teal-900">
        <span>
          <strong>Week 1 Foundation Build:</strong> Responsive layout, dashboard UI, and
          project documentation are complete. Backend APIs, login auth, and MySQL are
          not connected yet.
        </span>
        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900"
        >
          View Roadmap →
        </button>
      </footer>
    </div>
  );
}
