import React, { useState } from 'react';
import { QUESTION_BANK_TEMPLATES } from '../data/initialData';
import { Course, DifficultyLevel, Language, QuizQuestion, QuizSettings } from '../types';

interface QuizBuilderScreenProps {
  course: Course;
  language: Language;
  questions: QuizQuestion[];
  settings: QuizSettings;
  onUpdateQuestions: (qs: QuizQuestion[]) => void;
  onUpdateSettings: (s: QuizSettings) => void;
  onOpenStudentPortal: () => void;
  onShowToast: (msg: string) => void;
  onLogAiActivity: (action: string, target: string, status: 'Needs Review' | 'Applied') => void;
}

export const QuizBuilderScreen: React.FC<QuizBuilderScreenProps> = ({
  course,
  language,
  questions,
  settings,
  onUpdateQuestions,
  onUpdateSettings,
  onOpenStudentPortal,
  onShowToast,
  onLogAiActivity,
}) => {
  const [settingsExpanded, setSettingsExpanded] = useState(true);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [reviewingQuestion, setReviewingQuestion] = useState<QuizQuestion | null>(null);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [newQuestionOpen, setNewQuestionOpen] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQType, setNewQType] = useState<'MCQ' | 'NUM'>('MCQ');
  const [newQDifficulty, setNewQDifficulty] = useState<DifficultyLevel>('Med');
  const [newQClo, setNewQClo] = useState('CLO2');
  const [newQMarks, setNewQMarks] = useState(2);

  const easyCount = questions.filter((q) => q.difficulty === 'Easy').length;
  const medCount = questions.filter((q) => q.difficulty === 'Med').length;
  const hardCount = questions.filter((q) => q.difficulty === 'Hard').length;
  const clo2Count = questions.filter((q) => q.clo === 'CLO2').length;
  const clo3Count = questions.filter((q) => q.clo === 'CLO3').length;
  const totalMarks = questions.reduce((acc, q) => acc + q.marks, 0);

  const visibleQuestions = showAllQuestions ? questions : questions.slice(0, 3);

  const handleSwapQuestion = (targetId: string) => {
    const template =
      QUESTION_BANK_TEMPLATES[Math.floor(Math.random() * QUESTION_BANK_TEMPLATES.length)];
    const updated = questions.map((q) =>
      q.id === targetId
        ? {
            ...q,
            ...template,
            id: q.id,
            number: q.number,
            status: 'Reviewed' as const,
          }
        : q
    );
    onUpdateQuestions(updated);
    onShowToast(`Swapped #${questions.find((q) => q.id === targetId)?.number} from Question Bank.`);
  };

  const handleApproveReviewQuestion = (qId: string) => {
    const updated = questions.map((q) =>
      q.id === qId
        ? { ...q, status: 'Reviewed' as const, attentionNote: undefined }
        : q
    );
    onUpdateQuestions(updated);
    setReviewingQuestion(null);
    onShowToast('Tolerance (±1%) verified and question marked Reviewed.');
  };

  const handleSaveEditQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    onUpdateQuestions(
      questions.map((q) => (q.id === editingQuestion.id ? editingQuestion : q))
    );
    setEditingQuestion(null);
    onShowToast('Question updated.');
  };

  const handleAddFromBank = (tpl: Omit<QuizQuestion, 'id' | 'number'>) => {
    const nextNum = questions.length + 1;
    onUpdateQuestions([
      ...questions,
      {
        ...tpl,
        id: `q-bank-${Date.now()}`,
        number: nextNum,
      },
    ]);
    setBankModalOpen(false);
    setShowAllQuestions(true);
    onShowToast(`Added question #${nextNum} from Question Bank.`);
  };

  const handleGenerateWithAi = async () => {
    setGeneratingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          topic: 'Week 3: Thevenin, Norton & Transient Response',
          count: 1,
          language,
          clos: ['CLO2', 'CLO3'],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate question.');
      }
      const generated = data.questions?.[0];
      if (generated) {
        const nextNum = questions.length + 1;
        const newQ: QuizQuestion = {
          id: `q-ai-${Date.now()}`,
          number: nextNum,
          type: generated.type === 'NUM' ? 'NUM' : 'MCQ',
          bloom: generated.bloom || 'Apply',
          difficulty:
            generated.difficulty === 'Easy' || generated.difficulty === 'Hard'
              ? generated.difficulty
              : 'Med',
          clo: generated.clo || 'CLO2',
          marks: Number(generated.marks) || 2,
          status: 'Key needs attention',
          category: generated.category || 'Circuit Analysis',
          prompt: generated.prompt,
          options: generated.options,
          correctOptionIndex: generated.correctOptionIndex ?? 0,
          correctAnswer: generated.correctAnswer ?? 4.7,
          unit: generated.unit || 'kΩ',
          allowedUnits: ['kΩ', 'Ω', 'MΩ'],
          attentionNote:
            generated.toleranceNote ||
            'AI-generated question requires lecturer verification before publishing.',
        };
        onUpdateQuestions([...questions, newQ]);
        setShowAllQuestions(true);
        onLogAiActivity('Generated Quiz Question', `Quiz: W3 Check-in (#${nextNum})`, 'Needs Review');
        onShowToast(`Added AI-generated question #${nextNum} to Quiz: W3 Check-in.`);
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQPrompt.trim()) return;
    const nextNum = questions.length + 1;
    const created: QuizQuestion = {
      id: `q-custom-${Date.now()}`,
      number: nextNum,
      type: newQType,
      bloom: 'Apply',
      difficulty: newQDifficulty,
      clo: newQClo,
      marks: newQMarks,
      status: 'Reviewed',
      category: 'Circuit Analysis',
      prompt: newQPrompt.trim(),
      options:
        newQType === 'MCQ'
          ? ['A. 3.20 kΩ', 'B. 4.70 kΩ', 'C. 10.0 kΩ', 'D. 14.7 kΩ']
          : undefined,
      correctOptionIndex: newQType === 'MCQ' ? 0 : undefined,
      correctAnswer: newQType === 'NUM' ? 3.2 : undefined,
      unit: newQType === 'NUM' ? 'kΩ' : undefined,
      allowedUnits: newQType === 'NUM' ? ['kΩ', 'Ω', 'MΩ'] : undefined,
    };
    onUpdateQuestions([...questions, created]);
    setNewQPrompt('');
    setNewQuestionOpen(false);
    setShowAllQuestions(true);
    onShowToast(`Created question #${nextNum}.`);
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Quiz Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant dark:text-surface-variant text-xs font-medium mb-1">
            <span>My Courses</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>{course.code}</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-primary dark:text-inverse-primary font-semibold">
              Week 3 Assessment
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-on-surface dark:text-inverse-on-surface tracking-tight">
            Quiz: W3 Check-in
          </h1>
          <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-0.5 tabular-nums">
            {questions.length} Q • {settings.timeMinutes} min • {settings.attempts} attempts
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenStudentPortal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl glass-panel text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-surface-container-lowest dark:hover:bg-inverse-surface transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Quiz: W3 Check-in published to Section 01 & 02.')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-primary-container text-on-primary text-sm font-medium shadow-sm hover:bg-primary transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">publish</span>
            <span>Publish</span>
          </button>
        </div>
      </section>

      {/* Glassmorphic Blueprint Bar */}
      <section
        aria-label="Quiz Blueprint"
        className="glass-panel rounded-2xl p-4 md:px-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3 md:gap-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-primary-container dark:text-inverse-primary">
              tune
            </span>
            <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              Difficulty:
            </span>
            <span className="text-sm font-medium text-on-surface dark:text-inverse-on-surface tabular-nums">
              Easy {easyCount} | Med {medCount} | Hard {hardCount}
            </span>
          </div>
          <div className="hidden sm:block h-4 w-px bg-outline-variant/70" />
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-secondary dark:text-secondary-fixed-dim">
              target
            </span>
            <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
              Alignment:
            </span>
            <span className="text-sm font-medium text-on-surface dark:text-inverse-on-surface tabular-nums">
              CLO2: {clo2Count} | CLO3: {clo3Count}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary-fixed/50 dark:bg-primary-container/50 text-primary dark:text-inverse-primary text-sm font-medium tabular-nums">
          <span className="material-symbols-outlined text-[18px]">calculate</span>
          <span>Total: {totalMarks} marks</span>
        </div>
      </section>

      {aiError && (
        <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-sm">
          {aiError}
        </div>
      )}

      {/* Question List */}
      <section aria-label="Question List" className="space-y-4">
        {visibleQuestions.map((q) => {
          const needsAttention = q.status === 'Key needs attention';
          const isParam = q.type === 'NUM*';

          return (
            <article
              key={q.id}
              className={`glass-panel rounded-2xl p-4 md:p-6 transition-all duration-200 hover:shadow-md ${
                needsAttention ? 'border-l-4 border-l-status-ai-unreviewed' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                        isParam
                          ? 'bg-secondary-container/60 dark:bg-secondary/30 text-on-secondary-container dark:text-secondary-fixed-dim'
                          : 'bg-primary-fixed dark:bg-primary-container/60 text-primary dark:text-inverse-primary'
                      }`}
                    >
                      #{q.number} {q.type}
                    </span>

                    <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                      {q.parameterNote
                        ? q.parameterNote
                        : `${q.bloom} • ${q.difficulty} • ${q.clo} • ${q.marks}m`}
                    </span>

                    {needsAttention ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-ai-unreviewed/10 text-status-ai-unreviewed text-xs font-medium">
                        <span>⚠</span>
                        <span>Key needs attention</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-published/10 text-status-published text-xs font-medium">
                        <span>✔</span>
                        <span>Reviewed</span>
                      </span>
                    )}
                  </div>

                  <p className="text-base text-on-surface dark:text-inverse-on-surface font-medium leading-relaxed">
                    {q.prompt}
                  </p>

                  {q.attentionNote && (
                    <p className="text-xs font-medium text-status-ai-unreviewed">
                      {q.attentionNote}
                    </p>
                  )}

                  {q.options && q.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {q.options.map((opt, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-surface-container-low dark:bg-inverse-surface/70 text-on-surface-variant dark:text-surface-variant text-xs font-medium"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {needsAttention ? (
                    <button
                      type="button"
                      onClick={() => setReviewingQuestion(q)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-status-ai-unreviewed text-on-primary text-sm font-medium shadow-sm hover:opacity-90 transition-all duration-200 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">fact_check</span>
                      <span>Review</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingQuestion({ ...q })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 dark:border-outline/40 text-on-surface dark:text-inverse-on-surface text-sm font-medium hover:bg-surface-container-low transition-all duration-200 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwapQuestion(q.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 dark:border-outline/40 text-on-surface-variant dark:text-surface-variant text-sm font-medium hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
                        <span>Swap</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {questions.length > 3 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllQuestions((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-primary-container dark:text-inverse-primary hover:bg-primary-fixed/30 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">
                {showAllQuestions ? 'expand_less' : 'expand_more'}
              </span>
              <span>
                {showAllQuestions
                  ? 'Collapse to top 3 questions'
                  : `Show all ${questions.length} questions (Q4–Q${questions.length})`}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Action Bar */}
      <section aria-label="Add Questions" className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => setBankModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl glass-panel text-primary-container dark:text-inverse-primary text-sm font-medium hover:bg-surface-container-lowest dark:hover:bg-inverse-surface transition-all duration-200 active:scale-95"
        >
          <span>+ Add from bank</span>
        </button>
        <button
          type="button"
          disabled={generatingAi}
          onClick={handleGenerateWithAi}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-secondary text-on-secondary text-sm font-medium shadow-sm hover:opacity-95 transition-all duration-200 active:scale-95 disabled:opacity-60"
        >
          <span>✨</span>
          <span>{generatingAi ? 'Generating question...' : '+ Generate with AI'}</span>
        </button>
        <button
          type="button"
          onClick={() => setNewQuestionOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl glass-panel text-on-surface dark:text-inverse-on-surface text-sm font-medium hover:bg-surface-container-lowest dark:hover:bg-inverse-surface transition-all duration-200 active:scale-95"
        >
          <span>+ New question</span>
        </button>
      </section>

      {/* Bottom Collapsible Settings Glassmorphic Drawer */}
      <section aria-label="Quiz Settings" className="glass-overlay rounded-2xl overflow-hidden">
        <button
          type="button"
          aria-expanded={settingsExpanded}
          onClick={() => setSettingsExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-surface-container-lowest/50 dark:hover:bg-inverse-surface/40 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-primary-container dark:text-inverse-primary">
              settings
            </span>
            <span className="text-base font-semibold text-on-surface dark:text-inverse-on-surface">
              Settings
            </span>
          </div>
          <span
            className={`material-symbols-outlined text-[20px] text-on-surface-variant transition-transform duration-200 ${
              settingsExpanded ? '' : 'rotate-180'
            }`}
          >
            expand_less
          </span>
        </button>

        {settingsExpanded && (
          <div className="px-6 pb-6 pt-2 border-t border-outline-variant/40 dark:border-outline/30">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <button
                type="button"
                onClick={() => {
                  const nextTime =
                    settings.timeMinutes === 15 ? 20 : settings.timeMinutes === 20 ? 30 : 15;
                  onUpdateSettings({ ...settings, timeMinutes: nextTime });
                }}
                className="text-left p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40 hover:border-primary-container transition-colors"
              >
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Time
                </div>
                <div className="text-sm font-medium text-on-surface dark:text-inverse-on-surface mt-0.5 tabular-nums">
                  {settings.timeMinutes} min
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextAttempts = settings.attempts === 2 ? 3 : settings.attempts === 3 ? 1 : 2;
                  onUpdateSettings({ ...settings, attempts: nextAttempts });
                }}
                className="text-left p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40 hover:border-primary-container transition-colors"
              >
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Attempts
                </div>
                <div className="text-sm font-medium text-on-surface dark:text-inverse-on-surface mt-0.5 tabular-nums">
                  {settings.attempts}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, shuffle: !settings.shuffle })}
                className="text-left p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40 hover:border-primary-container transition-colors"
              >
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Shuffle
                </div>
                <div
                  className={`text-sm font-medium mt-0.5 ${
                    settings.shuffle ? 'text-status-published' : 'text-on-surface-variant'
                  }`}
                >
                  {settings.shuffle ? 'On' : 'Off'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    feedbackPolicy:
                      settings.feedbackPolicy === 'After close' ? 'Immediate' : 'After close',
                  })
                }
                className="text-left p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40 hover:border-primary-container transition-colors"
              >
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Feedback
                </div>
                <div className="text-sm font-medium text-on-surface dark:text-inverse-on-surface mt-0.5">
                  {settings.feedbackPolicy}
                </div>
              </button>

              <div className="p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40">
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Window
                </div>
                <div className="text-sm font-medium text-on-surface dark:text-inverse-on-surface mt-0.5">
                  {settings.windowLabel}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-container-lowest/80 dark:bg-inverse-surface/70 border border-outline-variant/40">
                <div className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                  Access
                </div>
                <div className="text-sm font-medium text-on-surface dark:text-inverse-on-surface mt-0.5">
                  {settings.accessScope}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Review Tolerance Modal (#2 NUM) */}
      {reviewingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg glass-elevated rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary dark:text-inverse-primary">
                Verify Answer Key &amp; Tolerance (#{reviewingQuestion.number})
              </h3>
              <button
                type="button"
                onClick={() => setReviewingQuestion(null)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-sm text-on-surface dark:text-inverse-on-surface">
              {reviewingQuestion.prompt}
            </p>
            <div className="p-4 rounded-xl bg-surface-container-low dark:bg-inverse-surface/70 border border-outline-variant/50 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Expected Key:</span>
                <span className="font-mono font-semibold text-primary dark:text-inverse-primary">
                  {reviewingQuestion.correctAnswer ?? 6.8} {reviewingQuestion.unit || 'kΩ'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Rounding Tolerance:</span>
                <span className="font-mono font-semibold text-status-ai-unreviewed">
                  ±1% (2 decimal places)
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewingQuestion(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container/60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApproveReviewQuestion(reviewingQuestion.id)}
                className="px-4 py-2 rounded-xl bg-status-published text-on-primary text-sm font-semibold hover:opacity-95"
              >
                Confirm &amp; Mark Reviewed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEditQuestion}
            className="w-full max-w-lg glass-elevated rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary dark:text-inverse-primary">
                Edit Question #{editingQuestion.number}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Prompt
                </label>
                <textarea
                  rows={3}
                  value={editingQuestion.prompt}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                  }
                  className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 p-3 text-sm text-on-surface dark:text-inverse-on-surface focus:outline-none focus:border-primary-container"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Difficulty
                  </label>
                  <select
                    value={editingQuestion.difficulty}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        difficulty: e.target.value as DifficultyLevel,
                      })
                    }
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2.5 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Med">Med</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    CLO
                  </label>
                  <select
                    value={editingQuestion.clo}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, clo: e.target.value })
                    }
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2.5 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  >
                    <option value="CLO1">CLO1</option>
                    <option value="CLO2">CLO2</option>
                    <option value="CLO3">CLO3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Marks
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editingQuestion.marks}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        marks: Math.max(1, Number(e.target.value)),
                      })
                    }
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2.5 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add from Bank Modal */}
      {bankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl glass-elevated rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary dark:text-inverse-primary">
                Add from Programme Question Bank
              </h3>
              <button
                type="button"
                onClick={() => setBankModalOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {QUESTION_BANK_TEMPLATES.map((tpl, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface-container-lowest/90 dark:bg-inverse-surface/70 border border-outline-variant/50 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-primary dark:text-inverse-primary">
                      {tpl.type} • {tpl.difficulty} • {tpl.clo} • {tpl.marks}m
                    </div>
                    <p className="text-sm text-on-surface dark:text-inverse-on-surface">
                      {tpl.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddFromBank(tpl)}
                    className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-xs font-semibold shrink-0 hover:bg-primary"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* New Question Modal */}
      {newQuestionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateCustomQuestion}
            className="w-full max-w-lg glass-elevated rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary dark:text-inverse-primary">
                Create Custom Question
              </h3>
              <button
                type="button"
                onClick={() => setNewQuestionOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Question Prompt
                </label>
                <textarea
                  required
                  rows={3}
                  value={newQPrompt}
                  onChange={(e) => setNewQPrompt(e.target.value)}
                  placeholder="Enter engineering problem statement..."
                  className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 p-3 text-sm text-on-surface dark:text-inverse-on-surface focus:outline-none focus:border-primary-container"
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Type
                  </label>
                  <select
                    value={newQType}
                    onChange={(e) => setNewQType(e.target.value as 'MCQ' | 'NUM')}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  >
                    <option value="MCQ">MCQ</option>
                    <option value="NUM">NUM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Difficulty
                  </label>
                  <select
                    value={newQDifficulty}
                    onChange={(e) => setNewQDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Med">Med</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    CLO
                  </label>
                  <select
                    value={newQClo}
                    onChange={(e) => setNewQClo(e.target.value)}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  >
                    <option value="CLO2">CLO2</option>
                    <option value="CLO3">CLO3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">
                    Marks
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newQMarks}
                    onChange={(e) => setNewQMarks(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-2 py-2 text-sm text-on-surface dark:text-inverse-on-surface"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewQuestionOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary"
              >
                Add Question
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
