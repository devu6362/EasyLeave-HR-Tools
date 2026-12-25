import { Menu, Search, Bell } from 'lucide-react';
import PlaceholderBadge from './PlaceholderBadge';

/**
 * Header.jsx
 * ----------
 * Sticky top bar shared across all Week 1 foundation views.
 * Displays the current section title, mobile menu toggle, a decorative
 * search field placeholder, and a static user profile preview pill.
 */
export default function Header({ title, subtitle, onOpenMenu }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Menu Button + Page Heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-display text-lg font-bold text-slate-900 sm:text-xl">
              {title}
            </h1>
            <PlaceholderBadge variant="teal" className="hidden sm:inline-flex">
              Week 1
            </PlaceholderBadge>
          </div>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Placeholder Search, Notification Icon, Demo User Pill */}
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            readOnly
            placeholder="Search preview (Week 2+)"
            aria-label="Search placeholder"
            className="w-56 cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-500 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="button"
          title="Notifications (planned for Phase 2)"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-teal-200 hover:text-teal-700"
          aria-label="Notifications placeholder"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
        </button>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pl-1.5 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-700 to-teal-500 text-xs font-bold text-white">
            AS
          </div>
          <div className="hidden text-left leading-tight sm:block">
            <p className="text-xs font-semibold text-slate-800">Aarav Sharma</p>
            <p className="text-[10px] text-slate-500">Employee · Static Preview</p>
          </div>
        </div>
      </div>
    </header>
  );
}
