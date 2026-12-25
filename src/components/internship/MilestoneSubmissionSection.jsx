import { useRef, useState } from 'react';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Send,
  Clock,
  HardDrive,
  History,
} from 'lucide-react';
import PlaceholderBadge from '../PlaceholderBadge';
import {
  ACCEPT_ATTR,
  isDuplicateSubmission,
  validateMilestoneFile,
} from '../../services/internshipStore';

/**
 * Full Milestone Submission section for the selected internship week.
 * Includes validation for required summary, file format (PDF/DOCX/XLSX/ZIP/images),
 * 10 MB size cap, duplicate submission prevention, and Previous Submissions list.
 */
export default function MilestoneSubmissionSection({
  selectedWeek,
  submissions,
  onSubmitMilestone,
}) {
  const fileInputRef = useRef(null);
  const [summary, setSummary] = useState('');
  const [selectedFileMeta, setSelectedFileMeta] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const weekSubmissions = submissions
    .filter((s) => s.week === selectedWeek.week)
    .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  const latestSubmission = weekSubmissions[0] || null;

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFileMeta(null);
      return;
    }
    const check = validateMilestoneFile(file);
    if (!check.valid) {
      setError(check.error);
      setSelectedFileMeta(null);
      e.target.value = '';
      return;
    }
    setSelectedFileMeta(check.fileMeta);
  };

  const clearFile = () => {
    setSelectedFileMeta(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');

    const cleanSummary = summary.trim();
    if (cleanSummary.length < 20) {
      setError('Please enter at least 20 characters describing your work and deliverables.');
      return;
    }

    if (
      isDuplicateSubmission(
        submissions,
        selectedWeek.week,
        cleanSummary,
        selectedFileMeta?.name || ''
      )
    ) {
      setError(
        'Duplicate submission blocked: an identical summary and file were already submitted for this week.'
      );
      return;
    }

    setIsSubmitting(true);
    onSubmitMilestone({
      week: selectedWeek.week,
      weekTitle: selectedWeek.title,
      summary: cleanSummary,
      file: selectedFileMeta,
    });
    setSummary('');
    clearFile();
    setTimeout(() => setIsSubmitting(false), 400);
  };

  const formatTimestamp = (iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <section
      id="milestone-submission"
      className="card-surface p-5 sm:p-6"
      aria-labelledby="milestone-submission-heading"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3
            id="milestone-submission-heading"
            className="font-display text-lg font-bold text-slate-900"
          >
            Milestone Submission — Week {selectedWeek.week}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Submit your summary and supporting deliverable file for{' '}
            <strong className="text-slate-700">{selectedWeek.shortTitle}</strong>.
          </p>
        </div>

        <PlaceholderBadge variant={latestSubmission ? 'emerald' : 'amber'}>
          {latestSubmission ? (
            <>
              <CheckCircle2 className="h-3 w-3" />
              Submitted ({weekSubmissions.length})
            </>
          ) : (
            <>
              <Clock className="h-3 w-3" />
              Not Submitted Yet
            </>
          )}
        </PlaceholderBadge>
      </div>

      {/* Honest Local Storage Notice */}
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-teal-100 bg-teal-50/60 px-3.5 py-2.5 text-xs text-teal-900">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        <p className="leading-relaxed">
          <strong>Local Demo Mode:</strong> Milestone submissions and file metadata are
          saved in your browser&apos;s <code>localStorage</code>. No remote file upload
          server or live MySQL database is connected to this form yet.
        </p>
      </div>

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="milestone-work-summary"
              className="block text-xs font-semibold text-slate-700"
            >
              Your Work / Summary <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">{summary.length} / 2000</span>
          </div>
          <textarea
            id="milestone-work-summary"
            rows={4}
            required
            maxLength={2000}
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              if (error) setError('');
            }}
            placeholder={`Describe what you completed in Week ${selectedWeek.week}, challenges solved, tests run, and links to deliverables...`}
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* File Upload Control */}
        <div>
          <label
            htmlFor="milestone-file-upload"
            className="block text-xs font-semibold text-slate-700"
          >
            Upload File <span className="font-normal text-slate-400">(Optional)</span>
          </label>

          {!selectedFileMeta ? (
            <label
              htmlFor="milestone-file-upload"
              className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition-colors hover:border-teal-400 hover:bg-teal-50/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Upload className="h-5 w-5" />
              </span>
              <span className="mt-2 text-xs font-semibold text-slate-700">
                Click to choose a file from your device
              </span>
              <span className="mt-1 text-[11px] text-slate-500">
                Supported: <strong>PDF, DOCX, XLSX, ZIP, PNG, JPG, JPEG, WEBP, GIF</strong> · Max{' '}
                <strong>10 MB</strong>
              </span>
            </label>
          ) : (
            <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm ring-1 ring-teal-200">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {selectedFileMeta.name}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {selectedFileMeta.extension} · {selectedFileMeta.sizeLabel} · Validated
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearFile}
                aria-label="Remove selected file"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="milestone-file-upload"
            type="file"
            accept={ACCEPT_ATTR}
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-[11px] text-slate-500">
            Duplicate entries (same summary &amp; file for the same week) are automatically prevented.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {isSubmitting ? 'Saving...' : 'Submit Milestone'}
          </button>
        </div>
      </form>

      {/* Previous Submissions */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-800">
            <History className="h-4 w-4 text-teal-600" />
            Previous Submissions (All Weeks: {submissions.length})
          </h4>
        </div>

        {submissions.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-xs text-slate-500">
            No milestone submissions recorded yet. Submit your Week {selectedWeek.week} summary above.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {submissions
              .slice()
              .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''))
              .map((sub) => (
                <article
                  key={sub.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Week {sub.week}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {formatTimestamp(sub.submittedAt)}
                      </span>
                    </div>
                    <PlaceholderBadge variant="emerald">
                      {sub.status}
                    </PlaceholderBadge>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                    {sub.summary}
                  </p>

                  {sub.file && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700">
                      <FileText className="h-3.5 w-3.5 text-teal-600" />
                      <span>{sub.file.name}</span>
                      <span className="text-slate-400">({sub.file.sizeLabel})</span>
                    </div>
                  )}
                </article>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
