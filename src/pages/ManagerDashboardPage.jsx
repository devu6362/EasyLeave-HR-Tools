import { useMemo, useState } from 'react';
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  CalendarClock,
  ShieldAlert,
  MessageSquare,
  Users,
  Eye,
  Mail,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import PlaceholderBadge from '../components/PlaceholderBadge';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { DEMO_YEAR } from '../data/demoSeed';
import { formatDateRange } from '../utils/dateUtils';

const STATUS_BADGES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function ManagerDashboardPage() {
  const {
    currentUser,
    switchRole,
    store,
    enrichedRequests,
    getBalancesForUser,
    reviewLeaveRequest,
    searchQuery,
  } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState('Pending');
  const [reviewModal, setReviewModal] = useState(null); // { request, decision }
  const [detailRequest, setDetailRequest] = useState(null);
  const [comment, setComment] = useState('');

  const emailLogs = store.emailNotifications || [];

  const canReview = currentUser.role === 'manager' || currentUser.role === 'hr_admin';

  // Managers see direct reports; HR Admin sees all employees
  const teamRequests = useMemo(() => {
    const base =
      currentUser.role === 'hr_admin'
        ? enrichedRequests
        : currentUser.role === 'manager'
          ? enrichedRequests.filter((r) => r.manager_id === currentUser.id)
          : enrichedRequests;

    return base.filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.employee_name.toLowerCase().includes(q) ||
        r.request_code.toLowerCase().includes(q) ||
        r.leave_type_name.toLowerCase().includes(q)
      );
    });
  }, [enrichedRequests, currentUser, searchQuery]);

  const pendingRequests = teamRequests.filter((r) => r.status === 'Pending');
  const approvedRequests = teamRequests.filter((r) => r.status === 'Approved');
  const rejectedRequests = teamRequests.filter((r) => r.status === 'Rejected');

  const visibleRequests =
    tab === 'Pending'
      ? pendingRequests
      : tab === 'Reviewed'
        ? teamRequests.filter((r) => r.status === 'Approved' || r.status === 'Rejected')
        : teamRequests;

  const teamMembers =
    currentUser.role === 'hr_admin'
      ? store.users
      : store.users.filter((u) => u.manager_id === currentUser.id);

  const openReview = (request, decision) => {
    setComment('');
    setReviewModal({ request, decision });
  };

  const confirmReview = () => {
    if (!reviewModal) return;
    const result = reviewLeaveRequest(
      reviewModal.request.id,
      reviewModal.decision,
      comment
    );
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }
    showToast(
      `Request ${reviewModal.request.request_code} ${reviewModal.decision.toLowerCase()}.`,
      reviewModal.decision === 'Approved' ? 'success' : 'info'
    );
    setReviewModal(null);
    setComment('');
  };

  return (
    <div className="space-y-6">
      {/* Authorization Guard Banner when viewing as Employee */}
      {!canReview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-bold">
                Read-Only Preview (Current Role: Employee)
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                Approve and reject actions enforce role authorization. Switch to{' '}
                <strong>Manager</strong> or <strong>HR Admin</strong> to review requests.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchRole('manager')}
            className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Switch to Manager Role
          </button>
        </div>
      )}

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Pending Approvals"
          value={String(pendingRequests.length).padStart(2, '0')}
          caption="Waiting for team review"
          badgeText={pendingRequests.length > 0 ? 'Action Needed' : 'Clear'}
          tone="amber"
        />
        <StatCard
          icon={CheckCircle2}
          label="Approved Requests"
          value={String(approvedRequests.length)}
          caption="Deducted from balances"
          badgeText="Processed"
          tone="emerald"
        />
        <StatCard
          icon={XCircle}
          label="Rejected Requests"
          value={String(rejectedRequests.length)}
          caption="Balances kept unchanged"
          badgeText="Reviewed"
          tone="slate"
        />
        <StatCard
          icon={Users}
          label="Team Members"
          value={String(teamMembers.length)}
          caption={
            currentUser.role === 'hr_admin'
              ? 'Organization-wide visibility'
              : 'Direct reports assigned'
          }
          badgeText={currentUser.role === 'hr_admin' ? 'All Depts' : 'Direct'}
          tone="teal"
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Review Queue */}
        <section className="card-surface overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <UserCheck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Leave Approval Queue
                </h2>
                <p className="text-xs text-slate-500">
                  Review request details and verify available balance before deciding.
                </p>
              </div>
            </div>

            <div className="flex gap-1.5">
              {['Pending', 'Reviewed', 'All'].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setTab(label)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    tab === label
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 p-5 sm:p-6">
            {visibleRequests.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No requests in this queue"
                description="All pending leave requests have been handled."
              />
            ) : (
              visibleRequests.map((req) => {
                const bal = getBalancesForUser(req.user_id, DEMO_YEAR).find(
                  (b) => b.leave_type_id === req.leave_type_id
                );
                return (
                  <article
                    key={req.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-teal-200"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">
                            {req.employee_name}
                          </h3>
                          <span className="font-mono text-[11px] font-semibold text-teal-700">
                            {req.request_code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {req.job_title} · {req.department_name}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGES[req.status] || STATUS_BADGES.Pending
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-slate-200/70 bg-white px-3 py-2.5 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Category
                        </span>
                        <p className="font-semibold text-slate-800">{req.leave_type_name}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Requested Dates
                        </span>
                        <p className="font-semibold text-slate-800">
                          {formatDateRange(req.start_date, req.end_date)} ({req.total_days}d)
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Available Balance
                        </span>
                        <p
                          className={`font-semibold ${
                            bal && bal.available_days < req.total_days
                              ? 'text-rose-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {bal ? `${bal.available_days} day(s)` : '—'}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{req.reason}</span>
                    </p>

                    {req.review_comment && (
                      <p className="mt-2 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] text-slate-600">
                        <strong>Decision note:</strong> {req.review_comment}
                      </p>
                    )}

                    {req.status === 'Pending' && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                        <button
                          type="button"
                          onClick={() => setDetailRequest(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-teal-300 hover:text-teal-700"
                        >
                          <Eye className="h-3 w-3" />
                          Details
                        </button>

                        {req.user_id === currentUser.id ? (
                          <PlaceholderBadge variant="amber">
                            Cannot approve own request
                          </PlaceholderBadge>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openReview(req, 'Rejected')}
                              disabled={!canReview}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => openReview(req, 'Approved')}
                              disabled={!canReview}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {req.status !== 'Pending' && (
                      <div className="mt-3 flex justify-end border-t border-slate-200/70 pt-2.5">
                        <button
                          type="button"
                          onClick={() => setDetailRequest(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-teal-300 hover:text-teal-700"
                        >
                          <Eye className="h-3 w-3" />
                          View Details
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Team Leave Snapshot */}
        <section className="card-surface p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Eye className="h-4 w-4" />
              </span>
              <h3 className="font-display text-base font-bold text-slate-900">
                Team Leave Balances
              </h3>
            </div>
            <PlaceholderBadge variant="teal">FY {DEMO_YEAR}</PlaceholderBadge>
          </div>

          <div className="mt-4 space-y-3">
            {teamMembers.length === 0 ? (
              <p className="text-xs text-slate-500">No team members assigned.</p>
            ) : (
              teamMembers.map((member) => {
                const memBal = getBalancesForUser(member.id, DEMO_YEAR);
                const totalLeft = memBal.reduce((s, b) => s + b.available_days, 0);
                const totalAlloc = memBal.reduce(
                  (s, b) => s + b.allocated_days + b.carried_forward_days,
                  0
                );
                return (
                  <div
                    key={member.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {member.full_name}
                        </p>
                        <p className="text-[11px] text-slate-500">{member.job_title}</p>
                      </div>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                        {totalLeft}/{totalAlloc}d
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {memBal.map((b) => (
                        <span
                          key={b.id}
                          className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/80"
                        >
                          {b.leave_type_code}: {b.available_days}d
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
        {/* Email Notification Log Panel (Week 3) */}
        <section className="card-surface p-5 sm:p-6 xl:col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Email Notification Log ({emailLogs.length})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tracks submission, approval &amp; rejection emails (duplicate events prevented).
                </p>
              </div>
            </div>
            <PlaceholderBadge variant="amber">
              Simulated Local Demo · SMTP Not Configured
            </PlaceholderBadge>
          </div>

          {emailLogs.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-xs text-slate-500">
              No email notifications logged yet. Submit, approve, or reject a leave request to record notification events.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-2.5">Request</th>
                    <th className="px-3 py-2.5">Event</th>
                    <th className="px-3 py-2.5">Recipient</th>
                    <th className="px-3 py-2.5">Subject</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emailLogs.slice(0, 10).map((log) => (
                    <tr key={log.id} className="hover:bg-teal-50/30">
                      <td className="px-4 py-2.5 font-mono font-bold text-teal-700">
                        {log.request_code}
                      </td>
                      <td className="px-3 py-2.5 capitalize font-semibold text-slate-700">
                        {log.event_type}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {log.recipient_name} ({log.recipient_email})
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{log.subject}</td>
                      <td className="px-4 py-2.5 text-right">
                        <PlaceholderBadge variant="amber">
                          Simulated
                        </PlaceholderBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Leave Request Details Modal */}
      <ConfirmModal
        isOpen={Boolean(detailRequest)}
        title={detailRequest ? `Leave Request ${detailRequest.request_code}` : ''}
        description={
          detailRequest
            ? `${detailRequest.employee_name} · ${detailRequest.job_title} (${detailRequest.department_name})`
            : ''
        }
        confirmLabel="Close"
        cancelLabel="Dismiss"
        confirmVariant="teal"
        onConfirm={() => setDetailRequest(null)}
        onClose={() => setDetailRequest(null)}
      >
        {detailRequest && (
          <div className="space-y-2.5 text-xs text-slate-700">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
              <div><span className="text-slate-400">Leave Type:</span> <strong className="block text-slate-900">{detailRequest.leave_type_name}</strong></div>
              <div><span className="text-slate-400">Status:</span> <strong className="block text-slate-900">{detailRequest.status}</strong></div>
              <div><span className="text-slate-400">Dates:</span> <strong className="block text-slate-900">{formatDateRange(detailRequest.start_date, detailRequest.end_date)}</strong></div>
              <div><span className="text-slate-400">Duration:</span> <strong className="block text-slate-900">{detailRequest.total_days} working day(s)</strong></div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="font-semibold text-slate-800">Reason</p>
              <p className="mt-1 text-slate-600">{detailRequest.reason}</p>
            </div>
            {detailRequest.review_comment && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="font-semibold text-slate-800">
                  Reviewer Decision ({detailRequest.reviewer_name || 'Manager'})
                </p>
                <p className="mt-1 text-slate-600">{detailRequest.review_comment}</p>
              </div>
            )}
            <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-3">
              <p className="font-semibold text-teal-900">Notification Events</p>
              {emailLogs.filter((l) => l.leave_request_id === detailRequest.id).length === 0 ? (
                <p className="mt-1 text-[11px] text-teal-800">No notification logged for this seed request.</p>
              ) : (
                <ul className="mt-1 space-y-1 text-[11px] text-teal-800">
                  {emailLogs
                    .filter((l) => l.leave_request_id === detailRequest.id)
                    .map((l) => (
                      <li key={l.id}>
                        <strong className="capitalize">{l.event_type}</strong> → {l.recipient_email} ({l.status})
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </ConfirmModal>

      {/* Review Confirmation Modal with Comment */}
      <ConfirmModal
        isOpen={Boolean(reviewModal)}
        title={
          reviewModal
            ? `${reviewModal.decision === 'Approved' ? 'Approve' : 'Reject'} ${reviewModal.request.request_code}`
            : ''
        }
        description={
          reviewModal
            ? `${reviewModal.request.employee_name} · ${reviewModal.request.leave_type_name} (${formatDateRange(reviewModal.request.start_date, reviewModal.request.end_date)}, ${reviewModal.request.total_days} working days)`
            : ''
        }
        confirmLabel={
          reviewModal?.decision === 'Approved' ? 'Confirm Approval' : 'Confirm Rejection'
        }
        confirmVariant={reviewModal?.decision === 'Approved' ? 'emerald' : 'rose'}
        onConfirm={confirmReview}
        onClose={() => setReviewModal(null)}
      >
        <div>
          <label
            htmlFor="manager-review-comment"
            className="block text-xs font-semibold text-slate-700"
          >
            Review Comment{' '}
            {reviewModal?.decision === 'Rejected' ? '(required)' : '(optional)'}
          </label>
          <textarea
            id="manager-review-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              reviewModal?.decision === 'Approved'
                ? 'e.g., Approved. Handover looks complete.'
                : 'Explain why this request cannot be approved...'
            }
            className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
