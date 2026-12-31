import { useMemo, useState } from 'react';
import {
  CalendarPlus,
  CalendarClock,
  CheckCircle2,
  XCircle,
  Ban,
  AlertCircle,
  Send,
  RotateCcw,
  Mail,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { DEMO_YEAR } from '../data/demoSeed';
import {
  calculateCalendarDays,
  calculateWorkingDays,
  formatDateRange,
} from '../utils/dateUtils';

const STATUS_STYLES = {
  Approved: { classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  Pending: { classes: 'bg-amber-50 text-amber-700 border-amber-200', icon: CalendarClock },
  Rejected: { classes: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle },
  Cancelled: { classes: 'bg-slate-100 text-slate-600 border-slate-200', icon: Ban },
};

const INITIAL_FORM = {
  leaveTypeId: '1',
  startDate: '',
  endDate: '',
  reason: '',
};

export default function LeaveManagementPage() {
  const {
    currentUser,
    store,
    enrichedRequests,
    getBalancesForUser,
    publicHolidayDates,
    submitLeaveRequest,
    cancelLeaveRequest,
    searchQuery,
  } = useApp();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelTarget, setCancelTarget] = useState(null);

  const activeLeaveTypes = useMemo(
    () => store.leaveTypes.filter((lt) => lt.is_active),
    [store.leaveTypes]
  );

  const effectiveLeaveTypeId = useMemo(() => {
    const match = activeLeaveTypes.find((lt) => String(lt.id) === String(form.leaveTypeId));
    return match ? String(match.id) : activeLeaveTypes[0] ? String(activeLeaveTypes[0].id) : '';
  }, [activeLeaveTypes, form.leaveTypeId]);

  const balances = getBalancesForUser(currentUser.id, DEMO_YEAR);
  const selectedBalance = balances.find(
    (b) => b.leave_type_id === Number(effectiveLeaveTypeId)
  );

  const durationInfo = useMemo(() => {
    if (!form.startDate || !form.endDate || form.endDate < form.startDate) {
      return { workingDays: 0, calendarDays: 0 };
    }
    return {
      workingDays: calculateWorkingDays(form.startDate, form.endDate, publicHolidayDates),
      calendarDays: calculateCalendarDays(form.startDate, form.endDate),
    };
  }, [form.startDate, form.endDate, publicHolidayDates]);

  const myRequests = useMemo(() => {
    return enrichedRequests
      .filter((r) => r.user_id === currentUser.id)
      .filter((r) => statusFilter === 'All' || r.status === statusFilter)
      .filter((r) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          r.request_code.toLowerCase().includes(q) ||
          r.leave_type_name.toLowerCase().includes(q) ||
          (r.reason || '').toLowerCase().includes(q)
        );
      });
  }, [enrichedRequests, currentUser.id, statusFilter, searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const result = submitLeaveRequest({ ...form, leaveTypeId: effectiveLeaveTypeId });
    if (!result.ok) {
      setFormError(result.error);
      showToast(result.error, 'error');
      return;
    }
    setForm(INITIAL_FORM);
    showToast(
      `Leave request ${result.data.request_code} submitted for ${result.data.total_days} working day(s). Manager notification logged (simulated).`,
      'success'
    );
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelLeaveRequest(cancelTarget.id);
    if (res.ok) {
      showToast(`Request ${cancelTarget.request_code} cancelled.`, 'info');
    } else {
      showToast(res.error, 'error');
    }
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Apply Leave Form */}
        <section className="card-surface p-5 sm:p-6 xl:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <CalendarPlus className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Apply for Leave
                </h2>
                <p className="text-xs text-slate-500">
                  Submitting as {currentUser.full_name}
                </p>
              </div>
            </div>
            <PlaceholderBadge variant="teal">Validated Form</PlaceholderBadge>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="leave-type-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Leave Type
              </label>
              <select
                id="leave-type-select"
                value={effectiveLeaveTypeId}
                onChange={(e) => setForm((p) => ({ ...p, leaveTypeId: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {activeLeaveTypes.map((lt) => {
                  const bal = balances.find((b) => b.leave_type_id === lt.id);
                  return (
                    <option key={lt.id} value={lt.id}>
                      {lt.name} ({bal ? bal.available_days : lt.default_quota} days available)
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="leave-start-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Start Date
                </label>
                <input
                  id="leave-start-date"
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      startDate: e.target.value,
                      endDate: p.endDate && p.endDate < e.target.value ? e.target.value : p.endDate,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="leave-end-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  End Date
                </label>
                <input
                  id="leave-end-date"
                  type="date"
                  required
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {/* Live Duration Calculator Summary */}
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-teal-100 bg-teal-50/60 p-3 text-center">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-teal-700">
                  Working Days
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-teal-900">
                  {durationInfo.workingDays}
                </p>
              </div>
              <div className="border-x border-teal-200/70">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-teal-700">
                  Calendar Days
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-slate-800">
                  {durationInfo.calendarDays}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-teal-700">
                  Balance Left
                </p>
                <p
                  className={`mt-0.5 font-display text-lg font-bold ${
                    selectedBalance && durationInfo.workingDays > selectedBalance.available_days
                      ? 'text-rose-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {selectedBalance ? selectedBalance.available_days : '—'}
                </p>
              </div>
            </div>
            <p className="-mt-2 text-[11px] text-slate-500">
              Working days automatically exclude weekends (Sat/Sun) and official Public holidays.
            </p>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="leave-reason"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Reason &amp; Handover Notes
                </label>
                <span className="text-[10px] text-slate-400">
                  {form.reason.length}/500
                </span>
              </div>
              <textarea
                id="leave-reason"
                rows={3}
                maxLength={500}
                required
                value={form.reason}
                onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="Describe the reason for leave and any task handover notes..."
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Request
              </button>
            </div>
          </form>
        </section>

        {/* Request History */}
        <section className="card-surface flex flex-col overflow-hidden xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                My Request History
              </h2>
              <p className="text-xs text-slate-500">
                Track status, reviewer feedback, or cancel pending applications.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    statusFilter === status
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-5 sm:p-6">
            {myRequests.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No leave requests found"
                description="No requests match your current filter. Submit a new request using the form."
              />
            ) : (
              <div className="space-y-3">
                {myRequests.map((req) => {
                  const statusCfg = STATUS_STYLES[req.status] || STATUS_STYLES.Pending;
                  const StatusIcon = statusCfg.icon;
                  return (
                    <article
                      key={req.id}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 transition-colors hover:border-teal-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-teal-700">
                              {req.request_code}
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {req.leave_type_name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-slate-600">
                            {formatDateRange(req.start_date, req.end_date)} ·{' '}
                            <strong>{req.total_days} working day(s)</strong>
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusCfg.classes}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {req.status}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        {req.reason}
                      </p>

                      {req.review_comment && (
                        <div className="mt-2.5 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-[11px] text-slate-600">
                          <strong className="text-slate-800">
                            {req.reviewer_name ? `${req.reviewer_name}: ` : 'Note: '}
                          </strong>
                          {req.review_comment}
                        </div>
                      )}

                      {(store.emailNotifications || []).some((n) => n.leave_request_id === req.id) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-teal-700">
                          <Mail className="h-3 w-3" />
                          <span>
                            Email notification logged (Simulated · SMTP not configured):{' '}
                            {(store.emailNotifications || [])
                              .filter((n) => n.leave_request_id === req.id)
                              .map((n) => n.event_type)
                              .join(', ')}
                          </span>
                        </div>
                      )}

                      {req.status === 'Pending' && (
                        <div className="mt-3 flex justify-end border-t border-slate-200/70 pt-3">
                          <button
                            type="button"
                            onClick={() => setCancelTarget(req)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                          >
                            <Ban className="h-3 w-3" />
                            Cancel Request
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Leave Request?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.request_code} (${cancelTarget.leave_type_name}, ${formatDateRange(cancelTarget.start_date, cancelTarget.end_date)})?`
            : ''
        }
        confirmLabel="Yes, Cancel Request"
        confirmVariant="rose"
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
