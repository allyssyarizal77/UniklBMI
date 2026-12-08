import React, { useEffect, useState } from 'react';
import { DashboardScreen } from './components/DashboardScreen';
import { LecturerShell } from './components/LecturerShell';
import { MaterialStudioScreen } from './components/MaterialStudioScreen';
import { ObeAnalyticsScreen } from './components/ObeAnalyticsScreen';
import { QuizBuilderScreen } from './components/QuizBuilderScreen';
import { SecondaryViews } from './components/SecondaryViews';
import { StudentQuizPortalScreen } from './components/StudentQuizPortalScreen';
import {
  INITIAL_AI_LOGS,
  INITIAL_COURSES,
  INITIAL_CQI_ITEMS,
  INITIAL_ITEM_ANALYSIS,
  INITIAL_OUTLINE_SECTIONS,
  INITIAL_QUIZ_QUESTIONS,
  INITIAL_QUIZ_SETTINGS,
  INITIAL_REVIEW_QUEUE,
  INITIAL_STUDIO_VERSIONS,
} from './data/initialData';
import {
  AIActivityLog,
  Course,
  CourseWorkspaceTab,
  CqiActionItem,
  ItemAnalysisRow,
  Language,
  NavSection,
  OutlineSection,
  QuizQuestion,
  QuizSettings,
  ReviewQueueItem,
} from './types';

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [activeTab, setActiveTab] = useState<CourseWorkspaceTab>('studio');
  const [studentPortalOpen, setStudentPortalOpen] = useState(false);

  const [language, setLanguage] = useState<Language>('EN');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [semester, setSemester] = useState<string>('Feb 2027');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [courses, setCourses] = useState<Course[]>(() =>
    loadSaved('teachstudio_courses_v1', INITIAL_COURSES)
  );
  const [activeCourseId, setActiveCourseId] = useState<string>('circuit-theory');

  const [studioSections, setStudioSections] = useState<OutlineSection[]>(() =>
    loadSaved('teachstudio_studio_sections_v1', INITIAL_OUTLINE_SECTIONS)
  );
  const [selectedVersionId, setSelectedVersionId] = useState<string>('v3');

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(() =>
    loadSaved('teachstudio_quiz_questions_v1', INITIAL_QUIZ_QUESTIONS)
  );
  const [quizSettings, setQuizSettings] = useState<QuizSettings>(() =>
    loadSaved('teachstudio_quiz_settings_v1', INITIAL_QUIZ_SETTINGS)
  );

  const [itemAnalysis, setItemAnalysis] = useState<ItemAnalysisRow[]>(INITIAL_ITEM_ANALYSIS);
  const [cqiItems, setCqiItems] = useState<CqiActionItem[]>(() =>
    loadSaved('teachstudio_cqi_items_v1', INITIAL_CQI_ITEMS)
  );
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>(() =>
    loadSaved('teachstudio_review_queue_v1', INITIAL_REVIEW_QUEUE)
  );
  const [aiLogs, setAiLogs] = useState<AIActivityLog[]>(INITIAL_AI_LOGS);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_courses_v1', JSON.stringify(courses));
    } catch {
      // ignore storage errors
    }
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_studio_sections_v1', JSON.stringify(studioSections));
    } catch {
      // ignore storage errors
    }
  }, [studioSections]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_quiz_questions_v1', JSON.stringify(quizQuestions));
    } catch {
      // ignore storage errors
    }
  }, [quizQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_quiz_settings_v1', JSON.stringify(quizSettings));
    } catch {
      // ignore storage errors
    }
  }, [quizSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_cqi_items_v1', JSON.stringify(cqiItems));
    } catch {
      // ignore storage errors
    }
  }, [cqiItems]);

  useEffect(() => {
    try {
      localStorage.setItem('teachstudio_review_queue_v1', JSON.stringify(reviewQueue));
    } catch {
      // ignore storage errors
    }
  }, [reviewQueue]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const activeCourse =
    courses.find((c) => c.id === activeCourseId) || courses[0] || INITIAL_COURSES[0];

  const handleOpenCourse = (courseId: string, tab: CourseWorkspaceTab = 'studio') => {
    setActiveCourseId(courseId);
    setActiveNav('courses');
    setActiveTab(tab);
  };

  const handleCreateCourse = (newCourseData: Omit<Course, 'id'>) => {
    const id = `course-${Date.now()}`;
    const created: Course = { ...newCourseData, id };
    setCourses((prev) => [...prev, created]);
    showToast(`Created course "${created.title}".`);
  };

  const handleSelectVersion = (versionId: string) => {
    const found = INITIAL_STUDIO_VERSIONS.find((v) => v.id === versionId);
    if (found) {
      setSelectedVersionId(versionId);
      setStudioSections(found.sections);
    }
  };

  const handleLogAiActivity = (
    action: string,
    target: string,
    status: 'Needs Review' | 'Applied'
  ) => {
    setAiLogs((prev) => [
      {
        id: `ai-${Date.now()}`,
        timestamp: 'Just now',
        action,
        courseTitle: activeCourse.title,
        target,
        status,
      },
      ...prev,
    ]);
  };

  const handleAddQuestionsFromStudio = (
    newQs: Array<{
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
  ) => {
    setQuizQuestions((prev) => {
      const startNum = prev.length + 1;
      const mapped: QuizQuestion[] = newQs.map((q, idx) => ({
        id: `q-ai-${Date.now()}-${idx}`,
        number: startNum + idx,
        type: q.type === 'NUM' ? 'NUM' : 'MCQ',
        bloom: q.bloom || 'Apply',
        difficulty: q.difficulty || 'Med',
        clo: q.clo || 'CLO2',
        marks: q.marks || 2,
        status: 'Key needs attention',
        category: q.category || 'Circuit Analysis',
        prompt: q.prompt,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        correctAnswer: q.correctAnswer,
        unit: q.unit || 'kΩ',
        allowedUnits: ['kΩ', 'Ω', 'MΩ'],
        attentionNote: 'Generated from Week 3 Material Studio — verify key before publishing.',
      }));
      return [...prev, ...mapped];
    });
  };

  const handleSendFlaggedToBank = () => {
    setItemAnalysis((prev) =>
      prev.map((row) =>
        row.status !== 'Healthy' ? { ...row, sentToBank: true } : row
      )
    );
    showToast('2 flagged items (Q3, Q5) sent to Question Bank Review Queue.');
  };

  const handleResolveReview = (id: string) => {
    setReviewQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, resolved: true } : item))
    );
    showToast('Item marked as reviewed.');
  };

  const handleJumpToWorkspaceByTitle = (courseTitle: string, tab: CourseWorkspaceTab) => {
    const found = courses.find((c) => c.title.toLowerCase() === courseTitle.toLowerCase());
    setActiveCourseId(found ? found.id : courses[0].id);
    setActiveNav('courses');
    setActiveTab(tab);
  };

  const unresolvedReviewCount =
    reviewQueue.filter((r) => !r.resolved).length + 2; // reflects 7 initially matching Stitch card

  const flaggedCount = itemAnalysis.filter((r) => r.status !== 'Healthy').length;

  if (studentPortalOpen) {
    return (
      <StudentQuizPortalScreen
        questions={quizQuestions}
        settings={quizSettings}
        onExitPortal={() => setStudentPortalOpen(false)}
      />
    );
  }

  return (
    <>
      <LecturerShell
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenStudentPortal={() => setStudentPortalOpen(true)}
        activeCourse={activeCourse}
        courses={courses}
        onSelectCourse={setActiveCourseId}
        reviewCount={unresolvedReviewCount}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'EN' ? 'BM' : 'EN'))}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {activeNav === 'dashboard' && (
          <DashboardScreen
            courses={courses}
            semester={semester}
            onChangeSemester={(sem) => {
              setSemester(sem);
              showToast(`Switched academic term to ${sem}.`);
            }}
            language={language}
            searchQuery={searchQuery}
            reviewCount={unresolvedReviewCount}
            flaggedCount={flaggedCount}
            onOpenCourse={handleOpenCourse}
            onNavigateSection={setActiveNav}
            onCreateCourse={handleCreateCourse}
          />
        )}

        {activeNav === 'courses' && activeTab === 'studio' && (
          <MaterialStudioScreen
            course={activeCourse}
            language={language}
            sections={studioSections}
            versions={INITIAL_STUDIO_VERSIONS}
            selectedVersionId={selectedVersionId}
            onUpdateSections={setStudioSections}
            onSelectVersion={handleSelectVersion}
            onAddQuestionsToQuiz={handleAddQuestionsFromStudio}
            onLogAiActivity={handleLogAiActivity}
            onShowToast={showToast}
            onBackToDashboard={() => setActiveNav('dashboard')}
          />
        )}

        {activeNav === 'courses' && activeTab === 'quiz-builder' && (
          <QuizBuilderScreen
            course={activeCourse}
            language={language}
            questions={quizQuestions}
            settings={quizSettings}
            onUpdateQuestions={setQuizQuestions}
            onUpdateSettings={setQuizSettings}
            onOpenStudentPortal={() => setStudentPortalOpen(true)}
            onShowToast={showToast}
            onLogAiActivity={handleLogAiActivity}
          />
        )}

        {activeNav === 'courses' && activeTab === 'obe-analytics' && (
          <ObeAnalyticsScreen
            course={activeCourse}
            itemRows={itemAnalysis}
            cqiItems={cqiItems}
            onSendFlaggedToBank={handleSendFlaggedToBank}
            onUpdateCqiItems={setCqiItems}
            onShowToast={showToast}
          />
        )}

        {(activeNav === 'library' ||
          activeNav === 'review' ||
          activeNav === 'ai-activity' ||
          activeNav === 'admin') && (
          <SecondaryViews
            section={activeNav}
            reviewQueue={reviewQueue}
            aiLogs={aiLogs}
            onResolveReview={handleResolveReview}
            onJumpToWorkspace={handleJumpToWorkspaceByTitle}
            onShowToast={showToast}
          />
        )}
      </LecturerShell>

      {/* Global Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl glass-elevated shadow-lg border border-outline-variant/60 text-on-surface dark:text-inverse-on-surface text-sm font-medium no-print"
        >
          <span className="material-symbols-outlined text-[20px] text-status-published">
            check_circle
          </span>
          <span>{toastMsg}</span>
        </div>
      )}
    </>
  );
}
