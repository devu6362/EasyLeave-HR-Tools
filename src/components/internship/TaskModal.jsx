import { useEffect, useState } from 'react';
import { X, AlertCircle, Save, Plus } from 'lucide-react';

const EMPTY_TASK = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'To Do',
  dueDate: '',
};

/**
 * Accessible modal for creating or editing an internship Kanban task.
 */
export default function TaskModal({ isOpen, mode = 'create', initialTask, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_TASK);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        priority: initialTask.priority || 'Medium',
        status: initialTask.status || 'To Do',
        dueDate: initialTask.dueDate || '',
      });
    } else {
      setForm({ ...EMPTY_TASK, status: initialTask?.status || 'To Do' });
    }
  }, [isOpen, mode, initialTask]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = form.title.trim();
    const cleanDesc = form.description.trim();
    if (cleanTitle.length < 3) {
      setError('Task title must be at least 3 characters.');
      return;
    }
    if (cleanDesc.length < 5) {
      setError('Please provide a short task description (min 5 characters).');
      return;
    }
    onSave({
      title: cleanTitle,
      description: cleanDesc,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || '',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h3 id="task-modal-title" className="font-display text-base font-bold text-slate-900">
              {mode === 'edit' ? 'Edit Task' : 'Create New Task'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {mode === 'edit'
                ? 'Update task details, priority, or status column.'
                : 'Add a new task to the selected internship week.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="task-title-input" className="block text-xs font-semibold text-slate-700">
              Task Title
            </label>
            <input
              id="task-title-input"
              type="text"
              required
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Implement leave overlap calendar"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label htmlFor="task-desc-input" className="block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              required
              maxLength={350}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Briefly describe what needs to be built or verified..."
              className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="task-priority-select" className="block text-xs font-semibold text-slate-700">
                Priority
              </label>
              <select
                id="task-priority-select"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-status-select" className="block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                id="task-status-select"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-due-input" className="block text-xs font-semibold text-slate-700">
                Due Date
              </label>
              <input
                id="task-due-input"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
            >
              {mode === 'edit' ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {mode === 'edit' ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
