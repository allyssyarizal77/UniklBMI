import React, { useEffect, useState } from 'react';
import { QuizQuestion, QuizSettings } from '../types';
import { TheveninSchematicImage } from './ResilientMedia';

interface StudentQuizPortalScreenProps {
  questions: QuizQuestion[];
  settings: QuizSettings;
  onExitPortal: () => void;
}

interface AnswerState {
  numericValue: string;
  unit: string;
  selectedOptionIndex: number | null;
}

export const StudentQuizPortalScreen: React.FC<StudentQuizPortalScreenProps> = ({
  questions,
  settings,
  onExitPortal,
}) => {
  // Default to Question 3 (index 2) with Q1 & Q2 pre-answered so initial view matches the Stitch screen
  const [currentIndex, setCurrentIndex] = useState<number>(Math.min(2, questions.length - 1));
  const [secondsLeft, setSecondsLeft] = useState<number>(12 * 60 + 43);
  const [flaggedMap, setFlaggedMap] = useState<Record<string, boolean>>({});
  const [autosaveStatus, setAutosaveStatus] = useState<string>('Saved 10:42');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    total: number;
    percent: number;
    clo2Score: number;
    clo2Total: number;
    clo3Score: number;
    clo3Total: number;
  } | null>(null);

  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() => {
    const initial: Record<string, AnswerState> = {};
    if (questions[0]) {
      initial[questions[0].id] = {
        numericValue: '',
        unit: questions[0].unit || 'kΩ',
        selectedOptionIndex: 0,
      };
    }
    if (questions[1]) {
      initial[questions[1].id] = {
        numericValue: '6.80',
        unit: questions[1].unit || 'kΩ',
        selectedOptionIndex: null,
      };
    }
    return initial;
  });

  useEffect(() => {
    if (submittedResult) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [submittedResult]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timerFormatted = `${mins}:${secs}`;

  const currentQuestion = questions[currentIndex] || questions[0];
  const currentAnswer = answers[currentQuestion.id] || {
    numericValue: '',
    unit: currentQuestion.unit || 'kΩ',
    selectedOptionIndex: null,
  };
  const isFlagged = !!flaggedMap[currentQuestion.id];

  const triggerAutosave = () => {
    setAutosaveStatus('Saving...');
    setTimeout(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setAutosaveStatus(`Saved ${hh}:${mm}`);
    }, 350);
  };

  const updateAnswer = (patch: Partial<AnswerState>) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] || {
          numericValue: '',
          unit: currentQuestion.unit || 'kΩ',
          selectedOptionIndex: null,
        }),
        ...patch,
      },
    }));
    triggerAutosave();
  };

  const isQuestionAnswered = (q: QuizQuestion) => {
    const ans = answers[q.id];
    if (!ans) return false;
    if (q.type === 'MCQ') return ans.selectedOptionIndex !== null;
    return ans.numericValue.trim() !== '';
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    let total = 0;
    let clo2Score = 0;
    let clo2Total = 0;
    let clo3Score = 0;
    let clo3Total = 0;

    questions.forEach((q) => {
      total += q.marks;
      if (q.clo === 'CLO2') clo2Total += q.marks;
      if (q.clo === 'CLO3') clo3Total += q.marks;

      const ans = answers[q.id];
      let earned = 0;
      if (ans) {
        if (q.type === 'MCQ' && ans.selectedOptionIndex === (q.correctOptionIndex ?? 0)) {
          earned = q.marks;
        } else if (q.type !== 'MCQ' && ans.numericValue.trim() !== '') {
          const val = Number(ans.numericValue);
          const expected = q.correctAnswer ?? 3.2;
          if (!Number.isNaN(val) && Math.abs(val - expected) <= Math.max(0.1, expected * 0.05)) {
            earned = q.marks;
          }
        }
      }
      score += earned;
      if (q.clo === 'CLO2') clo2Score += earned;
      if (q.clo === 'CLO3') clo3Score += earned;
    });

    setSubmittedResult({
      score,
      total,
      percent: total > 0 ? Math.round((score / total) * 100) : 0,
      clo2Score,
      clo2Total,
      clo3Score,
      clo3Total,
    });
  };

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-outline-variant/40">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 py-2.5 lg:py-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">bolt</span>
                </div>
                <div className="min-w-0">
                  <h1 className="text-base font-semibold text-primary dark:text-inverse-primary truncate">
                    W3 Check-in
                  </h1>
                  <p className="text-xs font-medium text-on-surface-variant dark:text-surface-variant truncate">
                    UniKL BMI • TeachStudio
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 lg:hidden">
                <div
                  aria-label="Time remaining"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container/50 border border-secondary/20 text-on-secondary-container shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary">timer</span>
                  <span className="font-mono text-xs font-semibold text-secondary tracking-tight tabular-nums">
                    {timerFormatted}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onExitPortal}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-surface-container-lowest border border-outline-variant/60 text-on-surface-variant"
                >
                  Exit
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="flex-1 lg:max-w-md">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant tabular-nums">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="text-xs font-semibold text-primary dark:text-inverse-primary tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 lg:h-2 bg-surface-container-high dark:bg-inverse-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <div
                aria-label="Time remaining"
                className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-secondary-container/50 border border-secondary/20 text-on-secondary-container shrink-0"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">timer</span>
                <span className="font-mono text-sm font-semibold text-secondary tracking-tight tabular-nums">
                  {timerFormatted}
                </span>
              </div>
              <button
                type="button"
                onClick={onExitPortal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-lowest/90 dark:bg-inverse-surface border border-outline-variant/60 text-xs font-semibold text-on-surface-variant dark:text-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Exit Preview</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-6 py-4 lg:py-6 pb-28 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* Left 8 cols: Question Card */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <section className="glass-panel rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed/60 dark:bg-primary-container/50 text-on-primary-fixed-variant dark:text-inverse-primary text-xs font-medium">
                  <span className="material-symbols-outlined text-[14px]">calculate</span>
                  {currentQuestion.category}
                </span>
                <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant tabular-nums">
                  {currentQuestion.marks} {currentQuestion.marks === 1 ? 'Mark' : 'Marks'} • {currentQuestion.clo}
                </span>
              </div>

              <p className="text-base text-on-surface dark:text-inverse-on-surface leading-relaxed font-medium">
                {currentQuestion.prompt}
              </p>

              {/* Diagram Card if present */}
              {currentQuestion.hasDiagram && (
                <div className="rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant/60 p-2 lg:p-4">
                  <TheveninSchematicImage src={currentQuestion.diagramUrl} />
                </div>
              )}

              {/* Answer Input */}
              {currentQuestion.type === 'MCQ' && currentQuestion.options ? (
                <div className="flex flex-col gap-2.5 pt-1">
                  <span className="text-sm font-medium text-on-surface dark:text-inverse-on-surface">
                    Select Your Answer
                  </span>
                  <div className="space-y-2">
                    {currentQuestion.options.map((opt, idx) => {
                      const selected = currentAnswer.selectedOptionIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => updateAnswer({ selectedOptionIndex: idx })}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center gap-3 ${
                            selected
                              ? 'bg-primary-fixed/50 dark:bg-primary-container/40 border-primary-container text-primary dark:text-inverse-primary shadow-xs'
                              : 'bg-surface-container-lowest/90 dark:bg-inverse-surface/70 border-outline-variant/60 text-on-surface dark:text-inverse-on-surface hover:border-primary-container/50'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              selected
                                ? 'border-primary-container bg-primary-container text-on-primary'
                                : 'border-outline-variant'
                            }`}
                          >
                            {selected && (
                              <span className="material-symbols-outlined text-[14px]">check</span>
                            )}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 pt-1">
                  <label
                    htmlFor="answer-input"
                    className="text-sm font-medium text-on-surface dark:text-inverse-on-surface"
                  >
                    Your Answer
                  </label>
                  <div className="flex items-stretch gap-2 max-w-md">
                    <div className="relative flex-1">
                      <input
                        id="answer-input"
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={currentAnswer.numericValue}
                        onChange={(e) => updateAnswer({ numericValue: e.target.value })}
                        placeholder="e.g. 3.20"
                        className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant text-on-surface dark:text-inverse-on-surface font-mono text-sm focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all"
                      />
                    </div>
                    <div className="relative w-28 shrink-0">
                      <select
                        aria-label="SI Unit"
                        value={currentAnswer.unit}
                        onChange={(e) => updateAnswer({ unit: e.target.value })}
                        className="w-full min-h-[48px] px-3 py-2 rounded-lg bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant text-on-surface dark:text-inverse-on-surface text-sm font-medium focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all cursor-pointer"
                      >
                        {(currentQuestion.allowedUnits || ['kΩ', 'Ω', 'MΩ']).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-on-surface-variant dark:text-surface-variant">
                    Enter numeric value rounded to 2 decimal places.
                  </p>
                </div>
              )}

              {/* Flag + Autosave row */}
              <div className="pt-3 border-t border-outline-variant/40 dark:border-outline/30 flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  aria-pressed={isFlagged}
                  onClick={() =>
                    setFlaggedMap((prev) => ({
                      ...prev,
                      [currentQuestion.id]: !prev[currentQuestion.id],
                    }))
                  }
                  className={`min-h-[44px] inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all active:scale-95 ${
                    isFlagged
                      ? 'bg-warning/15 text-warning border-warning/40'
                      : 'bg-surface-container-low/80 dark:bg-inverse-surface/70 hover:bg-surface-container border-outline-variant/50 text-on-surface-variant dark:text-surface-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isFlagged ? 'material-symbols-filled' : ''
                    }`}
                  >
                    flag
                  </span>
                  <span>{isFlagged ? 'Flagged for review' : 'Flag for review'}</span>
                </button>

                <div
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 text-status-published text-xs font-medium"
                >
                  <span className="material-symbols-outlined text-[16px]">cloud_done</span>
                  <span>{autosaveStatus}</span>
                </div>
              </div>
            </section>

            {/* Desktop Previous / Next Bar */}
            <div className="hidden lg:flex items-center justify-between gap-4 glass-panel rounded-xl px-6 py-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 text-primary dark:text-inverse-primary text-sm font-medium hover:bg-surface-container-low disabled:opacity-45 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                <span>Previous</span>
              </button>

              <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-medium hover:bg-primary transition-all active:scale-95 shadow-sm"
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-status-published text-on-primary text-sm font-medium hover:opacity-95 transition-all active:scale-95 shadow-sm"
                >
                  <span>Submit Quiz</span>
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                </button>
              )}
            </div>
          </div>

          {/* Right 4 cols: Question Navigator */}
          <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4 sticky top-24">
            <div className="glass-panel rounded-xl p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-primary dark:text-inverse-primary">
                    grid_view
                  </span>
                  <h2 className="text-base font-semibold text-primary dark:text-inverse-primary">
                    Question Navigator
                  </h2>
                </div>
                <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant tabular-nums">
                  {currentIndex + 1} / {questions.length}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const answered = isQuestionAnswered(q);
                  const flagged = !!flaggedMap[q.id];

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative min-h-[44px] rounded-lg text-sm font-medium transition-colors tabular-nums ${
                        isCurrent
                          ? 'bg-primary-container text-on-primary ring-2 ring-primary-container/30 shadow-sm'
                          : answered
                            ? 'bg-status-published/15 border border-status-published/40 text-status-published hover:bg-status-published/25'
                            : 'bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container-low'
                      }`}
                    >
                      {q.number}
                      {flagged && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-warning" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-outline-variant/40 dark:border-outline/30 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-on-surface-variant dark:text-surface-variant">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-status-published/20 border border-status-published/50 inline-block" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-primary-container inline-block" />
                  <span>Current</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-surface-container-lowest border border-outline-variant inline-block" />
                  <span>Unanswered</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="w-full py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors shadow-sm"
              >
                Submit Assessment ({settings.attempts} attempts max)
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 glass-elevated lg:hidden">
        <div className="max-w-xl mx-auto px-4 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="min-h-[44px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-surface-container-lowest/80 border border-outline-variant/60 text-primary text-sm font-medium disabled:opacity-45"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant/60 text-on-surface text-xs font-medium"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">grid_view</span>
            <span>
              Question Navigator ({currentIndex + 1}/{questions.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentIndex < questions.length - 1) {
                setCurrentIndex((i) => i + 1);
              } else {
                handleSubmitQuiz();
              }
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-medium shadow-sm"
          >
            <span>{currentIndex < questions.length - 1 ? 'Next' : 'Submit'}</span>
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </div>
      </nav>

      {/* Mobile Navigator Modal */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-on-surface/30 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass-elevated rounded-xl p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-primary dark:text-inverse-primary">
                Question Navigator
              </h2>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-surface-container text-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const answered = isQuestionAnswered(q);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setMobileNavOpen(false);
                    }}
                    className={`min-h-[44px] rounded-lg text-sm font-medium ${
                      isCurrent
                        ? 'bg-primary-container text-on-primary ring-2 ring-primary-container/30'
                        : answered
                          ? 'bg-status-published/15 border border-status-published/40 text-status-published'
                          : 'bg-surface-container-lowest border border-outline-variant/60 text-on-surface-variant'
                    }`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                handleSubmitQuiz();
              }}
              className="w-full py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold"
            >
              Submit Assessment
            </button>
          </div>
        </div>
      )}

      {/* Submission Result Modal */}
      {submittedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md glass-elevated rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-status-published/15 text-status-published flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">task_alt</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-on-surface dark:text-inverse-on-surface">
                  W3 Check-in Submitted
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Auto-graded against UniKL BMI OBE rubric
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low dark:bg-inverse-surface/70 border border-outline-variant/50 flex items-center justify-between">
              <span className="text-sm font-medium text-on-surface-variant">Total Score</span>
              <span className="text-2xl font-bold text-primary dark:text-inverse-primary font-mono tabular-nums">
                {submittedResult.score} / {submittedResult.total} ({submittedResult.percent}%)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-surface-container-lowest dark:bg-inverse-surface/60 border border-outline-variant/40">
                <div className="text-xs text-on-surface-variant">CLO2 Attainment</div>
                <div className="font-mono font-semibold text-on-surface dark:text-inverse-on-surface mt-0.5 tabular-nums">
                  {submittedResult.clo2Score} / {submittedResult.clo2Total} marks
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-lowest dark:bg-inverse-surface/60 border border-outline-variant/40">
                <div className="text-xs text-on-surface-variant">CLO3 Attainment</div>
                <div className="font-mono font-semibold text-on-surface dark:text-inverse-on-surface mt-0.5 tabular-nums">
                  {submittedResult.clo3Score} / {submittedResult.clo3Total} marks
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubmittedResult(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container/60"
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={onExitPortal}
                className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary"
              >
                Return to Lecturer Studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
