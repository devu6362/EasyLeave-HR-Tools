/**
 * LeaveBalanceCard.jsx
 * --------------------
 * Displays a single leave category's static sample balance with a
 * clean teal progress bar. Real balances will come from MySQL in later phases.
 */
export default function LeaveBalanceCard({
  category,
  available,
  total,
  used,
  barColor = 'bg-teal-600',
  chipColor = 'bg-teal-50 text-teal-700',
}) {
  const percentageUsed = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition-colors hover:border-teal-200 hover:bg-teal-50/30">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-800">{category}</h4>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${chipColor}`}>
          {available} left
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percentageUsed}%` }}
          aria-hidden="true"
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
        <span>
          Used: <strong className="font-semibold text-slate-700">{used}</strong> days
        </span>
        <span>
          Quota: <strong className="font-semibold text-slate-700">{total}</strong> days
        </span>
      </div>
    </div>
  );
}
