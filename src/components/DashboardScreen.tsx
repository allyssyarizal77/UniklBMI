import React, { useEffect, useRef, useState } from 'react';
import { COPY } from '../data/initialData';
import { Course, CourseWorkspaceTab, Language, NavSection } from '../types';

interface DashboardScreenProps {
  courses: Course[];
  semester: string;
  onChangeSemester: (sem: string) => void;
  language: Language;
  searchQuery: string;
  reviewCount: number;
  flaggedCount: number;
  onOpenCourse: (courseId: string, tab?: CourseWorkspaceTab) => void;
  onNavigateSection: (nav: NavSection) => void;
  onCreateCourse: (course: Omit<Course, 'id'>) => void;
}

const SEMESTERS = ['Feb 2027', 'Sep 2026', 'Feb 2026'];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  courses,
  semester,
  onChangeSemester,
  language,
  searchQuery,
  reviewCount,
  flaggedCount,
  onOpenCourse,
  onNavigateSection,
  onCreateCourse,
}) => {
  const [semesterOpen, setSemesterOpen] = useState(false);
  const [newCourseOpen, setNewCourseOpen] = useState(false);
  const [menuCourseId, setMenuCourseId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('BEEB 2083');
  const [newProgramme, setNewProgramme] = useState('Diploma EEET');
  const semesterRef = useRef<HTMLDivElement>(null);

  const t = COPY[language];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (semesterRef.current && !semesterRef.current.contains(e.target as Node)) {
        setSemesterOpen(false);
      }
      setMenuCourseId(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const filteredCourses = courses.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.programme.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q)
    );
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateCourse({
      code: newCode.trim() || 'BEEB 2093',
      title: newTitle.trim(),
      programme: newProgramme.trim() || 'Diploma EEET',
      weekCurrent: 1,
      weekTotal: 14,
      status: 'AI draft',
      cloAttainment: null,
      progressPercent: 15,
      semester,
      sections: `${newCode.trim() || 'EEET'} • Section 01`,
      enrolledCount: 64,
    });
    setNewTitle('');
    setNewCourseOpen(false);
  };

  return (
    <div className="px-4 md:px-6 py-6 max-w-7xl w-full mx-auto space-y-8">
      {/* Greeting & Semester Switcher */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-9 md:text-[36px] md:leading-[44px] font-bold tracking-tight text-on-surface dark:text-inverse-on-surface">
            {t.goodMorning}
          </h1>
          <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
            {t.greetingSub}
          </p>
        </div>

        <div className="relative inline-block self-start sm:self-auto" ref={semesterRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSemesterOpen((prev) => !prev);
            }}
            className="glass-panel flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-primary dark:text-inverse-primary hover:bg-surface-container-lowest/90 dark:hover:bg-inverse-surface/90 transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">calendar_month</span>
            <span>{semester}</span>
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </button>

          {semesterOpen && (
            <div className="absolute right-0 mt-2 w-44 glass-elevated rounded-xl shadow-lg py-1.5 z-30">
              {SEMESTERS.map((sem) => (
                <button
                  key={sem}
                  type="button"
                  onClick={() => {
                    onChangeSemester(sem);
                    setSemesterOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                    sem === semester
                      ? 'text-primary dark:text-inverse-primary font-semibold bg-primary-fixed/30'
                      : 'text-on-surface-variant dark:text-surface-variant hover:bg-surface-container/60'
                  }`}
                >
                  {sem}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Three Glassmorphic Summary Cards */}
      <section aria-label="Summary" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: To review (7) */}
        <div
          onClick={() => onNavigateSection('review')}
          className="glass-panel rounded-xl p-6 flex flex-col justify-between gap-4 hover:shadow-md transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                Action required
              </span>
              <h2 className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface mt-1 tabular-nums">
                {t.toReview} ({reviewCount})
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-status-ai-unreviewed/10 text-status-ai-unreviewed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">fact_check</span>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-outline-variant/40 dark:border-outline/30 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-status-ai-unreviewed/10 text-status-ai-unreviewed tabular-nums">
              <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
              AI drafts: 5
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-fixed/50 dark:bg-primary-container/40 text-primary dark:text-inverse-primary tabular-nums">
              Questions: 2
            </span>
          </div>
        </div>

        {/* Card 2: This week */}
        <div
          onClick={() => onOpenCourse('circuit-theory', 'quiz-builder')}
          className="glass-panel rounded-xl p-6 flex flex-col justify-between gap-4 hover:shadow-md transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                Upcoming schedule
              </span>
              <h2 className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface mt-1">
                {t.thisWeek}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary-container/10 text-primary-container dark:text-inverse-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">event_upcoming</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40 dark:border-outline/30 gap-2">
            <span className="text-sm text-on-surface dark:text-inverse-on-surface font-medium">
              Quiz W3 • Due Fri
            </span>
            <span className="text-xs text-secondary dark:text-secondary-fixed-dim font-medium tabular-nums">
              {courses.length} courses active
            </span>
          </div>
        </div>

        {/* Card 3: Attention */}
        <div className="glass-panel rounded-xl p-6 flex flex-col justify-between gap-4 hover:shadow-md transition-all duration-200">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                Quality &amp; CLO check
              </span>
              <h2 className="text-xl font-semibold text-on-surface dark:text-inverse-on-surface mt-1">
                {t.attention}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">flag</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40 dark:border-outline/30 gap-2">
            <span className="text-sm text-on-surface dark:text-inverse-on-surface tabular-nums">
              {flaggedCount} items flagged for review
            </span>
            <button
              type="button"
              onClick={() => onOpenCourse('circuit-theory', 'obe-analytics')}
              className="text-sm font-medium text-primary-container dark:text-inverse-primary hover:underline whitespace-nowrap"
            >
              {t.inspect}
            </button>
          </div>
        </div>
      </section>

      {/* My Courses Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-on-surface dark:text-inverse-on-surface">
            {t.myCourses}
          </h2>
          <button
            type="button"
            onClick={() => onOpenCourse(courses[0]?.id || 'circuit-theory', 'studio')}
            className="text-sm font-medium text-primary-container dark:text-inverse-primary hover:underline flex items-center gap-1"
          >
            <span>{t.viewAll}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredCourses.map((course) => {
            const isPublished = course.status === 'Published';
            const isReviewed = course.status === 'Reviewed';
            const isAiDraft = course.status === 'AI draft';

            return (
              <article
                key={course.id}
                onClick={() => onOpenCourse(course.id, 'studio')}
                className="relative glass-panel rounded-xl p-6 flex flex-col justify-between gap-5 hover:shadow-md transition-all duration-200 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {isPublished && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-published/15 text-status-published">
                        <span className="w-1.5 h-1.5 rounded-full bg-status-published" />
                        Published
                      </span>
                    )}
                    {isReviewed && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-reviewed/10 text-status-reviewed dark:text-inverse-primary">
                        <span className="w-1.5 h-1.5 rounded-full bg-status-reviewed" />
                        Reviewed
                      </span>
                    )}
                    {isAiDraft && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-ai-unreviewed/15 text-status-ai-unreviewed">
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                        AI draft ✨
                      </span>
                    )}
                    {!isPublished && !isReviewed && !isAiDraft && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-status-draft/15 text-status-draft">
                        Draft
                      </span>
                    )}

                    <button
                      type="button"
                      aria-label={`Course actions for ${course.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuCourseId((prev) => (prev === course.id ? null : course.id));
                      }}
                      className="p-1 rounded-lg text-on-surface-variant group-hover:text-primary dark:group-hover:text-inverse-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">more_horiz</span>
                    </button>
                  </div>

                  {menuCourseId === course.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-4 top-12 w-48 glass-elevated rounded-xl shadow-lg py-1.5 z-30"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id, 'studio')}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/30 flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                        AI Material Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id, 'quiz-builder')}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/30 flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[16px]">quiz</span>
                        Quiz Builder
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id, 'obe-analytics')}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-on-surface dark:text-inverse-on-surface hover:bg-primary-fixed/30 flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[16px]">analytics</span>
                        OBE Analytics
                      </button>
                    </div>
                  )}

                  <div>
                    <h3 className="text-base font-semibold text-on-surface dark:text-inverse-on-surface group-hover:text-primary-container dark:group-hover:text-inverse-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant dark:text-surface-variant mt-1">
                      {course.programme} • Wk {course.weekCurrent}/{course.weekTotal}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-outline-variant/40 dark:border-outline/30">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-on-surface-variant dark:text-surface-variant">
                      {course.cloAttainment !== null ? 'CLO Attainment' : 'Needs lecturer review'}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        course.cloAttainment !== null
                          ? 'text-on-surface dark:text-inverse-on-surface'
                          : 'text-status-ai-unreviewed'
                      }`}
                    >
                      {course.cloAttainment !== null ? `CLO ${course.cloAttainment}%` : 'Pending'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-high dark:bg-inverse-surface overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isPublished
                          ? 'bg-status-published'
                          : isReviewed
                            ? 'bg-status-reviewed'
                            : 'bg-status-ai-unreviewed'
                      }`}
                      style={{ width: `${course.progressPercent}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}

          {/* + New course glassmorphic action card */}
          <button
            type="button"
            onClick={() => setNewCourseOpen(true)}
            className="glass-panel rounded-xl p-6 flex flex-col items-center justify-center gap-3 min-h-[180px] border-dashed border-2 border-outline-variant dark:border-outline/50 hover:border-primary-container hover:bg-primary-fixed/20 dark:hover:bg-primary-container/20 transition-all duration-200 active:scale-[0.98] group"
          >
            <div className="w-12 h-12 rounded-full bg-primary-container/10 text-primary-container dark:text-inverse-primary flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[24px]">add</span>
            </div>
            <span className="text-base font-semibold text-primary-container dark:text-inverse-primary">
              {t.newCourse}
            </span>
            <span className="text-sm text-on-surface-variant dark:text-surface-variant text-center">
              {t.newCourseSub}
            </span>
          </button>
        </div>
      </section>

      {/* New Course Modal */}
      {newCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md glass-elevated rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary dark:text-inverse-primary">
                Create New Engineering Course
              </h3>
              <button
                type="button"
                onClick={() => setNewCourseOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant dark:text-surface-variant mb-1">
                  Course Title
                </label>
                <input
                  required
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Digital Signal Processing"
                  className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-3 py-2 text-sm text-on-surface dark:text-inverse-on-surface focus:outline-none focus:border-primary-container"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant dark:text-surface-variant mb-1">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-3 py-2 text-sm font-mono text-on-surface dark:text-inverse-on-surface focus:outline-none focus:border-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant dark:text-surface-variant mb-1">
                    Programme
                  </label>
                  <select
                    value={newProgramme}
                    onChange={(e) => setNewProgramme(e.target.value)}
                    className="w-full rounded-xl bg-surface-container-lowest dark:bg-inverse-surface border border-outline-variant/60 px-3 py-2 text-sm text-on-surface dark:text-inverse-on-surface focus:outline-none focus:border-primary-container"
                  >
                    <option>Diploma EEET</option>
                    <option>B.EngTech Electrical</option>
                    <option>B.EngTech Electronics</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewCourseOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-primary-container text-on-primary hover:bg-primary transition-colors"
              >
                Create Course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
