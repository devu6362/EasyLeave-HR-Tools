import { X } from 'lucide-react';

/**
 * Accessible modal dialog for confirmation and quick review actions.
 */
export default function ConfirmModal({
  isOpen,
  title,
  description,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'teal',
  onConfirm,
  onClose,
  confirmDisabled = false,
}) {
  if (!isOpen) return null;

  const btnStyles = {
    teal: 'bg-teal-600 text-white hover:bg-teal-700 focus-visible:ring-teal-500',
    emerald: 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500',
    rose: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="modal-title" className="font-display text-base font-bold text-slate-900">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              btnStyles[confirmVariant] || btnStyles.teal
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
