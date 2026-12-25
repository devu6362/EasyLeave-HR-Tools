import { useState } from 'react';
import {
  Play,
  CheckCircle2,
  Pencil,
  Trash2,
  ArrowLeft,
  RotateCcw,
  Calendar,
  Plus,
  GripVertical,
} from 'lucide-react';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

const COLUMNS = [
  {
    key: 'To Do',
    label: 'To Do',
    dot: 'bg-slate-400',
    wrapper: 'bg-slate-50/90 border-slate-200',
    dropActive: 'ring-2 ring-teal-500 border-teal-400 bg-teal-50/40',
    badge: 'bg-slate-200/80 text-slate-700',
  },
  {
    key: 'In Progress',
    label: 'In Progress',
    dot: 'bg-amber-500',
    wrapper: 'bg-amber-50/40 border-amber-200/70',
    dropActive: 'ring-2 ring-teal-500 border-teal-400 bg-teal-50/40',
    badge: 'bg-amber-100 text-amber-800',
  },
  {
    key: 'Done',
    label: 'Done',
    dot: 'bg-emerald-500',
    wrapper: 'bg-emerald-50/40 border-emerald-200/70',
    dropActive: 'ring-2 ring-teal-500 border-teal-400 bg-teal-50/40',
    badge: 'bg-emerald-100 text-emerald-800',
  },
];

/**
 * Interactive 3-column Kanban task board supporting:
 * - Button actions: Edit, Start, Mark as Completed, Move Back, Reopen, Delete
 * - Drag-and-drop between columns
 * - Quick "+ Add" trigger per column
 */
export default function KanbanBoard({
  tasks,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onAddTaskInColumn,
}) {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (e, taskId) => {
    setDraggingId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e, colKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colKey) setDragOverCol(colKey);
  };

  const handleDrop = (e, colKey) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    setDragOverCol(null);
    if (taskId) {
      onMoveTask(taskId, colKey);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        const isOver = dragOverCol === col.key;

        return (
          <div
            key={col.key}
            data-column={col.key}
            onDragOver={(e) => handleDragOver(e, col.key)}
            onDragLeave={() => setDragOverCol((curr) => (curr === col.key ? null : curr))}
            onDrop={(e) => handleDrop(e, col.key)}
            className={`flex min-h-[260px] flex-col rounded-2xl border p-4 transition-all ${
              isOver ? col.dropActive : col.wrapper
            }`}
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                <h4 className="font-display text-xs font-bold uppercase tracking-wide text-slate-800">
                  {col.label}
                </h4>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${col.badge}`}>
                  {colTasks.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onAddTaskInColumn(col.key)}
                title={`Add task to ${col.label}`}
                aria-label={`Add task to ${col.label}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-300 hover:text-teal-700"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-3">
              {colTasks.length === 0 ? (
                <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/60 px-4 text-center">
                  <p className="text-[11px] font-medium text-slate-400">
                    No tasks in {col.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Drag a card here or click + to add one.
                  </p>
                </div>
              ) : (
                colTasks.map((task) => (
                  <article
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onDragEnd={handleDragEnd}
                    className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:border-teal-300 hover:shadow-md ${
                      draggingId === task.id ? 'opacity-50 ring-2 ring-teal-400' : ''
                    }`}
                  >
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-1.5">
                        <GripVertical
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-grab text-slate-300 active:cursor-grabbing"
                          aria-hidden="true"
                        />
                        <h5 className="text-xs font-bold leading-snug text-slate-900">
                          {task.title}
                        </h5>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Low
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p className="mt-1.5 pl-5 text-[11px] leading-relaxed text-slate-600">
                      {task.description}
                    </p>

                    {/* Meta Row */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-5 text-[10.5px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {task.dueDate ? `Due ${task.dueDate}` : 'No due date'}
                      </span>
                      {task.status === 'Done' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {task.completedAt ? `Done ${task.completedAt}` : 'Completed'}
                        </span>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {task.status === 'To Do' && (
                          <button
                            type="button"
                            onClick={() => onMoveTask(task.id, 'In Progress')}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[10.5px] font-semibold text-white transition-colors hover:bg-teal-700"
                          >
                            <Play className="h-3 w-3" />
                            Start
                          </button>
                        )}

                        {task.status === 'In Progress' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onMoveTask(task.id, 'Done')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10.5px] font-semibold text-white transition-colors hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Mark as Completed
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveTask(task.id, 'To Do')}
                              title="Move back to To Do"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              <ArrowLeft className="h-3 w-3" />
                              To Do
                            </button>
                          </>
                        )}

                        {task.status === 'Done' && (
                          <button
                            type="button"
                            onClick={() => onMoveTask(task.id, 'In Progress')}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Reopen
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          aria-label={`Edit ${task.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-600 transition-colors hover:border-teal-300 hover:text-teal-700"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task)}
                          aria-label={`Delete ${task.title}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
