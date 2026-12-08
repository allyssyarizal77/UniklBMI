import React, { useState } from 'react';
import {
  BlockType,
  Course,
  Language,
  MaterialBlock,
  OutlineSection,
  StudioVersionSnapshot,
} from '../types';

interface MaterialStudioScreenProps {
  course: Course;
  language: Language;
  sections: OutlineSection[];
  versions: StudioVersionSnapshot[];
  selectedVersionId: string;
  onUpdateSections: (sections: OutlineSection[]) => void;
  onSelectVersion: (versionId: string) => void;
  onAddQuestionsToQuiz: (
    questions: Array<{
      type: 'MCQ' | 'NUM';
      bloom: string;
      difficulty: 'Easy' | 'Med' | 'Hard';
      clo: string;
      marks: number;
      category: string;
      prompt: string;
      options?: string[];
      correctOptionIndex?: number;
      correctAnswer?: number;
      unit?: string;
    }>
  ) => void;
  onLogAiActivity: (action: string, target: string, status: 'Needs Review' | 'Applied') => void;
  onShowToast: (msg: string) => void;
  onBackToDashboard: () => void;
}

export const MaterialStudioScreen: React.FC<MaterialStudioScreenProps> = ({
  course,
  language,
  sections,
  versions,
  selectedVersionId,
  onUpdateSections,
  onSelectVersion,
  onAddQuestionsToQuiz,
  onLogAiActivity,
  onShowToast,
  onBackToDashboard,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>('sec-2');
  const [alignedClos, setAlignedClos] = useState<string[]>(['CLO2', 'CLO3']);
  const [copilotMode, setCopilotMode] = useState<'Sources-only' | 'Guided Syllabus'>('Sources-only');
  const [checkedSources, setCheckedSources] = useState<string[]>(['Ch3_Thevenin.pdf']);
  const [saveLabel, setSaveLabel] = useState<string>('Saved just now');
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [addBlockMenuOpen, setAddBlockMenuOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [modulePublished, setModulePublished] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeSection = sections.find((s) => s.id === activeSectionId) || sections[0];

  const markSaved = () => {
    setSaveLabel('Saving...');
    setTimeout(() => setSaveLabel('Saved just now'), 350);
  };

  const hasUnreviewed = sections.some((s) =>
    s.blocks.some((b) => b.status === 'ai-unreviewed')
  );

  const handleUpdateBlock = (blockId: string, patch: Partial<MaterialBlock>) => {
    const updated = sections.map((sec) => {
      if (sec.id !== activeSection.id) return sec;
      const newBlocks = sec.blocks.map((blk) =>
        blk.id === blockId ? { ...blk, ...patch } : blk
      );
      const stillHasUnreviewed = newBlocks.some((b) => b.status === 'ai-unreviewed');
      return {
        ...sec,
        status: stillHasUnreviewed ? ('ai-unreviewed' as const) : ('published' as const),
        blocks: newBlocks,
      };
    });
    onUpdateSections(updated);
    markSaved();
  };

  const handleDeleteBlock = (blockId: string) => {
    const updated = sections.map((sec) => {
      if (sec.id !== activeSection.id) return sec;
      return { ...sec, blocks: sec.blocks.filter((b) => b.id !== blockId) };
    });
    onUpdateSections(updated);
    markSaved();
  };

  const handleAddBlock = (type: BlockType) => {
    const id = `blk-${Date.now()}`;
    const newBlock: MaterialBlock =
      type === 'equation'
        ? {
            id,
            type: 'equation',
            title: 'LaTeX Equation Block',
            body: 'Norton equivalent current and resistance relationship:',
            equation: 'I_N = V_th / R_th,     R_N = R_th',
            badge: 'KaTeX',
            status: 'draft',
          }
        : type === 'callout'
          ? {
              id,
              type: 'callout',
              title: 'SI Unit & Practical Reference',
              body: 'Verify multimeter input impedance (≥ 10 MΩ) before measuring open-circuit V_oc across kΩ-range networks.',
              status: 'draft',
            }
          : type === 'example'
            ? {
                id,
                type: 'example',
                title: 'Worked Example: Load Matching',
                body: 'For V_th = 12 V and R_th = 4.7 kΩ, maximum power transfer occurs when R_L = 4.7 kΩ, giving P_max = 7.66 mW.',
                equation: 'P_max = V_th² / (4 · R_th)',
                status: 'draft',
              }
            : {
                id,
                type: 'heading',
                title: '## Circuit Reduction Note',
                body: 'Always label terminals A and B clearly before removing the load branch and shorting independent voltage sources.',
                status: 'draft',
              };

    const updated = sections.map((sec) =>
      sec.id === activeSection.id
        ? { ...sec, blocks: [...sec.blocks, newBlock] }
        : sec
    );
    onUpdateSections(updated);
    setAddBlockMenuOpen(false);
    setEditingBlockId(id);
    markSaved();
  };

  const handleToggleClo = (clo: string) => {
    setAlignedClos((prev) =>
      prev.includes(clo) ? (prev.length > 1 ? prev.filter((c) => c !== clo) : prev) : [...prev, clo]
    );
  };

  const handleToggleSource = (src: string) => {
    setCheckedSources((prev) =>
      prev.includes(src) ? prev.filter((s) => s !== src) : [...prev, src]
    );
  };

  const handlePublishModule = () => {
    const updated = sections.map((sec) => ({
      ...sec,
      status: 'published' as const,
      blocks: sec.blocks.map((b) => ({
        ...b,
        status: 'published' as const,
        badge: b.badge === 'AI draft – unreviewed ✨' ? undefined : b.badge,
      })),
    }));
    onUpdateSections(updated);
    setModulePublished(true);
    onShowToast('Week 3: Thevenin & Norton published to students.');
  };

  const handleAiGenerateNotes = async () => {
    setAiLoading('notes');
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          topic: 'Week 3: Thevenin & Norton',
          sectionTitle: activeSection.label,
          language,
          level: course.programme.includes('Diploma') ? 'Diploma' : 'Degree',
          sources: checkedSources,
          clos: alignedClos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate notes.');
      }

      const generatedBlocks: MaterialBlock[] = (data.blocks || []).map(
        (b: { type?: string; title?: string; body?: string; equation?: string }, idx: number) => ({
          id: `ai-blk-${Date.now()}-${idx}`,
          type:
            b.type === 'equation'
              ? 'equation'
              : b.type === 'callout'
                ? 'callout'
                : 'heading',
          title: b.title || 'AI Generated Note',
          body: b.body || '',
          equation: b.equation,
          badge: b.type === 'equation' ? 'KaTeX' : 'AI draft – unreviewed ✨',
          status: 'ai-unreviewed',
        })
      );

      if (generatedBlocks.length > 0) {
        const updated = sections.map((sec) =>
          sec.id === activeSection.id
            ? {
                ...sec,
                status: 'ai-unreviewed' as const,
                blocks: [...sec.blocks, ...generatedBlocks],
              }
            : sec
        );
        onUpdateSections(updated);
        onLogAiActivity(
          `Generated notes (${activeSection.label})`,
          `${course.title} • Wk 3`,
          'Needs Review'
        );
        onShowToast(`Added ${generatedBlocks.length} AI-drafted blocks to ${activeSection.label}.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI generation failed.';
      setAiError(msg);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiGenerateExamples = async () => {
    setAiLoading('examples');
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-examples', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          topic: 'Week 3: Thevenin & Norton',
          language,
          level: course.programme.includes('Diploma') ? 'Diploma' : 'Degree',
          sources: checkedSources,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate examples.');
      }

      const exampleBlocks: MaterialBlock[] = (data.examples || []).map(
        (ex: { title?: string; body?: string; equation?: string }, idx: number) => ({
          id: `ai-ex-${Date.now()}-${idx}`,
          type: 'example',
          title: ex.title || `Worked Example ${idx + 1}`,
          body: ex.body || '',
          equation: ex.equation,
          badge: 'AI draft – unreviewed ✨',
          status: 'ai-unreviewed',
        })
      );

      if (exampleBlocks.length > 0) {
        const updated = sections.map((sec) =>
          sec.id === 'sec-3'
            ? {
                ...sec,
                status: 'ai-unreviewed' as const,
                blocks: [...sec.blocks, ...exampleBlocks],
              }
            : sec
        );
        onUpdateSections(updated);
        setActiveSectionId('sec-3');
        onLogAiActivity('Added 3 worked examples', `${course.title} • 3 Examples`, 'Needs Review');
        onShowToast(`Generated ${exampleBlocks.length} worked examples in Section 3.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI generation failed.';
      setAiError(msg);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiMakeQuestions = async () => {
    setAiLoading('questions');
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          topic: 'Week 3: Thevenin & Norton',
          count: 5,
          language,
          clos: alignedClos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate check questions.');
      }

      const qs = data.questions || [];
      if (qs.length > 0) {
        const qBlocks: MaterialBlock[] = qs.map(
          (
            q: {
              type?: string;
              clo?: string;
              difficulty?: string;
              prompt?: string;
              options?: string[];
              correctAnswer?: number;
              unit?: string;
            },
            idx: number
          ) => ({
            id: `ai-qblk-${Date.now()}-${idx}`,
            type: 'check-question',
            title: `Check Q${idx + 1} (${q.type || 'MCQ'} • ${q.clo || 'CLO2'} • ${q.difficulty || 'Med'})`,
            body: `${q.prompt}${
              q.options && q.options.length > 0 ? '\n' + q.options.join('  |  ') : ''
            }${q.correctAnswer !== undefined ? `\nKey: ${q.correctAnswer} ${q.unit || ''}` : ''}`,
            badge: 'AI draft – unreviewed ✨',
            status: 'ai-unreviewed',
          })
        );

        const updated = sections.map((sec) =>
          sec.id === 'sec-4'
            ? { ...sec, status: 'ai-unreviewed' as const, blocks: [...sec.blocks, ...qBlocks] }
            : sec
        );
        onUpdateSections(updated);
        onAddQuestionsToQuiz(qs);
        setActiveSectionId('sec-4');
        onLogAiActivity(
          `Created ${qs.length} Check Questions`,
          'Week 3 Check Qs & Quiz Builder',
          'Needs Review'
        );
        onShowToast(`Generated ${qs.length} questions in Check Qs & synced to Quiz Builder.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI question generation failed.';
      setAiError(msg);
    } finally {
      setAiLoading(null);
    }
  };

  return (
    <div className="p-4 lg:p-6 flex flex-col gap-4 max-w-[1600px] w-full mx-auto">
      {/* Studio Top Header */}
      <section className="glass-panel rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-base font-semibold">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors"
            >
              {course.title}
            </button>
            <span className="text-outline">/</span>
            <span className="text-primary dark:text-inverse-primary font-semibold">
              Week 3: Thevenin &amp; Norton
            </span>
          </nav>
          {modulePublished || !hasUnreviewed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-published/15 text-status-published text-xs font-medium border border-status-published/30">
              <span>✔ Published &amp; Reviewed</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning/15 text-status-ai-unreviewed text-xs font-medium border border-warning/30">
              <span>AI draft – unreviewed ✨</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-elevated text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-surface-container-lowest transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={handlePublishModule}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary-container text-on-primary text-sm font-medium hover:bg-primary shadow-sm transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">publish</span>
            <span>Publish</span>
          </button>
        </div>
      </section>

      {/* Sub-bar: CLO Tags, Language, Level */}
      <section className="glass-panel rounded-xl px-5 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant mr-1">
            Aligned Outcomes:
          </span>
          {['CLO1', 'CLO2', 'CLO3'].map((clo) => {
            const active = alignedClos.includes(clo);
            return (
              <button
                key={clo}
                type="button"
                onClick={() => handleToggleClo(clo)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? 'bg-primary-fixed/70 dark:bg-primary-container/60 text-on-primary-fixed-variant dark:text-inverse-primary'
                    : 'bg-surface-container/70 dark:bg-inverse-surface/60 text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>{clo} {active ? '✓' : '+'}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-on-surface-variant dark:text-surface-variant">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">language</span>
            <span>
              Language: <strong className="text-on-surface dark:text-inverse-on-surface font-semibold">{language}</strong>
            </span>
          </div>
          <span className="text-outline-variant">|</span>
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">school</span>
            <span>
              Level:{' '}
              <strong className="text-on-surface dark:text-inverse-on-surface font-semibold">
                {course.programme.includes('Diploma') ? 'Diploma' : 'B.EngTech'}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* 3-Pane Glassmorphic Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-start">
        {/* Left Pane: Outline (3 cols) */}
        <aside className="lg:col-span-3 glass-panel rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-outline-variant/40 dark:border-outline/30">
            <h2 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
              Outline
            </h2>
            <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant tabular-nums">
              {sections.length} sections
            </span>
          </div>

          <ul className="flex flex-col gap-1.5">
            {sections.map((sec) => {
              const isSelected = sec.id === activeSection.id;
              const dotColor =
                sec.status === 'published'
                  ? 'bg-status-published'
                  : sec.status === 'ai-unreviewed'
                    ? 'bg-status-ai-unreviewed'
                    : 'bg-status-draft';

              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => setActiveSectionId(sec.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-primary-fixed/60 dark:bg-primary-container/40 text-primary dark:text-inverse-primary font-semibold border-l-2 border-primary-container'
                        : 'text-on-surface-variant dark:text-surface-variant hover:bg-surface-container-lowest/70 dark:hover:bg-inverse-surface/60 hover:text-on-surface'
                    }`}
                  >
                    <span>{sec.label}</span>
                    <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Center Pane: Block Editor (6 cols) */}
        <section className="lg:col-span-6 glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-4 min-h-[540px]">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40 dark:border-outline/30">
            <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant uppercase tracking-wider">
              Block Editor • {activeSection.label}
            </span>
            <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              <span className="material-symbols-outlined text-[16px]">cloud_done</span>
              <span>{saveLabel}</span>
            </div>
          </div>

          {activeSection.blocks.map((block) => {
            const isEditing = editingBlockId === block.id;

            if (block.type === 'equation') {
              return (
                <div
                  key={block.id}
                  className="bg-surface-container-lowest/90 dark:bg-inverse-surface/80 rounded-xl p-4 border border-outline-variant/60 dark:border-outline/40 space-y-2.5 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">functions</span>
                      <span>{block.title}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-primary-container dark:text-inverse-primary">
                        {block.badge || 'KaTeX'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingBlockId(isEditing ? null : block.id)}
                        className="text-xs text-on-surface-variant hover:text-primary dark:hover:text-inverse-primary"
                      >
                        {isEditing ? 'Done' : 'Edit'}
                      </button>
                    </div>
                  </div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={block.equation || ''}
                      onChange={(e) => handleUpdateBlock(block.id, { equation: e.target.value })}
                      className="w-full rounded-lg bg-surface-container-low dark:bg-surface-container-high/15 px-3 py-2 font-mono text-sm text-primary dark:text-inverse-primary border border-primary-container/50 focus:outline-none"
                    />
                  ) : (
                    <div className="bg-surface-container-low dark:bg-surface-container-high/10 rounded-lg px-4 py-3 text-center border border-outline-variant/40">
                      <code className="font-mono text-sm text-primary dark:text-inverse-primary font-medium tracking-wide">
                        {block.equation || block.body}
                      </code>
                    </div>
                  )}
                </div>
              );
            }

            if (block.type === 'callout') {
              return (
                <div
                  key={block.id}
                  className="rounded-xl p-4 bg-secondary-container/30 dark:bg-secondary/20 border border-secondary/30 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="material-symbols-outlined text-secondary dark:text-secondary-fixed-dim text-[22px] mt-0.5 shrink-0">
                      electric_bolt
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-on-secondary-container dark:text-secondary-fixed-dim font-semibold mb-0.5">
                        {block.title}
                      </div>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={block.body}
                          onChange={(e) => handleUpdateBlock(block.id, { body: e.target.value })}
                          className="w-full rounded-lg bg-surface-container-lowest dark:bg-inverse-surface p-2 text-sm text-on-surface dark:text-inverse-on-surface border border-secondary/40 focus:outline-none"
                        />
                      ) : (
                        <p className="text-sm text-on-secondary-fixed dark:text-inverse-on-surface">
                          {block.body}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingBlockId(isEditing ? null : block.id)}
                    className="text-xs font-medium text-secondary dark:text-secondary-fixed-dim hover:underline shrink-0"
                  >
                    {isEditing ? 'Done' : 'Edit'}
                  </button>
                </div>
              );
            }

            return (
              <div
                key={block.id}
                className={`glass-elevated rounded-xl p-4 border shadow-sm space-y-2 ${
                  block.status === 'ai-unreviewed'
                    ? 'border-warning/35'
                    : 'border-outline-variant/50 dark:border-outline/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {isEditing ? (
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                      className="flex-1 min-w-[200px] rounded-lg bg-surface-container-low dark:bg-inverse-surface px-2.5 py-1 text-lg font-semibold text-on-surface dark:text-inverse-on-surface border border-primary-container/50 focus:outline-none"
                    />
                  ) : (
                    <h3 className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface">
                      {block.title}
                    </h3>
                  )}

                  <div className="flex items-center gap-2">
                    {block.status === 'ai-unreviewed' && (
                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateBlock(block.id, {
                            status: 'reviewed',
                            badge: undefined,
                          });
                          onShowToast('Block marked as lecturer-reviewed.');
                        }}
                        title="Click to approve AI draft"
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning/15 text-status-ai-unreviewed text-xs font-medium hover:bg-status-published/15 hover:text-status-published transition-colors"
                      >
                        {block.badge || 'AI draft – unreviewed ✨'} • Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingBlockId(isEditing ? null : block.id)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-primary dark:hover:text-inverse-primary"
                      title="Edit block"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {isEditing ? 'check' : 'edit'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlock(block.id)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-danger"
                      title="Remove block"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <textarea
                    rows={3}
                    value={block.body}
                    onChange={(e) => handleUpdateBlock(block.id, { body: e.target.value })}
                    className="w-full rounded-lg bg-surface-container-low dark:bg-inverse-surface p-2.5 text-sm text-on-surface dark:text-inverse-on-surface border border-primary-container/50 focus:outline-none"
                  />
                ) : (
                  <p className="text-sm text-on-surface-variant dark:text-surface-variant leading-relaxed whitespace-pre-line">
                    {block.body}
                  </p>
                )}

                {block.equation && (
                  <div className="bg-surface-container-low dark:bg-surface-container-high/10 rounded-lg px-3 py-2 border border-outline-variant/40">
                    <code className="font-mono text-xs text-primary dark:text-inverse-primary">
                      {block.equation}
                    </code>
                  </div>
                )}
              </div>
            );
          })}

          {/* + Add block button */}
          <div className="mt-auto relative">
            <button
              type="button"
              onClick={() => setAddBlockMenuOpen((prev) => !prev)}
              className="w-full py-3 rounded-xl border border-dashed border-outline-variant dark:border-outline/50 hover:border-primary-container hover:bg-surface-container-lowest/70 dark:hover:bg-inverse-surface/60 text-primary-container dark:text-inverse-primary text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>+ Add block</span>
            </button>

            {addBlockMenuOpen && (
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 p-2 rounded-xl glass-elevated shadow-md">
                <button
                  type="button"
                  onClick={() => handleAddBlock('heading')}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/40 text-left"
                >
                  Heading &amp; Text
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('equation')}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/40 text-left"
                >
                  LaTeX Equation
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('callout')}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/40 text-left"
                >
                  SI Unit Callout
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBlock('example')}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/40 text-left"
                >
                  Worked Example
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Pane: AI Co-pilot (3 cols) */}
        <aside className="lg:col-span-3 glass-elevated rounded-xl p-4 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/40 dark:border-outline/30">
            <h2 className="text-base font-semibold text-primary dark:text-inverse-primary flex items-center gap-1.5">
              <span>✨ AI Co-pilot</span>
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                aiLoading
                  ? 'bg-warning/15 text-status-ai-unreviewed'
                  : 'bg-secondary-container/60 dark:bg-secondary/30 text-on-secondary-container dark:text-secondary-fixed-dim'
              }`}
            >
              {aiLoading ? 'Working...' : 'Ready'}
            </span>
          </div>

          {/* Mode Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              Mode
            </label>
            <button
              type="button"
              onClick={() =>
                setCopilotMode((prev) =>
                  prev === 'Sources-only' ? 'Guided Syllabus' : 'Sources-only'
                )
              }
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 dark:border-outline/40 hover:border-primary-container transition-colors"
            >
              <span className="text-sm font-medium text-on-surface dark:text-inverse-on-surface">
                {copilotMode}
              </span>
              <span className="material-symbols-outlined text-[18px] text-secondary">
                verified_user
              </span>
            </button>
          </div>

          {/* Sources Checked */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              Sources checked
            </label>
            {['Ch3_Thevenin.pdf', 'Lab03_Thevenin_Sim.pdf'].map((src, index) => (
              <label
                key={src}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/50 dark:border-outline/30 cursor-pointer hover:border-primary-container/50 transition-colors ${
                  index === 1 && !checkedSources.includes(src) ? 'opacity-75' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={checkedSources.includes(src)}
                  onChange={() => handleToggleSource(src)}
                  className="rounded text-primary-container focus:ring-primary-container w-4 h-4"
                />
                <span className="material-symbols-outlined text-[18px] text-danger shrink-0">
                  picture_as_pdf
                </span>
                <span className="text-sm text-on-surface dark:text-inverse-on-surface truncate">
                  {src}
                </span>
              </label>
            ))}
          </div>

          {aiError && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs leading-relaxed">
              {aiError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              Quick Actions
            </label>
            <button
              type="button"
              disabled={aiLoading !== null}
              onClick={handleAiGenerateNotes}
              className="w-full py-2.5 px-3 rounded-xl bg-secondary text-on-secondary text-sm font-medium flex items-center justify-center gap-2 hover:bg-on-secondary-container transition-all duration-200 active:scale-95 shadow-sm disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span>{aiLoading === 'notes' ? 'Generating notes...' : 'Generate notes'}</span>
            </button>
            <button
              type="button"
              disabled={aiLoading !== null}
              onClick={handleAiGenerateExamples}
              className="w-full py-2.5 px-3 rounded-xl glass-panel text-primary-container dark:text-inverse-primary text-sm font-medium flex items-center justify-center gap-2 hover:bg-surface-container-lowest dark:hover:bg-inverse-surface transition-all duration-200 active:scale-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">playlist_add</span>
              <span>{aiLoading === 'examples' ? 'Adding examples...' : 'Add 3 examples'}</span>
            </button>
            <button
              type="button"
              disabled={aiLoading !== null}
              onClick={handleAiMakeQuestions}
              className="w-full py-2.5 px-3 rounded-xl glass-panel text-primary-container dark:text-inverse-primary text-sm font-medium flex items-center justify-center gap-2 hover:bg-surface-container-lowest dark:hover:bg-inverse-surface transition-all duration-200 active:scale-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">quiz</span>
              <span>{aiLoading === 'questions' ? 'Creating 5 Qs...' : 'Make 5 Qs'}</span>
            </button>
          </div>

          {/* History Dropdown */}
          <div className="pt-2 border-t border-outline-variant/40 dark:border-outline/30 flex flex-col gap-1.5">
            <label
              htmlFor="ai-history"
              className="text-xs font-medium text-on-surface-variant dark:text-surface-variant"
            >
              History
            </label>
            <select
              id="ai-history"
              value={selectedVersionId}
              onChange={(e) => {
                onSelectVersion(e.target.value);
                onShowToast('Restored draft snapshot from version history.');
              }}
              className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 dark:border-outline/40 text-sm text-on-surface dark:text-inverse-on-surface px-3 py-2 focus:border-primary-container focus:ring-primary-container"
            >
              {versions.map((ver) => (
                <option key={ver.id} value={ver.id}>
                  {ver.label}
                </option>
              ))}
            </select>
          </div>
        </aside>
      </div>

      {/* Student Reading Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto glass-elevated rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <div>
                <span className="text-xs font-semibold text-secondary uppercase">
                  Student View Preview
                </span>
                <h3 className="text-xl font-bold text-primary dark:text-inverse-primary">
                  {course.title} — Week 3: Thevenin &amp; Norton
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-4">
              {sections.map((sec) => (
                <div key={sec.id} className="space-y-2">
                  <h4 className="text-sm font-semibold text-primary-container dark:text-inverse-primary">
                    {sec.label}
                  </h4>
                  {sec.blocks.map((blk) => (
                    <div
                      key={blk.id}
                      className="p-3.5 rounded-xl bg-surface-container-lowest/90 dark:bg-inverse-surface/80 border border-outline-variant/40 space-y-1.5"
                    >
                      <div className="font-semibold text-on-surface dark:text-inverse-on-surface">
                        {blk.title.replace(/^##\s*/, '')}
                      </div>
                      <p className="text-sm text-on-surface-variant dark:text-surface-variant whitespace-pre-line">
                        {blk.body}
                      </p>
                      {blk.equation && (
                        <div className="px-3 py-2 rounded-lg bg-surface-container-low dark:bg-surface-container-high/10 font-mono text-xs text-primary dark:text-inverse-primary">
                          {blk.equation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
