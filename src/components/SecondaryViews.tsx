import React, { useState } from 'react';
import { AIActivityLog, CourseWorkspaceTab, ReviewQueueItem } from '../types';

interface SecondaryViewsProps {
  section: 'library' | 'review' | 'ai-activity' | 'admin';
  reviewQueue: ReviewQueueItem[];
  aiLogs: AIActivityLog[];
  onResolveReview: (id: string) => void;
  onJumpToWorkspace: (courseTitle: string, tab: CourseWorkspaceTab) => void;
  onShowToast: (msg: string) => void;
}

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  section,
  reviewQueue,
  aiLogs,
  onResolveReview,
  onJumpToWorkspace,
  onShowToast,
}) => {
  const [cloThreshold, setCloThreshold] = useState(50);
  const [sourceOnlyDefault, setSourceOnlyDefault] = useState(true);
  const [etacAuditMode, setEtacAuditMode] = useState(true);

  if (section === 'library') {
    const libraryItems = [
      {
        code: 'Ch3_Thevenin.pdf',
        course: 'Circuit Theory (Diploma EEET)',
        clo: 'CLO2, CLO3',
        pages: '24 pages • Indexed for Sources-only AI',
      },
      {
        code: 'Lab03_Thevenin_Sim.pdf',
        course: 'Circuit Theory (Diploma EEET)',
        clo: 'CLO4',
        pages: '11 pages • Multisim & Bench Procedure',
      },
      {
        code: 'Semiconductor_Diode_Ch2.pdf',
        course: 'Electronic Devices (Diploma EEET)',
        clo: 'CLO1, CLO2',
        pages: '32 pages • MQA Approved Template',
      },
      {
        code: 'Rectifier_Bridge_W2.pdf',
        course: 'Power Electronics (B.EngTech Electrical)',
        clo: 'CLO1, CLO3',
        pages: '19 pages • 230 V / 50 Hz Lab Guide',
      },
    ];

    return (
      <div className="px-4 md:px-6 py-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface">
              Programme Library
            </h1>
            <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
              UniKL BMI verified syllabi, reference PDFs, and CLO-aligned engineering templates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {libraryItems.map((item) => (
            <div
              key={item.code}
              className="glass-panel rounded-xl p-5 flex items-start justify-between gap-4 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface truncate font-mono">
                    {item.code}
                  </h2>
                  <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-0.5">
                    {item.course}
                  </p>
                  <p className="text-xs text-on-surface-variant dark:text-surface-variant mt-1">
                    {item.clo} • {item.pages}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onShowToast(`Loaded ${item.code} into AI Material Studio`);
                  onJumpToWorkspace('Circuit Theory', 'studio');
                }}
                className="px-3 py-1.5 rounded-lg bg-primary-fixed/60 dark:bg-primary-container/50 text-primary dark:text-inverse-primary text-xs font-semibold hover:bg-primary-fixed transition-colors shrink-0"
              >
                Use in Studio
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'review') {
    const unresolved = reviewQueue.filter((r) => !r.resolved);
    return (
      <div className="px-4 md:px-6 py-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface">
              Review Queue ({unresolved.length})
            </h1>
            <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
              AI-generated lecture drafts, tolerance keys, and flagged psychometric items awaiting sign-off.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {reviewQueue.map((item) => (
            <div
              key={item.id}
              className={`glass-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                item.resolved ? 'opacity-60' : ''
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-status-ai-unreviewed/15 text-status-ai-unreviewed">
                    {item.kind}
                  </span>
                  <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                    {item.courseTitle} • {item.clo}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
                  {item.title}
                </h2>
                <p className="text-sm text-on-surface-variant dark:text-surface-variant">
                  {item.detail}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onJumpToWorkspace(item.courseTitle, item.targetTab)}
                  className="px-3.5 py-2 rounded-xl glass-elevated text-xs font-semibold text-primary-container dark:text-inverse-primary hover:bg-surface-container-lowest transition-all"
                >
                  Inspect
                </button>
                <button
                  type="button"
                  disabled={item.resolved}
                  onClick={() => onResolveReview(item.id)}
                  className="px-3.5 py-2 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary disabled:opacity-50 transition-all"
                >
                  {item.resolved ? 'Approved' : 'Mark Reviewed'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'ai-activity') {
    return (
      <div className="px-4 md:px-6 py-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface">
            AI Activity
          </h1>
          <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
            Audit trail of AI Co-pilot generations grounded in course PDFs and OBE outcomes.
          </p>
        </div>

        <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/50">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container-low/70 dark:bg-inverse-surface/60">
                <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">Timestamp</th>
                <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">Action</th>
                <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">Course</th>
                <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">Target</th>
                <th className="py-3 px-4 text-xs font-medium text-on-surface-variant text-right">
                  Verification
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {aiLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-container-low/40 dark:hover:bg-inverse-surface/30">
                  <td className="py-3 px-4 text-xs font-mono text-on-surface-variant tabular-nums">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 text-sm font-medium text-on-surface dark:text-inverse-on-surface">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 text-sm text-on-surface-variant">{log.courseTitle}</td>
                  <td className="py-3 px-4 text-sm text-on-surface-variant">{log.target}</td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        log.status === 'Verified' || log.status === 'Applied'
                          ? 'bg-status-published/15 text-status-published'
                          : 'bg-status-ai-unreviewed/15 text-status-ai-unreviewed'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface">
          Admin &amp; OBE Governance
        </h1>
        <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
          Configure MQA / ETAC attainment thresholds, psychometric flagging rules, and AI grounding policies.
        </p>
      </div>

      <div className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/40">
          <div>
            <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
              Minimum CLO Attainment Threshold
            </h2>
            <p className="text-sm text-on-surface-variant">
              Institutional benchmark displayed across OBE Attainment charts.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={40}
              max={75}
              value={cloThreshold}
              onChange={(e) => setCloThreshold(Number(e.target.value))}
              className="accent-primary-container"
            />
            <span className="font-mono text-sm font-semibold text-primary dark:text-inverse-primary tabular-nums w-12 text-right">
              {cloThreshold}%
            </span>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 pb-4 border-b border-outline-variant/40 cursor-pointer">
          <div>
            <div className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
              Default AI Co-pilot to Sources-only Mode
            </div>
            <p className="text-sm text-on-surface-variant">
              Restrict generated lecture notes and quiz questions to checked course PDFs.
            </p>
          </div>
          <input
            type="checkbox"
            checked={sourceOnlyDefault}
            onChange={(e) => setSourceOnlyDefault(e.target.checked)}
            className="w-5 h-5 rounded text-primary-container focus:ring-primary-container"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
              ETAC Evidence Pack Watermark &amp; Psychometric Audit
            </div>
            <p className="text-sm text-on-surface-variant">
              Automatically flag quiz items outside 0.20 ≤ p ≤ 0.85 or D ≥ 0.20.
            </p>
          </div>
          <input
            type="checkbox"
            checked={etacAuditMode}
            onChange={(e) => setEtacAuditMode(e.target.checked)}
            className="w-5 h-5 rounded text-primary-container focus:ring-primary-container"
          />
        </label>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => onShowToast('OBE & AI Governance settings saved.')}
            className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors"
          >
            Save Policy
          </button>
        </div>
      </div>
    </div>
  );
};
