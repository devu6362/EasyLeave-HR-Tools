import {
  LayoutDashboard,
  CalendarPlus,
  UserCheck,
  Shield,
  ClipboardCheck,
  FileText,
  Users,
  Palette,
  Map,
  X,
  Database,
  HardDrive,
} from 'lucide-react';
import indigoLogo from '../assets/indigo-logo.svg';
import { useApp } from '../context/AppContext';

/**
 * Sidebar.jsx
 * -----------
 * Responsive left navigation panel for EasyLeave HR Tools.
 * Organizes links into:
 *   1. HR Application (live interactive modules)
 *   2. Internship Portal (Weeks 1–4 progress dashboard)
 *   3. Week 1 Foundation (preserved deliverables & wireframes)
 */
const NAV_GROUPS = [
  {
    label: 'HR Application',
    items: [
      { id: 'dashboard', label: 'Employee Dashboard', sublabel: 'Balances & History', icon: LayoutDashboard },
      { id: 'leave', label: 'Leave Management', sublabel: 'Apply & Track Requests', icon: CalendarPlus },
      { id: 'manager', label: 'Manager Dashboard', sublabel: 'Team Approval Queue', icon: UserCheck, showPendingCount: true },
      { id: 'hr-admin', label: 'HR Administration', sublabel: 'Org, Policies & Reports', icon: Shield },
    ],
  },
  {
    label: 'Internship Portal',
    items: [
      { id: 'internship', label: 'Progress Dashboard', sublabel: 'Milestones & Task Board', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Week 1 Foundation',
    items: [
      { id: 'wireframes', label: 'UI Wireframes', sublabel: 'Week 1 Archive', icon: FileText },
      { id: 'roles', label: 'Roles & Workflow', sublabel: 'Employee · Mgr · HR', icon: Users },
      { id: 'design-system', label: 'Design System', sublabel: 'Colors & Typography', icon: Palette },
      { id: 'roadmap', label: 'Project Roadmap', sublabel: 'Phases & Checklist', icon: Map },
    ],
  },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  const { backendStatus, enrichedRequests } = useApp();
  const pendingCount = enrichedRequests.filter((r) => r.status === 'Pending').length;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              onClose();
            }}
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg"
          >
            <img
              src={indigoLogo}
              alt="EasyLeave HR Tools logo"
              className="h-9 w-9 rounded-lg shadow-sm"
            />
            <div className="leading-tight">
              <p className="font-display text-sm font-bold text-slate-900">
                EasyLeave <span className="text-teal-600">HR Tools</span>
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Indigo HR Solutions
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                      isActive
                        ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/20'
                        : 'text-slate-600 hover:bg-teal-50/70 hover:text-teal-800'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/15 text-white'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-teal-100/80 group-hover:text-teal-700'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold leading-tight">
                          {item.label}
                        </p>
                        <p
                          className={`mt-0.5 truncate text-[10.5px] ${
                            isActive ? 'text-teal-100' : 'text-slate-400'
                          }`}
                        >
                          {item.sublabel}
                        </p>
                      </div>
                    </div>

                    {item.showPendingCount && pendingCount > 0 && (
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Honest Runtime Data Source Footer */}
        <div className="shrink-0 space-y-2.5 border-t border-slate-100 p-4">
          <div
            className={`rounded-xl border p-3 ${
              backendStatus.dbConnected
                ? 'border-emerald-200 bg-emerald-50/80'
                : 'border-amber-200/80 bg-amber-50/70'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-[11px] font-bold ${
                backendStatus.dbConnected ? 'text-emerald-800' : 'text-amber-900'
              }`}
            >
              {backendStatus.dbConnected ? (
                <Database className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {backendStatus.dbConnected
                  ? 'Live MySQL API Connected'
                  : 'Local Demo Mode'}
              </span>
            </div>
            <p
              className={`mt-1 text-[10.5px] leading-relaxed ${
                backendStatus.dbConnected ? 'text-emerald-900/80' : 'text-amber-900/80'
              }`}
            >
              {backendStatus.dbConnected
                ? 'Connected to Express REST API & MySQL database.'
                : 'Backend/MySQL offline. Interactive changes persist locally in browser storage.'}
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[10.5px] text-slate-400">
            <span className="font-medium text-slate-500">v0.2.0 · Week 2 Build</span>
            <span>Indigo HR</span>
          </div>
        </div>
      </aside>
    </>
  );
}
