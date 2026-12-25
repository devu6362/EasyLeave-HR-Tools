import { CheckCircle2, Circle, Clock, Layers } from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';

/**
 * RoadmapPage.jsx
 * ---------------
 * Visual summary of Task 3 (Project Planning):
 * - Three development phases
 * - Week 1 completion checklist
 */
const PHASES = [
  {
    phase: 'Phase 1',
    title: 'Foundation & Discovery',
    status: 'In Progress (Week 1 Active)',
    tone: 'teal',
    badge: 'Current Phase',
    items: [
      'Initialize React + Vite + Tailwind CSS workspace',
      'Document requirements & 3 core user roles',
      'Design Teal & White UI foundation & wireframes',
      'Write README, roadmap, and Week 1 progress report',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Build & Develop',
    status: 'Scheduled (Week 2+)',
    tone: 'slate',
    badge: 'Upcoming',
    items: [
      'Set up Node.js & Express.js REST API backend',
      'Design & connect MySQL relational database schema',
      'Implement authentication & role-based access control',
      'Build live leave submission, tracking, and approval flows',
      'Test API endpoints using Postman',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Review & Deliver',
    status: 'Scheduled (Final Phase)',
    tone: 'slate',
    badge: 'Planned',
    items: [
      'End-to-end testing, bug fixing, and validation',
      'Responsive QA across desktop, tablet, and mobile',
      'Documentation polish & GitHub repository handover',
      'Final internship demo & presentation',
    ],
  },
];

const WEEK_1_CHECKLIST = [
  'Project folder structure created and organized',
  'Frontend initialized with React, Vite & Tailwind CSS',
  'Development dependencies installed cleanly',
  'Three core user roles (Employee, Manager, HR Admin) identified',
  'Leave management workflow & requirements documented',
  'Three-phase development roadmap prepared',
  'Responsive Teal & White dashboard UI created',
  'Initial wireframes prepared for dashboard & leave management',
  'README.md and documentation/ files completed',
  'Production build & dev server verified without errors',
];

export default function RoadmapPage() {
  return (
    <div className="space-y-6">
      {/* Three-Phase Roadmap */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Three-Phase Development Roadmap
            </h2>
            <p className="text-xs text-slate-500">
              Structured delivery plan from{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] text-teal-700">
                documentation/development-roadmap.md
              </code>
              .
            </p>
          </div>
          <PlaceholderBadge variant="teal">Task 3 Deliverable</PlaceholderBadge>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {PHASES.map((phase) => {
            const isCurrent = phase.tone === 'teal';
            return (
              <article
                key={phase.phase}
                className={`card-surface flex flex-col p-5 sm:p-6 ${
                  isCurrent ? 'border-teal-300 ring-2 ring-teal-500/15' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold ${
                      isCurrent ? 'text-teal-700' : 'text-slate-500'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {phase.phase}
                  </span>
                  <PlaceholderBadge variant={isCurrent ? 'teal' : 'slate'}>
                    {phase.badge}
                  </PlaceholderBadge>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {phase.title}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {phase.status}
                </p>

                <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                  {phase.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                    >
                      <Circle
                        className={`mt-1 h-2.5 w-2.5 shrink-0 ${
                          isCurrent ? 'fill-teal-500 text-teal-500' : 'text-slate-300'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* Week 1 Checklist */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Week 1 Task Checklist
            </h2>
            <p className="text-xs text-slate-500">
              Stopping after Week 1 for review before starting Week 2 backend work.
            </p>
          </div>
          <PlaceholderBadge variant="emerald">10 / 10 Planned Items</PlaceholderBadge>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {WEEK_1_CHECKLIST.map((task) => (
            <li
              key={task}
              className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/40 px-3.5 py-2.5 text-xs font-medium text-slate-700"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              <span>{task}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
