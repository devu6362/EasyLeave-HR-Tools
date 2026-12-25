import {
  LayoutTemplate,
  Lock,
  Calendar,
  FileText,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';

/**
 * LeaveManagementPreviewPage.jsx
 * ------------------------------
 * Static, read-only UI wireframe preview of the future Leave Application Form
 * and Manager Review Queue. All fields and buttons are intentionally disabled
 * because leave submission and approvals are NOT part of Week 1 scope.
 */
export default function LeaveManagementPreviewPage() {
  return (
    <div className="space-y-6">
      {/* Info Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold">Non-Functional UI Wireframe (Week 1 Deliverable)</p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
            This page previews the planned structure for the{' '}
            <strong>Employee Leave Application Form</strong> and the{' '}
            <strong>Manager Review Interface</strong>. Controls are intentionally disabled
            — actual form handling, API calls, and approval logic begin in Phase 2.
          </p>
        </div>
      </div>

      {/* Low-Fidelity Wireframe Blueprint: Employee Dashboard */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <LayoutTemplate className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Wireframe 1: Employee Dashboard Structure
              </h2>
              <p className="text-xs text-slate-500">
                Blueprint illustrating responsive regions on desktop and tablet screens.
              </p>
            </div>
          </div>
          <PlaceholderBadge variant="teal">Low-Fi Blueprint</PlaceholderBadge>
        </div>

        <div className="wireframe-grid mt-5 rounded-xl border border-dashed border-teal-300 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Sidebar Wireframe */}
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white/90 p-3 lg:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                [A] Sidebar Navigation
              </p>
              <div className="mt-3 space-y-2">
                {['Brand Logo', 'Dashboard', 'Apply Leave', 'My History', 'Settings'].map(
                  (label) => (
                    <div
                      key={label}
                      className="rounded-md bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-500"
                    >
                      {label}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Main Region Wireframe */}
            <div className="space-y-3 lg:col-span-9">
              <div className="flex items-center justify-between rounded-lg border-2 border-dashed border-slate-300 bg-white/90 px-3 py-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  [B] Sticky Header · Search · Profile
                </span>
                <span className="h-5 w-16 rounded-full bg-teal-100" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {['KPI 1: Quota', 'KPI 2: Left', 'KPI 3: Pending', 'KPI 4: Taken'].map(
                  (card) => (
                    <div
                      key={card}
                      className="rounded-lg border-2 border-dashed border-teal-200 bg-teal-50/70 p-3 text-center text-[11px] font-semibold text-teal-800"
                    >
                      {card}
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white/90 p-4 md:col-span-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                    [C] Leave Balance Bars &amp; Recent Requests Table
                  </p>
                  <div className="mt-3 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-teal-200/80" />
                    <div className="h-3 w-2/3 rounded bg-slate-200" />
                    <div className="h-3 w-5/6 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white/90 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                    [D] Holidays &amp; Quick Links
                  </p>
                  <div className="mt-3 space-y-2">
                    <div className="h-6 rounded bg-slate-100" />
                    <div className="h-6 rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wireframe 2: Split View of Planned Form & Manager Queue */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Disabled Leave Application Form Mockup */}
        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Wireframe 2: Apply Leave Form
                </h3>
                <p className="text-xs text-slate-500">
                  Employee view (read-only preview)
                </p>
              </div>
            </div>
            <PlaceholderBadge variant="slate">
              <Lock className="h-3 w-3" /> Planned: Week 2+
            </PlaceholderBadge>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Leave Type
              </label>
              <select
                disabled
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400"
                defaultValue="annual"
              >
                <option value="annual">Annual Leave (Balance: 10 days)</option>
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Start Date
                </label>
                <div className="relative mt-1.5">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    disabled
                    readOnly
                    value="DD / MM / YYYY"
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  End Date
                </label>
                <div className="relative mt-1.5">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    disabled
                    readOnly
                    value="DD / MM / YYYY"
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Reason for Leave
              </label>
              <textarea
                rows={3}
                disabled
                placeholder="Employees will enter a brief reason and optional handover notes..."
                className="mt-1.5 w-full cursor-not-allowed resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400 placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-400"
              >
                Reset
              </button>
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-xl bg-teal-600/40 px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Request (Disabled in Week 1)
              </button>
            </div>
          </div>
        </section>

        {/* Disabled Manager Review Queue Mockup */}
        <section className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <UserCheck className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Wireframe 3: Manager Review Queue
                </h3>
                <p className="text-xs text-slate-500">
                  Approval actions disabled (UI mockup only)
                </p>
              </div>
            </div>
            <PlaceholderBadge variant="slate">
              <Lock className="h-3 w-3" /> Planned: Phase 2
            </PlaceholderBadge>
          </div>

          <div className="mt-5 space-y-3">
            {[
              {
                name: 'Ananya Verma',
                role: 'UI Designer',
                type: 'Annual Leave',
                range: 'Jan 18 – Jan 20 (3 days)',
              },
              {
                name: 'Rohan Kulkarni',
                role: 'QA Analyst',
                type: 'Sick Leave',
                range: 'Jan 11 (1 day)',
              },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.role}</p>
                  </div>
                  <PlaceholderBadge variant="amber">Pending</PlaceholderBadge>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span>
                    Type: <strong>{item.type}</strong>
                  </span>
                  <span>
                    Dates: <strong>{item.range}</strong>
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-slate-200/70 pt-3">
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-lg bg-emerald-600/35 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Approve (Mock)
                  </button>
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-400"
                  >
                    Reject (Mock)
                  </button>
                  <span className="ml-auto text-[11px] text-slate-400">
                    Read-only wireframe
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
