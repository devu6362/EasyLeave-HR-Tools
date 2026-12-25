import {
  LayoutDashboard,
  FileText,
  Users,
  Palette,
  Map,
  X,
  Info,
  ShieldCheck,
} from 'lucide-react';
import indigoLogo from '../assets/indigo-logo.svg';

/**
 * Sidebar.jsx
 * -----------
 * Responsive left navigation panel for EasyLeave HR Tools.
 * - Fixed sidebar on desktop (`lg` and up)
 * - Slide-over mobile drawer on tablets and phones
 *
 * Navigation only switches between static Week 1 UI preview pages.
 * No authentication or backend routes are connected yet.
 */
const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard Overview',
    sublabel: 'Initial UI Layout',
    icon: LayoutDashboard,
  },
  {
    id: 'wireframes',
    label: 'Leave UI Wireframe',
    sublabel: 'Preview Only',
    icon: FileText,
    tag: 'Mock',
  },
  {
    id: 'roles',
    label: 'Roles & Workflow',
    sublabel: 'Employee · Mgr · HR',
    icon: Users,
  },
  {
    id: 'design-system',
    label: 'Design System',
    sublabel: 'Colors & Typography',
    icon: Palette,
  },
  {
    id: 'roadmap',
    label: 'Project Roadmap',
    sublabel: 'Phases & Checklist',
    icon: Map,
  },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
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
          </div>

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
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Week 1 Foundation
          </p>

          {NAV_ITEMS.map((item) => {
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
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/20'
                    : 'text-slate-600 hover:bg-teal-50/70 hover:text-teal-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-teal-100/80 group-hover:text-teal-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{item.label}</p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        isActive ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {item.sublabel}
                    </p>
                  </div>
                </div>

                {item.tag && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                    }`}
                  >
                    {item.tag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Week 1 Status Card */}
        <div className="space-y-3 border-t border-slate-100 p-4">
          <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-3.5">
            <div className="flex items-center gap-2 text-teal-800">
              <Info className="h-4 w-4 shrink-0" />
              <span className="text-xs font-bold">Week 1 Scope Notice</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-teal-900/80">
              Frontend UI foundation &amp; planning only. Auth, leave submission,
              approvals, and MySQL are scheduled for later phases.
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              v0.1.0 Foundation
            </span>
            <span>Phase 1</span>
          </div>
        </div>
      </aside>
    </>
  );
}
