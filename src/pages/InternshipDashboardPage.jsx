import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Target,
  PackageCheck,
  ExternalLink,
  Plus,
  Search,
  RotateCcw,
  HardDrive,
  X,
  ListTodo,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';
import ConfirmModal from '../components/ConfirmModal';
import KanbanBoard from '../components/internship/KanbanBoard';
import TaskModal from '../components/internship/TaskModal';
import MilestoneSubmissionSection from '../components/internship/MilestoneSubmissionSection';
import { useToast } from '../components/ToastProvider';
import { PROJECT_INFO } from '../data/internshipPlan';
import {
  calculateOverallProgress,
  calculateWeekProgress,
  loadInternshipData,
  resetInternshipData,
  saveInternshipData,
} from '../services/internshipStore';

/**
 * InternshipDashboardPage.jsx
 * ---------------------------
 * Fully functional Internship Progress & Milestone Management Dashboard for
 * EasyLeave HR Tools (Indigo HR Solutions).
 *
 * Uses isolated localStorage persistence (`src/services/internshipStore.js`)
 * clearly labeled as Local Demo Storage until connected to a live backend API.
 */
export default function InternshipDashboardPage() {
  const { showToast } = useToast();

  const [board, setBoard] = useState(() => loadInternshipData());
  const [selectedWeekNum, setSelectedWeekNum] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Modals
  const [taskModal, setTaskModal] = useState({ open: false, mode: 'create', task: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Persist changes to localStorage
  useEffect(() => {
    saveInternshipData(board);
  }, [board]);

  const selectedWeek = useMemo(
    () => board.weeks.find((w) => w.week === selectedWeekNum) || board.weeks[0],
    [board.weeks, selectedWeekNum]
  );

  const overallStats = useMemo(() => calculateOverallProgress(board.weeks), [board.weeks]);
  const weekStats = useMemo(
    () => calculateWeekProgress(selectedWeek?.tasks || []),
    [selectedWeek]
  );

  const filteredTasks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (selectedWeek?.tasks || []).filter((task) => {
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      const matchesQuery =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q);
      return matchesPriority && matchesQuery;
    });
  }, [selectedWeek, searchTerm, priorityFilter]);

  const getWeekStatusLabel = (percent) => {
    if (percent === 100) return { text: 'Completed', variant: 'emerald' };
    if (percent > 0) return { text: 'In Progress', variant: 'teal' };
    return { text: 'Planned', variant: 'slate' };
  };

  // --- Task Mutations ---
  const handleMoveTask = (taskId, targetStatus) => {
    let movedTitle = '';
    setBoard((prev) => ({
      ...prev,
      weeks: prev.weeks.map((w) => {
        if (w.week !== selectedWeek.week) return w;
        return {
          ...w,
          tasks: w.tasks.map((t) => {
            if (t.id !== taskId) return t;
            movedTitle = t.title;
            if (t.status === targetStatus) return t;
            return {
              ...t,
              status: targetStatus,
              completedAt:
                targetStatus === 'Done' ? new Date().toISOString().slice(0, 10) : null,
            };
          }),
        };
      }),
    }));

    if (movedTitle) {
      showToast(`"${movedTitle}" moved to ${targetStatus}.`, 'success');
    }
  };

  const handleSaveTask = (taskPayload) => {
    if (taskModal.mode === 'edit' && taskModal.task) {
      const targetId = taskModal.task.id;
      setBoard((prev) => ({
        ...prev,
        weeks: prev.weeks.map((w) => {
          if (w.week !== selectedWeek.week) return w;
          return {
            ...w,
            tasks: w.tasks.map((t) =>
              t.id === targetId
                ? {
                    ...t,
                    ...taskPayload,
                    completedAt:
                      taskPayload.status === 'Done'
                        ? t.completedAt || new Date().toISOString().slice(0, 10)
                        : null,
                  }
                : t
            ),
          };
        }),
      }));
      showToast(`Updated task "${taskPayload.title}".`, 'success');
    } else {
      const newTask = {
        id: `w${selectedWeek.week}-${Date.now()}`,
        ...taskPayload,
        completedAt:
          taskPayload.status === 'Done' ? new Date().toISOString().slice(0, 10) : null,
      };
      setBoard((prev) => ({
        ...prev,
        weeks: prev.weeks.map((w) =>
          w.week === selectedWeek.week ? { ...w, tasks: [...w.tasks, newTask] } : w
        ),
      }));
      showToast(`Added "${newTask.title}" to ${newTask.status}.`, 'success');
    }
    setTaskModal({ open: false, mode: 'create', task: null });
  };

  const confirmDeleteTask = () => {
    if (!deleteTarget) return;
    setBoard((prev) => ({
      ...prev,
      weeks: prev.weeks.map((w) =>
        w.week === selectedWeek.week
          ? { ...w, tasks: w.tasks.filter((t) => t.id !== deleteTarget.id) }
          : w
      ),
    }));
    showToast(`Deleted task "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  const handleSubmitMilestone = (payload) => {
    const newSubmission = {
      id: `sub-${Date.now()}`,
      ...payload,
      submittedAt: new Date().toISOString(),
      status: 'Submitted (Local Demo)',
    };
    setBoard((prev) => ({
      ...prev,
      submissions: [newSubmission, ...prev.submissions],
    }));
    showToast(
      payload.file
        ? `Week ${payload.week} milestone submitted with ${payload.file.name} (saved locally).`
        : `Week ${payload.week} milestone submitted successfully (saved locally).`,
      'success'
    );
  };

  const handleConfirmReset = () => {
    const fresh = resetInternshipData();
    setBoard(fresh);
    setSearchTerm('');
    setPriorityFilter('All');
    setResetConfirmOpen(false);
    showToast('Internship board reset to default tasks.', 'info');
  };

  const weekStatus = getWeekStatusLabel(weekStats.percent);
  const completedWeeksCount = board.weeks.filter(
    (w) => calculateWeekProgress(w.tasks).percent === 100
  ).length;

  return (
    <div className="space-y-6">
      {/* A. Project Header & Overall Progress */}
      <section className="card-surface overflow-hidden">
        <div className="bg-teal-700 p-5 text-white sm:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                {PROJECT_INFO.organization} · {PROJECT_INFO.currentPhase}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                {PROJECT_INFO.name}
              </h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-teal-100">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white">
                  <HardDrive className="h-3 w-3" />
                  {PROJECT_INFO.storageNotice}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-teal-100">
                  Overall Progress
                </p>
                <p className="font-display text-2xl font-bold">{overallStats.percent}%</p>
              </div>
              <a
                href={PROJECT_INFO.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-teal-800 shadow-sm transition-colors hover:bg-teal-50"
              >
                GitHub Repo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-teal-100">
            <div className="flex flex-wrap items-center gap-4">
              <span>
                <strong className="text-white">{overallStats.done}</strong> / {overallStats.total} tasks completed
              </span>
              <span>
                <strong className="text-white">{overallStats.inProgress}</strong> in progress
              </span>
              <span>
                <strong className="text-white">{overallStats.todo}</strong> to do
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {completedWeeksCount} / {board.weeks.length} Weeks Done
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 font-semibold text-white">
                <Clock className="h-3.5 w-3.5" />
                {board.submissions.length} Submissions
              </span>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar + 4 Week Cards */}
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Overall 4-Week Task Completion</span>
            <span className="text-teal-700">
              {overallStats.done} of {overallStats.total} tasks ({overallStats.percent}%)
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{ width: `${overallStats.percent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {board.weeks.map((w) => {
              const st = calculateWeekProgress(w.tasks);
              const badge = getWeekStatusLabel(st.percent);
              const isSelected = w.week === selectedWeekNum;
              const subCount = board.submissions.filter((s) => s.week === w.week).length;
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
                    <PlaceholderBadge variant={badge.variant}>{badge.text}</PlaceholderBadge>
                  </div>
                  <p className="mt-2 truncate text-xs font-bold text-slate-800">
                    {w.shortTitle}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          st.percent === 100 ? 'bg-emerald-500' : 'bg-teal-600'
                        }`}
                        style={{ width: `${st.percent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">
                      {st.percent}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[10.5px] text-slate-500">
                    {st.done}/{st.total} done
                    {subCount > 0 ? ` · ${subCount} submitted` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. Weekly Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Select internship week"
        >
          {board.weeks.map((w) => {
            const st = calculateWeekProgress(w.tasks);
            const active = w.week === selectedWeekNum;
            return (
              <button
                key={w.week}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedWeekNum(w.week)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                Week {w.week} · {st.done}/{st.total}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Board
        </button>
      </div>

      {/* C. Selected Week Overview */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-bold text-teal-700">
              {selectedWeek.dateRange}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
              {selectedWeek.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {selectedWeek.description}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <PlaceholderBadge variant={weekStatus.variant}>{weekStatus.text}</PlaceholderBadge>
            <span className="text-xs font-bold text-teal-700">
              {weekStats.percent}% Complete
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Target className="h-4 w-4 text-teal-600" />
              Week {selectedWeek.week} Objectives
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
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
              Expected Deliverables
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
              {selectedWeek.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* D. Kanban Board Toolbar & Three-Column Board */}
      <section aria-label="Task management board" className="space-y-4">
        <div className="card-surface flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ListTodo className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Week {selectedWeek.week} Task Board
              </h3>
              <p className="text-[11px] text-slate-500">
                Drag cards between columns or use action buttons. Progress updates automatically.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter tasks..."
                aria-label="Search internship tasks"
                className="w-40 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 sm:w-48"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear task search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Priority filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter tasks by priority"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <button
              type="button"
              onClick={() => setTaskModal({ open: true, mode: 'create', task: null })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Task
            </button>
          </div>
        </div>

        <KanbanBoard
          tasks={filteredTasks}
          onMoveTask={handleMoveTask}
          onEditTask={(task) => setTaskModal({ open: true, mode: 'edit', task })}
          onDeleteTask={(task) => setDeleteTarget(task)}
          onAddTaskInColumn={(status) =>
            setTaskModal({ open: true, mode: 'create', task: { status } })
          }
        />
      </section>

      {/* E. Milestone Submission Section */}
      <MilestoneSubmissionSection
        selectedWeek={selectedWeek}
        submissions={board.submissions}
        onSubmitMilestone={handleSubmitMilestone}
      />

      {/* Modals */}
      <TaskModal
        isOpen={taskModal.open}
        mode={taskModal.mode}
        initialTask={taskModal.task}
        onSave={handleSaveTask}
        onClose={() => setTaskModal({ open: false, mode: 'create', task: null })}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Task?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" from Week ${selectedWeek.week}?`
            : ''
        }
        confirmLabel="Delete Task"
        confirmVariant="rose"
        onConfirm={confirmDeleteTask}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={resetConfirmOpen}
        title="Reset Internship Board?"
        description="This will restore default Week 1–4 tasks and clear locally saved milestone submissions in this browser."
        confirmLabel="Reset Board"
        confirmVariant="rose"
        onConfirm={handleConfirmReset}
        onClose={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
