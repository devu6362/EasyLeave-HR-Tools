import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Target,
  PackageCheck,
  ListChecks,
  ExternalLink,
  Upload,
  Calendar,
  Flag,
  Send,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';
import { INTERNSHIP_WEEKS, PROJECT_INFO } from '../data/internshipPlan';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

const MILESTONE_STATUS_STYLES = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pending Review': 'bg-teal-50 text-teal-700 border-teal-200',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
};

/**
 * InternshipDashboardPage.jsx
 * ---------------------------
 * Recreates the clean professional internship dashboard layout adapted to
 * EasyLeave HR Tools (Indigo HR Solutions):
 *   A. Top Project Header
 *   B. Milestone Progress (Weeks 1–4)
 *   C. Weekly Navigation
 *   D. Weekly Overview (description, objectives, deliverables, acceptance criteria)
 *   E. Three-Column Task Board (To Do, In Progress, Done)
 *   F. Milestone Submission Interface
 */
export default function InternshipDashboardPage() {
  const { store, saveMilestoneSubmission } = useApp();
  const { showToast } = useToast();

  const [selectedWeekNum, setSelectedWeekNum] = useState(2);
  const selectedWeek = useMemo(
    () => INTERNSHIP_WEEKS.find((w) => w.week === selectedWeekNum) || INTERNSHIP_WEEKS[0],
    [selectedWeekNum]
  );

  const existingSubmission = store.submissions?.[selectedWeek.week] || null;
  const [workSummary, setWorkSummary] = useState('');
  const [repoUrl, setRepoUrl] = useState(PROJECT_INFO.repoUrl);
  const [attachmentName, setAttachmentName] = useState('');

  // Overall progress metrics computed directly from INTERNSHIP_WEEKS
  const overallCompletion = Math.round(
    INTERNSHIP_WEEKS.reduce((s, w) => s + w.completion, 0) / INTERNSHIP_WEEKS.length
  );
  const approvedCount = INTERNSHIP_WEEKS.filter((w) => w.status === 'Approved').length;
  const pendingCount = INTERNSHIP_WEEKS.length - approvedCount;

  const groupedTasks = useMemo(
    () => ({
      'To Do': selectedWeek.tasks.filter((t) => t.status === 'To Do'),
      'In Progress': selectedWeek.tasks.filter((t) => t.status === 'In Progress'),
      Done: selectedWeek.tasks.filter((t) => t.status === 'Done'),
    }),
    [selectedWeek]
  );

  const handleSubmitMilestone = (e) => {
    e.preventDefault();
    if (workSummary.trim().length < 15) {
      showToast('Please provide a work summary of at least 15 characters.', 'error');
      return;
    }
    if (!/^https?:\/\/.+/i.test(repoUrl.trim())) {
      showToast('Please enter a valid repository URL starting with https://.', 'error');
      return;
    }
    saveMilestoneSubmission(selectedWeek.week, {
      workSummary: workSummary.trim(),
      repoUrl: repoUrl.trim(),
      attachmentName: attachmentName || 'None attached',
    });
    setWorkSummary('');
    setAttachmentName('');
    showToast(
      `Week ${selectedWeek.week} milestone submission saved locally for review.`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      {/* A. Top Project Header */}
      <section className="card-surface overflow-hidden">
        <div className="bg-teal-700 p-5 text-white sm:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                {PROJECT_INFO.organization} · Internship Project Tracker
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                {PROJECT_INFO.name}
              </h2>
              <p className="mt-1 text-xs text-teal-100 sm:text-sm">
                {PROJECT_INFO.currentPhase} · {PROJECT_INFO.currentStatus}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-teal-100">
                  Overall Progress
                </p>
                <p className="font-display text-2xl font-bold">{overallCompletion}%</p>
              </div>
              <a
                href={PROJECT_INFO.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-teal-800 shadow-sm hover:bg-teal-50"
              >
                GitHub Repo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-teal-100">
            <span>{PROJECT_INFO.approvalInfo}</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {approvedCount} Approved
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 font-semibold text-white">
                <Clock className="h-3.5 w-3.5" />
                {pendingCount} Pending
              </span>
            </div>
          </div>
        </div>

        {/* B. Milestone Progress Bar & Cards */}
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Overall 4-Week Completion</span>
            <span className="text-teal-700">{overallCompletion}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-500"
              style={{ width: `${overallCompletion}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {INTERNSHIP_WEEKS.map((w) => {
              const isSelected = w.week === selectedWeekNum;
              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setSelectedWeekNum(w.week)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                      : 'border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-800">
                      Week {w.week}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        MILESTONE_STATUS_STYLES[w.status] || MILESTONE_STATUS_STYLES.Pending
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-xs font-bold text-slate-800">
                    {w.title}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full ${
                          w.completion === 100 ? 'bg-emerald-500' : 'bg-teal-600'
                        }`}
                        style={{ width: `${w.completion}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600">
                      {w.completion}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. Weekly Navigation */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select internship week">
        {INTERNSHIP_WEEKS.map((w) => (
          <button
            key={w.week}
            role="tab"
            type="button"
            aria-selected={w.week === selectedWeekNum}
            onClick={() => setSelectedWeekNum(w.week)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              w.week === selectedWeekNum
                ? 'bg-teal-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-teal-50 hover:text-teal-800'
            }`}
          >
            Week {w.week} · {w.completion}%
          </button>
        ))}
      </div>

      {/* D. Weekly Overview */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="font-mono text-xs font-bold text-teal-700">
              WEEK {selectedWeek.week} · {selectedWeek.dateRange}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
              {selectedWeek.title}
            </h3>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600">
              {selectedWeek.description}
            </p>
          </div>
          <PlaceholderBadge
            variant={selectedWeek.status === 'Approved' ? 'emerald' : 'teal'}
          >
            {selectedWeek.status}
          </PlaceholderBadge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Target className="h-4 w-4 text-teal-600" />
              Learning Objectives
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              {selectedWeek.objectives.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <PackageCheck className="h-4 w-4 text-teal-600" />
              Deliverables
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              {selectedWeek.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <ListChecks className="h-4 w-4 text-teal-600" />
              Acceptance Criteria
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              {selectedWeek.acceptanceCriteria.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* E. Three-Column Task Board */}
      <section aria-label="Weekly task board">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-slate-900">
            Week {selectedWeek.week} Task Board
          </h3>
          <PlaceholderBadge variant="slate">
            {selectedWeek.tasks.length} Total Tasks
          </PlaceholderBadge>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[
            { key: 'To Do', dot: 'bg-slate-400', bg: 'bg-slate-50/90' },
            { key: 'In Progress', dot: 'bg-amber-500', bg: 'bg-amber-50/40' },
            { key: 'Done', dot: 'bg-emerald-500', bg: 'bg-emerald-50/40' },
          ].map((col) => {
            const tasks = groupedTasks[col.key];
            return (
              <div
                key={col.key}
                className={`rounded-2xl border border-slate-200 p-4 ${col.bg}`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                    {col.key}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                    {tasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {tasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white/70 p-4 text-center text-[11px] text-slate-400">
                      No tasks in {col.key}.
                    </div>
                  ) : (
                    tasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold leading-snug text-slate-900">
                            {task.title}
                          </h4>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Low
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                          {task.description}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[10.5px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Due {task.dueDate}
                          </span>
                          <span className="font-semibold text-teal-700">
                            {task.completedAt || task.status}
                          </span>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* F. Milestone Submission */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Week {selectedWeek.week} Milestone Submission
            </h3>
            <p className="text-xs text-slate-500">
              Draft and record your milestone submission locally (stored in browser Demo
              Mode; does not push externally).
            </p>
          </div>
          <PlaceholderBadge variant={existingSubmission ? 'emerald' : 'amber'}>
            {existingSubmission ? existingSubmission.status : 'Not Submitted Yet'}
          </PlaceholderBadge>
        </div>

        {existingSubmission && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <p className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Latest Local Submission Recorded
            </p>
            <p className="mt-1.5 leading-relaxed">{existingSubmission.workSummary}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-emerald-800">
              <span>Repo: {existingSubmission.repoUrl}</span>
              <span>Attachment: {existingSubmission.attachmentName}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitMilestone} className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label
              htmlFor="milestone-summary"
              className="block text-xs font-semibold text-slate-700"
            >
              Work Summary
            </label>
            <textarea
              id="milestone-summary"
              rows={3}
              required
              value={workSummary}
              onChange={(e) => setWorkSummary(e.target.value)}
              placeholder={`Summarize completed Week ${selectedWeek.week} deliverables, verification steps, and remaining items...`}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="milestone-repo"
              className="block text-xs font-semibold text-slate-700"
            >
              Repository URL
            </label>
            <input
              id="milestone-repo"
              type="url"
              required
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="milestone-file"
              className="block text-xs font-semibold text-slate-700"
            >
              File Attachment (Optional PDF, ZIP, or screenshot)
            </label>
            <label
              htmlFor="milestone-file"
              className="mt-1.5 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-teal-400 hover:bg-teal-50/40"
            >
              <span className="flex items-center gap-2 truncate">
                <Upload className="h-4 w-4 shrink-0 text-teal-600" />
                {attachmentName || 'Choose a file to attach...'}
              </span>
              <input
                id="milestone-file"
                type="file"
                className="sr-only"
                onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
              />
            </label>
          </div>

          <div className="flex justify-end lg:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
            >
              <Send className="h-3.5 w-3.5" />
              Save Milestone Submission
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
