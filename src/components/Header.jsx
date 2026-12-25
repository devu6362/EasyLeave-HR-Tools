import { useEffect, useRef, useState } from 'react';
import { Menu, Search, Bell, X, UserCog } from 'lucide-react';
import PlaceholderBadge from './PlaceholderBadge';
import { useApp } from '../context/AppContext';

const ROLE_LABELS = {
  employee: 'Employee',
  manager: 'Manager',
  hr_admin: 'HR Admin',
};

/**
 * Header.jsx
 * ----------
 * Sticky top bar with working search filter, notifications popover,
 * and interactive role switcher (Employee / Manager / HR Admin) for demo exploration.
 */
export default function Header({ title, subtitle, onOpenMenu, onNavigate }) {
  const {
    currentUser,
    switchRole,
    searchQuery,
    setSearchQuery,
    notifications,
    backendStatus,
  } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const initials = currentUser?.full_name
    ? currentUser.full_name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'HR';

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Menu Button + Page Heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg">
              {title}
            </h1>
            <span className="hidden shrink-0 whitespace-nowrap md:inline-flex">
              <PlaceholderBadge
                variant={backendStatus.dbConnected ? 'emerald' : 'teal'}
              >
                {backendStatus.dbConnected ? 'Live API' : 'Demo Mode'}
              </PlaceholderBadge>
            </span>
          </div>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Search, Notifications, Role Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search requests, people..."
            aria-label="Search requests and employees"
            className="w-52 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-xs text-slate-700 placeholder:text-slate-400 transition-colors focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 lg:w-60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-200 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            aria-label="Toggle notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-80">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-xs font-bold text-slate-800">Notifications</p>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
                  {notifications.length} items
                </span>
              </div>
              <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">
                    No new notifications.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.targetPage);
                        setNotifOpen(false);
                      }}
                      className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-teal-50/50"
                    >
                      <span className="text-xs font-semibold text-slate-800">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-slate-500">{item.meta}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Active Role Switcher Pill */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 py-1 pl-1.5 pr-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-700 to-teal-500 text-[11px] font-bold text-white">
            {initials}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="max-w-[110px] truncate text-xs font-semibold text-slate-800">
              {currentUser?.full_name}
            </p>
            <div className="flex items-center gap-1">
              <UserCog className="h-2.5 w-2.5 text-teal-600" />
              <select
                value={currentUser?.role || 'employee'}
                onChange={(e) => switchRole(e.target.value)}
                aria-label="Switch preview user role"
                className="cursor-pointer bg-transparent text-[10px] font-semibold text-teal-700 focus:outline-none"
              >
                {Object.entries(ROLE_LABELS).map(([val, lbl]) => (
                  <option key={val} value={val}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
