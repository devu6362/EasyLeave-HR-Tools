import {
  User,
  UserCheck,
  Shield,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  SearchCheck,
  Database,
  Bell,
} from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';

/**
 * RolesWorkflowPage.jsx
 * ---------------------
 * Visual presentation of Task 2 (Requirements Analysis):
 * - Three primary user roles: Employee, Manager, HR Administrator
 * - Basic 5-step leave management workflow
 */
const ROLES = [
  {
    name: 'Employee',
    icon: User,
    accent: 'from-teal-700 to-teal-500',
    badge: 'Primary User',
    summary:
      'Individual team members who submit leave requests and track their personal leave entitlements.',
    features: [
      'Apply for Annual, Sick, Casual, or Optional leave',
      'View real-time leave balances by category',
      'Track pending, approved, and rejected requests',
      'Cancel eligible upcoming pending requests',
      'View company holiday calendar',
    ],
  },
  {
    name: 'Manager',
    icon: UserCheck,
    accent: 'from-cyan-700 to-teal-600',
    badge: 'Reviewer Role',
    summary:
      'Team leads and department managers responsible for reviewing and acting on team leave requests.',
    features: [
      'View incoming leave requests from direct reports',
      'Approve or reject requests with comments',
      'Check team overlap on a shared calendar',
      'Receive alerts for pending approval items',
      'Review historical team absence trends',
    ],
  },
  {
    name: 'HR Administrator',
    icon: Shield,
    accent: 'from-slate-800 to-teal-800',
    badge: 'Admin Role',
    summary:
      'HR specialists overseeing leave policies, employee directories, balances, and organization reports.',
    features: [
      'Manage employee profiles and manager assignments',
      'Configure leave types, policies, and annual quotas',
      'Manage company-wide public holiday lists',
      'Override or adjust leave balances with audit note',
      'Generate monthly and annual leave reports',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit Request',
    role: 'Employee',
    icon: ClipboardList,
    description: 'Employee selects leave type, date range, and reason.',
  },
  {
    step: '02',
    title: 'Validate Rules',
    role: 'System',
    icon: SearchCheck,
    description: 'Checks leave balance, date validity, and overlapping dates.',
  },
  {
    step: '03',
    title: 'Manager Review',
    role: 'Manager',
    icon: UserCheck,
    description: 'Manager inspects team coverage and reviews request details.',
  },
  {
    step: '04',
    title: 'Approve / Reject',
    role: 'Manager',
    icon: Bell,
    description: 'Decision recorded with optional comment; employee notified.',
  },
  {
    step: '05',
    title: 'Balance & HR Log',
    role: 'HR / Database',
    icon: Database,
    description: 'Approved leave deducts balance and updates HR records.',
  },
];

export default function RolesWorkflowPage() {
  return (
    <div className="space-y-6">
      {/* User Roles Grid */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Identified User Roles &amp; Capabilities
            </h2>
            <p className="text-xs text-slate-500">
              Core role definitions documented in{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-teal-700">
                documentation/requirements.md
              </code>
              .
            </p>
          </div>
          <PlaceholderBadge variant="teal">Task 2 Deliverable</PlaceholderBadge>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <article
                key={role.name}
                className="card-surface card-surface-hover flex flex-col overflow-hidden"
              >
                <div className={`bg-gradient-to-br ${role.accent} p-5 text-white`}>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {role.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{role.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/85">
                    {role.summary}
                  </p>
                </div>

                <ul className="flex-1 space-y-2.5 p-5">
                  {role.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* Basic Leave Management Workflow */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Basic Leave Management Workflow
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              End-to-end lifecycle to be implemented with Node.js, Express, and MySQL in
              Phase 2.
            </p>
          </div>
          <PlaceholderBadge variant="slate">5-Step Flow</PlaceholderBadge>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative flex flex-col">
                <div className="h-full rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-teal-200 hover:bg-teal-50/40">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-teal-700">
                      STEP {item.step}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm ring-1 ring-slate-200">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[11px] font-semibold text-teal-700">
                    Owner: {item.role}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ArrowRight
                    className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white p-0.5 text-teal-600 shadow-sm ring-1 ring-teal-200 xl:block"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
