/**
 * StatCard.jsx
 * ------------
 * Reusable KPI summary card for the dashboard header metrics.
 * Accepts an icon component, title, metric value, helper caption,
 * and optional accent color variant.
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  caption,
  badgeText,
  tone = 'teal',
}) {
  const toneStyles = {
    teal: {
      iconBg: 'bg-teal-50 text-teal-700 ring-teal-100',
      badge: 'bg-teal-50 text-teal-700',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
      badge: 'bg-emerald-50 text-emerald-700',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-700 ring-amber-100',
      badge: 'bg-amber-50 text-amber-700',
    },
    slate: {
      iconBg: 'bg-slate-100 text-slate-700 ring-slate-200',
      badge: 'bg-slate-100 text-slate-600',
    },
  };

  const theme = toneStyles[tone] || toneStyles.teal;

  return (
    <div className="card-surface card-surface-hover p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${theme.iconBg}`}
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>

        {badgeText && (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${theme.badge}`}
          >
            {badgeText}
          </span>
        )}
      </div>

      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        {caption && <p className="mt-1.5 text-xs text-slate-500">{caption}</p>}
      </div>
    </div>
  );
}
