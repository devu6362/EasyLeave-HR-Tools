import { Palette, Type, Layers } from 'lucide-react';
import PlaceholderBadge from '../components/PlaceholderBadge';

/**
 * DesignSystemPage.jsx
 * --------------------
 * Documents the Week 1 visual foundation: Teal & White palette,
 * Typography scale (Plus Jakarta Sans & Inter), and reusable status pills.
 */
const BRAND_COLORS = [
  { name: 'Deep Teal', hex: '#0F766E', token: 'teal-700', use: 'Hero & strong accents' },
  { name: 'Primary Teal', hex: '#0D9488', token: 'teal-600', use: 'Active nav & buttons' },
  { name: 'Bright Teal', hex: '#14B8A6', token: 'teal-500', use: 'Progress bars & icons' },
  { name: 'Soft Teal', hex: '#CCFBF1', token: 'teal-100', use: 'Highlight rings & chips' },
  { name: 'Teal Tint', hex: '#F0FDFA', token: 'teal-50', use: 'Hover & info surfaces' },
];

const NEUTRAL_COLORS = [
  { name: 'Slate Ink', hex: '#0F172A', token: 'slate-900', use: 'Headings & metrics' },
  { name: 'Body Slate', hex: '#334155', token: 'slate-700', use: 'Paragraph text' },
  { name: 'Muted Slate', hex: '#64748B', token: 'slate-500', use: 'Captions & labels' },
  { name: 'Border Gray', hex: '#E2E8F0', token: 'slate-200', use: 'Card & table borders' },
  { name: 'App Canvas', hex: '#F8FAFC', token: 'slate-50', use: 'Main page background' },
  { name: 'Pure White', hex: '#FFFFFF', token: 'white', use: 'Cards & navigation' },
];

export default function DesignSystemPage() {
  return (
    <div className="space-y-6">
      {/* Color Palette */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Palette className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Color Palette — Teal &amp; White Theme
              </h2>
              <p className="text-xs text-slate-500">
                Calm, trustworthy HR interface tokens defined in{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] text-teal-700">
                  src/styles/index.css
                </code>
                .
              </p>
            </div>
          </div>
          <PlaceholderBadge variant="teal">Task 4 Deliverable</PlaceholderBadge>
        </div>

        <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400">
          Primary Brand Colors
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BRAND_COLORS.map((swatch) => (
            <div
              key={swatch.hex}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="h-16 w-full" style={{ backgroundColor: swatch.hex }} />
              <div className="p-3">
                <p className="text-xs font-bold text-slate-800">{swatch.name}</p>
                <p className="font-mono text-[11px] text-teal-700">{swatch.hex}</p>
                <p className="mt-1 text-[11px] text-slate-500">{swatch.use}</p>
              </div>
            </div>
          ))}
        </div>

        <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">
          Neutral Surface &amp; Text Colors
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {NEUTRAL_COLORS.map((swatch) => (
            <div
              key={swatch.hex}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div
                className="h-12 w-full border-b border-slate-100"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="p-2.5">
                <p className="text-xs font-bold text-slate-800">{swatch.name}</p>
                <p className="font-mono text-[10px] text-slate-500">{swatch.hex}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography + Status Badges */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Type className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Typography Hierarchy
              </h2>
              <p className="text-xs text-slate-500">
                Plus Jakarta Sans (headings) + Inter (body UI)
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4 divide-y divide-slate-100">
            <div className="pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Display Heading · 30px Bold
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-slate-900">
                EasyLeave HR Tools
              </p>
            </div>
            <div className="pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Section Heading · 18px Bold
              </p>
              <p className="mt-1 font-display text-lg font-bold text-slate-800">
                Leave Balance Breakdown
              </p>
            </div>
            <div className="pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Body Copy · 14px Regular
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Clean, legible sans-serif typography ensures HR teams and employees can
                scan schedules, dates, and leave balances effortlessly.
              </p>
            </div>
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Status Pills &amp; Component Tokens
              </h2>
              <p className="text-xs text-slate-500">
                Consistent semantic badges across tables and cards.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-600">Leave Request States</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <PlaceholderBadge variant="emerald">Approved</PlaceholderBadge>
                <PlaceholderBadge variant="amber">Pending Review</PlaceholderBadge>
                <PlaceholderBadge variant="rose">Rejected</PlaceholderBadge>
                <PlaceholderBadge variant="sky">Cancelled</PlaceholderBadge>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600">UI Foundation Markers</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <PlaceholderBadge variant="teal">Week 1 UI</PlaceholderBadge>
                <PlaceholderBadge variant="slate">Static Sample Data</PlaceholderBadge>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600">
              <strong className="text-slate-800">Layout Standards:</strong> Soft rounded
              cards (<code className="text-teal-700">rounded-2xl</code>), 1px slate
              borders, consistent <code className="text-teal-700">gap-4 / gap-6</code>{' '}
              spacing, and mobile-first responsive grids.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
