import React, { useState } from 'react';
import { Course, CqiActionItem, ItemAnalysisRow } from '../types';

interface ObeAnalyticsScreenProps {
  course: Course;
  itemRows: ItemAnalysisRow[];
  cqiItems: CqiActionItem[];
  onSendFlaggedToBank: () => void;
  onUpdateCqiItems: (items: CqiActionItem[]) => void;
  onShowToast: (msg: string) => void;
}

const CLO_DATA = [
  { code: 'CLO1', label: 'DC/AC Fundamentals', percent: 82, barClass: 'bg-primary-container', textClass: 'text-primary-container dark:text-inverse-primary' },
  { code: 'CLO2', label: 'Nodal & Mesh Analysis', percent: 76, barClass: 'bg-primary-container', textClass: 'text-primary-container dark:text-inverse-primary' },
  { code: 'CLO3', label: 'Transient Circuits', percent: 68, barClass: 'bg-secondary', textClass: 'text-secondary dark:text-secondary-fixed-dim' },
  { code: 'CLO4', label: 'Lab Simulation', percent: 71, barClass: 'bg-primary-container', textClass: 'text-primary-container dark:text-inverse-primary' },
];

export const ObeAnalyticsScreen: React.FC<ObeAnalyticsScreenProps> = ({
  course,
  itemRows,
  cqiItems,
  onSendFlaggedToBank,
  onUpdateCqiItems,
  onShowToast,
}) => {
  const [editingCqiId, setEditingCqiId] = useState<string | null>(null);

  const handleToggleCqi = (id: string) => {
    onUpdateCqiItems(
      cqiItems.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleEditCqiText = (id: string, text: string) => {
    onUpdateCqiItems(
      cqiItems.map((item) => (item.id === id ? { ...item, text } : item))
    );
  };

  const handleAddCqiItem = () => {
    const newId = `cqi-${Date.now()}`;
    onUpdateCqiItems([
      ...cqiItems,
      {
        id: newId,
        completed: false,
        text: 'New CQI action item — click to edit...',
        meta: 'Target: CLO1–CLO4 • Owner: Lecturer',
      },
    ]);
    setEditingCqiId(newId);
  };

  const handleExportPdf = () => {
    onShowToast(`Generating OBE Evidence Pack (PDF) for ${course.title}...`);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const flaggedCount = itemRows.filter((r) => r.status !== 'Healthy').length;

  return (
    <div className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto space-y-6">
      {/* Course Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-published/10 text-status-published">
              <span className="w-1.5 h-1.5 rounded-full bg-status-published" />
              Active Offering
            </span>
            <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              {course.sections}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface tracking-tight">
            {course.title} ({course.programme}) • {course.semester}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportPdf}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-primary-container text-on-primary text-sm font-medium shadow-sm hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary-container focus:ring-offset-2 transition-all duration-200 active:scale-95 shrink-0 no-print"
        >
          <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
          <span>Export Evidence Pack (PDF)</span>
        </button>
      </section>

      {/* Top KPI Glassmorphic Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Mean Score */}
        <div className="glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-on-surface-variant dark:text-surface-variant">
              Mean Score
            </span>
            <div className="w-9 h-9 rounded-lg bg-primary-fixed/60 dark:bg-primary-container/50 text-primary-container dark:text-inverse-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-bold text-on-surface dark:text-inverse-on-surface tabular-nums">
              74.2%
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-status-published/10 text-status-published tabular-nums">
              +3.4%
            </span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-surface-variant tabular-nums">
            Across {course.enrolledCount} enrolled students
          </p>
        </div>

        {/* KPI 2: Pass Rate */}
        <div className="glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-on-surface-variant dark:text-surface-variant">
              Pass Rate
            </span>
            <div className="w-9 h-9 rounded-lg bg-status-published/15 text-status-published flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-bold text-on-surface dark:text-inverse-on-surface tabular-nums">
              88%
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-status-published/10 text-status-published tabular-nums">
              125 / 142
            </span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-surface-variant">
            Target threshold ≥ 80%
          </p>
        </div>

        {/* KPI 3: CLO Target Met */}
        <div className="glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-on-surface-variant dark:text-surface-variant">
              CLO Target Met
            </span>
            <div className="w-9 h-9 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">target</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-xl font-bold text-on-surface dark:text-inverse-on-surface tabular-nums">
              4/4 CLOs ≥ 50%
            </span>
          </div>
          <p className="text-xs text-status-published font-medium">
            All course outcomes achieved
          </p>
        </div>

        {/* KPI 4: Submission Rate */}
        <div className="glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-on-surface-variant dark:text-surface-variant">
              Submission Rate
            </span>
            <div className="w-9 h-9 rounded-lg bg-primary-fixed/60 dark:bg-primary-container/50 text-primary-container dark:text-inverse-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-bold text-on-surface dark:text-inverse-on-surface tabular-nums">
              96%
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-surface-container dark:bg-inverse-surface text-on-surface-variant dark:text-surface-variant">
              W3 Check-in
            </span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-surface-variant tabular-nums">
            136 / 142 scripts graded
          </p>
        </div>
      </section>

      {/* Main Grid: Left CLO & PLO Attainment + Right Item Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Glassmorphic Panel: CLO & PLO Attainment */}
        <div className="lg:col-span-5 glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
                CLO &amp; PLO Attainment
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-fixed/60 dark:bg-primary-container/50 text-on-primary-fixed-variant dark:text-inverse-primary">
                50% Threshold
              </span>
            </div>
            <p className="text-sm text-on-surface-variant dark:text-surface-variant">
              Cohort attainment against institutional minimum
            </p>
          </div>

          {/* Bar Chart with 50% Threshold Line */}
          <div className="relative pt-4 pb-2 space-y-4">
            <div className="absolute top-0 bottom-0 left-1/2 border-l-2 border-dashed border-danger/60 pointer-events-none z-10">
              <span className="absolute -top-1 -translate-x-1/2 px-1.5 py-0.5 rounded bg-error-container text-on-error-container text-xs font-medium tabular-nums">
                50%
              </span>
            </div>

            {CLO_DATA.map((clo) => (
              <div key={clo.code} className="space-y-1.5 relative z-20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-on-surface dark:text-inverse-on-surface">
                    {clo.code}{' '}
                    <span className="text-on-surface-variant dark:text-surface-variant font-normal">
                      • {clo.label}
                    </span>
                  </span>
                  <span className={`font-mono text-sm font-semibold tabular-nums ${clo.textClass}`}>
                    {clo.percent}%
                  </span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-surface-container dark:bg-inverse-surface overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${clo.barClass}`}
                    style={{ width: `${clo.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* PLO1 / PLO2 Roll-up */}
          <div className="pt-4 border-t border-outline-variant/50 dark:border-outline/30 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-container-low/80 dark:bg-inverse-surface/70 p-3.5 border border-outline-variant/40">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  PLO1 Roll-up
                </span>
                <span className="text-xs text-status-published font-semibold">Met</span>
              </div>
              <div className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface tabular-nums">
                79.0%
              </div>
              <p className="text-xs text-on-surface-variant dark:text-surface-variant mt-0.5">
                Knowledge (CLO1, CLO2)
              </p>
            </div>

            <div className="rounded-xl bg-surface-container-low/80 dark:bg-inverse-surface/70 p-3.5 border border-outline-variant/40">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  PLO2 Roll-up
                </span>
                <span className="text-xs text-status-published font-semibold">Met</span>
              </div>
              <div className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface tabular-nums">
                69.5%
              </div>
              <p className="text-xs text-on-surface-variant dark:text-surface-variant mt-0.5">
                Problem Analysis (CLO3, CLO4)
              </p>
            </div>
          </div>
        </div>

        {/* Right Glassmorphic Panel: Item Analysis (W3 Check-in) */}
        <div className="lg:col-span-7 glass-panel rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
                Item Analysis (W3 Check-in)
              </h2>
              <p className="text-sm text-on-surface-variant dark:text-surface-variant">
                Difficulty Index (<span className="font-mono text-xs">p</span>) &amp; Discrimination
                Index (<span className="font-mono text-xs">D</span>) • {flaggedCount} items flagged
              </p>
            </div>

            <button
              type="button"
              onClick={onSendFlaggedToBank}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-surface-container-lowest/90 dark:bg-inverse-surface border border-outline-variant text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-primary-fixed/30 transition-all duration-200 active:scale-95 shrink-0 no-print"
            >
              <span className="material-symbols-outlined text-[18px]">fact_check</span>
              <span>Send to Bank for Review</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-outline-variant/50 bg-surface-container-lowest/60 dark:bg-inverse-surface/60">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/50 bg-surface-container-low/70 dark:bg-inverse-surface/80">
                  <th className="py-3 px-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                    Item
                  </th>
                  <th className="py-3 px-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                    Topic / CLO
                  </th>
                  <th className="py-3 px-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant text-right">
                    Difficulty (p)
                  </th>
                  <th className="py-3 px-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant text-right">
                    Discrimination (D)
                  </th>
                  <th className="py-3 px-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant text-right">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {itemRows.map((row) => {
                  const isLowP = row.status === 'Flagged (p < 0.2)';
                  const isLowD = row.status === 'Flagged (D < 0.2)';

                  return (
                    <tr
                      key={row.id}
                      className={
                        isLowP
                          ? 'bg-error-container/30 hover:bg-error-container/45 transition-colors'
                          : isLowD
                            ? 'bg-tertiary-fixed/40 dark:bg-warning/15 hover:bg-tertiary-fixed/60 transition-colors'
                            : 'hover:bg-surface-container-low/40 dark:hover:bg-inverse-surface/40 transition-colors'
                      }
                    >
                      <td
                        className={`py-3 px-4 font-mono text-sm font-semibold ${
                          isLowP
                            ? 'text-on-error-container'
                            : isLowD
                              ? 'text-on-tertiary-fixed-variant dark:text-warning'
                              : 'text-on-surface dark:text-inverse-on-surface'
                        }`}
                      >
                        {row.itemCode}
                      </td>
                      <td className="py-3 px-4 text-sm text-on-surface dark:text-inverse-on-surface font-medium">
                        {row.topicClo}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono text-sm text-right tabular-nums ${
                          isLowP
                            ? 'font-bold text-danger'
                            : 'text-on-surface dark:text-inverse-on-surface'
                        }`}
                      >
                        {row.difficultyP.toFixed(2)}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono text-sm text-right tabular-nums ${
                          isLowD
                            ? 'font-bold text-warning'
                            : 'text-on-surface dark:text-inverse-on-surface'
                        }`}
                      >
                        {row.discriminationD.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {row.status === 'Healthy' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-published/10 text-status-published">
                            Healthy
                          </span>
                        ) : isLowP ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-error-container text-on-error-container">
                            <span className="material-symbols-outlined text-[14px]">flag</span>
                            {row.status}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-tertiary-fixed text-on-tertiary-fixed-variant">
                            <span className="material-symbols-outlined text-[14px]">flag</span>
                            {row.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-on-surface-variant dark:text-surface-variant text-xs pt-1">
            <span>Psychometric standard: 0.20 ≤ p ≤ 0.85, D ≥ 0.20</span>
            <span className="tabular-nums">n = 136 responses</span>
          </div>
        </div>
      </section>

      {/* Bottom Glassmorphic Card: CQI Notes */}
      <section className="glass-panel rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary-fixed/60 dark:bg-primary-container/50 text-primary-container dark:text-inverse-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">edit_note</span>
            </div>
            <div>
              <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
                CQI Notes (Continuous Quality Improvement)
              </h2>
              <p className="text-sm text-on-surface-variant dark:text-surface-variant">
                Editable action items for next offering (Aug 2027)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddCqiItem}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg bg-surface-container-lowest/90 dark:bg-inverse-surface border border-outline-variant text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-primary-fixed/30 transition-all duration-200 active:scale-95 self-start sm:self-auto no-print"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Action Item</span>
          </button>
        </div>

        <ul className="space-y-2.5">
          {cqiItems.map((item) => {
            const isEditing = editingCqiId === item.id;
            return (
              <li
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-lowest/70 dark:bg-inverse-surface/70 border border-outline-variant/40"
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => handleToggleCqi(item.id)}
                  className="mt-1 w-4 h-4 rounded text-primary-container border-outline focus:ring-primary-container"
                />
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <input
                      autoFocus
                      type="text"
                      value={item.text}
                      onChange={(e) => handleEditCqiText(item.id, e.target.value)}
                      onBlur={() => setEditingCqiId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setEditingCqiId(null);
                      }}
                      className="w-full text-sm text-on-surface dark:text-inverse-on-surface bg-surface-container-lowest dark:bg-inverse-surface px-2 py-1 rounded border border-primary-container focus:outline-none"
                    />
                  ) : (
                    <p
                      onClick={() => setEditingCqiId(item.id)}
                      className={`text-sm text-on-surface dark:text-inverse-on-surface cursor-text rounded px-1 -mx-1 hover:bg-surface-container-low/70 ${
                        item.completed ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {item.text}
                    </p>
                  )}
                  <span className="text-xs text-on-surface-variant dark:text-surface-variant">
                    {item.meta}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
