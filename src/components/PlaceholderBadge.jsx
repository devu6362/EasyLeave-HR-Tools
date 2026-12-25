/**
 * PlaceholderBadge.jsx
 * --------------------
 * Small reusable status pill used across the Week 1 foundation UI
 * to clearly mark sample data, wireframes, and modules planned for later weeks.
 */
export default function PlaceholderBadge({ children, variant = 'teal', className = '' }) {
  const styles = {
    teal: 'bg-teal-50 text-teal-700 border-teal-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    sky: 'bg-sky-50 text-sky-700 border-sky-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
        styles[variant] || styles.teal
      } ${className}`}
    >
      {children}
    </span>
  );
}
