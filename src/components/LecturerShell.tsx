import React, { useState } from 'react';
import { COPY } from '../data/initialData';
import { Course, CourseWorkspaceTab, Language, NavSection } from '../types';
import { LecturerAvatar, UniKLCrestImage } from './ResilientMedia';

interface LecturerShellProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  activeTab: CourseWorkspaceTab;
  onSelectTab: (tab: CourseWorkspaceTab) => void;
  onOpenStudentPortal: () => void;
  activeCourse: Course;
  courses: Course[];
  onSelectCourse: (courseId: string) => void;
  reviewCount: number;
  language: Language;
  onToggleLanguage: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: React.ReactNode;
}

export const LecturerShell: React.FC<LecturerShellProps> = ({
  activeNav,
  onSelectNav,
  activeTab,
  onSelectTab,
  onOpenStudentPortal,
  activeCourse,
  courses,
  onSelectCourse,
  reviewCount,
  language,
  onToggleLanguage,
  isDark,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = COPY[language];

  const navItems: { id: NavSection; label: string; icon: string; badge?: number }[] = [
    { id: 'dashboard', label: t.dashboard, icon: 'dashboard' },
    { id: 'courses', label: t.myCourses, icon: 'menu_book' },
    { id: 'library', label: t.programmeLibrary, icon: 'local_library' },
    { id: 'review', label: t.reviewQueue, icon: 'fact_check', badge: reviewCount },
    { id: 'ai-activity', label: t.aiActivity, icon: 'auto_awesome' },
    { id: 'admin', label: t.admin, icon: 'admin_panel_settings' },
  ];

  const headerContextPill =
    activeNav === 'courses'
      ? activeTab === 'studio'
        ? t.materialStudio
        : activeTab === 'quiz-builder'
          ? t.quizBuilder
          : t.obeAnalytics
      : null;

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-2 mb-8">
        <UniKLCrestImage className="w-10 h-10 rounded-xl shadow-sm" />
        <div className="flex flex-col min-w-0">
          <span className="text-base font-bold text-primary dark:text-inverse-primary leading-tight truncate">
            UniKL BMI
          </span>
          <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant truncate">
            Engineering LMS
          </span>
        </div>
      </div>

      <nav aria-label="Primary Sidebar" className="flex-1 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap ${
                isActive
                  ? 'text-primary dark:text-inverse-primary font-semibold border-l-2 border-primary dark:border-inverse-primary bg-primary-fixed/35 dark:bg-primary-container/25'
                  : 'text-on-surface-variant dark:text-surface-variant hover:bg-surface-container/60 dark:hover:bg-surface-container-high/15 hover:text-on-surface dark:hover:text-inverse-on-surface'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-status-ai-unreviewed/15 text-status-ai-unreviewed tabular-nums shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-outline-variant/40 dark:border-outline/30">
        {activeNav === 'courses' && activeTab === 'studio' ? (
          <div className="glass-panel rounded-xl p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-on-surface-variant dark:text-surface-variant">
                AI Credits
              </span>
              <span className="text-xs font-semibold text-secondary dark:text-secondary-fixed-dim tabular-nums">
                84% left
              </span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high dark:bg-inverse-surface rounded-full overflow-hidden">
              <div className="h-full w-4/5 bg-secondary rounded-full" />
            </div>
          </div>
        ) : activeNav === 'courses' && activeTab === 'quiz-builder' ? (
          <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">school</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface dark:text-inverse-on-surface truncate">
                {activeCourse.code}
              </p>
              <p className="text-xs text-on-surface-variant dark:text-surface-variant truncate">
                {activeCourse.title}
              </p>
            </div>
          </div>
        ) : activeNav === 'courses' && activeTab === 'obe-analytics' ? (
          <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface dark:text-inverse-on-surface truncate">
                MQA / ETAC Ready
              </p>
              <p className="text-xs text-on-surface-variant dark:text-surface-variant truncate">
                Cycle {activeCourse.semester}
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-on-surface dark:text-inverse-on-surface truncate">
                {t.aiCopilotReady}
              </p>
              <p className="text-[11px] text-on-surface-variant dark:text-surface-variant truncate">
                {t.obeAligned}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen w-full relative">
      {/* Desktop Left SideNavBar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 px-4 py-6 bg-surface/75 dark:bg-inverse-surface/75 backdrop-blur-md border-r border-outline-variant/50 dark:border-outline/30 shadow-sm dark:shadow-none shrink-0 z-30 no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[80vw] h-full bg-surface dark:bg-inverse-surface px-4 py-6 flex flex-col shadow-xl z-10 border-r border-outline-variant/50">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-on-surface-variant hover:bg-surface-container/60"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopNavBar */}
        <header className="sticky top-0 z-20 flex justify-between items-center w-full px-4 md:px-6 h-16 bg-surface/75 dark:bg-inverse-surface/75 backdrop-blur-md shadow-sm dark:shadow-none border-b border-outline-variant/30 dark:border-outline/20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              aria-label="Open menu"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-on-surface-variant dark:text-surface-variant hover:bg-surface-container/60"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectNav('dashboard')}
              className="text-xl font-bold text-primary dark:text-inverse-primary tracking-tight whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
            >
              TeachStudio
            </button>
            {headerContextPill && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-fixed/60 dark:bg-primary-container/50 text-on-primary-fixed-variant dark:text-inverse-primary whitespace-nowrap shrink-0">
                {headerContextPill}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <div className="hidden sm:flex items-center relative w-52 lg:w-72">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant dark:text-surface-variant absolute left-3 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-lowest/85 dark:bg-inverse-surface/90 border border-outline-variant/60 dark:border-outline/40 text-sm text-on-surface dark:text-inverse-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onToggleLanguage}
              title="Switch Language (EN / BM)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-on-surface-variant dark:text-surface-variant hover:bg-surface-container/60 dark:hover:bg-surface-container-high/20 hover:text-on-surface dark:hover:text-inverse-on-surface transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">translate</span>
              <span className="text-xs font-semibold">{language}</span>
            </button>

            <button
              type="button"
              aria-label="Toggle dark mode"
              onClick={onToggleTheme}
              className="p-2 rounded-lg text-on-surface-variant dark:text-surface-variant hover:bg-surface-container/60 dark:hover:bg-surface-container-high/20 hover:text-on-surface dark:hover:text-inverse-on-surface transition-all duration-200 active:scale-95 shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-outline-variant/50 dark:border-outline/30 shrink-0">
              <LecturerAvatar className="w-8 h-8 rounded-full" />
              <span className="hidden sm:inline text-sm font-medium text-on-surface dark:text-inverse-on-surface whitespace-nowrap">
                Aina
              </span>
            </div>
          </div>
        </header>

        {/* Contextual Course Workspace Navigation Strip */}
        {activeNav === 'courses' && (
          <div className="bg-surface/60 dark:bg-inverse-surface/60 backdrop-blur-sm border-b border-outline-variant/40 dark:border-outline/30 px-4 md:px-6 py-2.5 no-print">
            <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  aria-label="Select active course"
                  value={activeCourse.id}
                  onChange={(e) => onSelectCourse(e.target.value)}
                  className="rounded-lg bg-surface-container-lowest/90 dark:bg-inverse-surface border border-outline-variant/60 dark:border-outline/40 text-sm font-semibold text-primary dark:text-inverse-primary px-3 py-1.5 focus:outline-none focus:border-primary-container"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-container/80 dark:bg-surface-container-high/15 border border-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => onSelectTab('studio')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      activeTab === 'studio'
                        ? 'bg-surface-container-lowest dark:bg-primary-container text-primary dark:text-on-primary shadow-xs'
                        : 'text-on-surface-variant dark:text-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                    <span>{t.materialStudio}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('quiz-builder')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      activeTab === 'quiz-builder'
                        ? 'bg-surface-container-lowest dark:bg-primary-container text-primary dark:text-on-primary shadow-xs'
                        : 'text-on-surface-variant dark:text-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">quiz</span>
                    <span>{t.quizBuilder}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('obe-analytics')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      activeTab === 'obe-analytics'
                        ? 'bg-surface-container-lowest dark:bg-primary-container text-primary dark:text-on-primary shadow-xs'
                        : 'text-on-surface-variant dark:text-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">analytics</span>
                    <span>{t.obeAnalytics}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenStudentPortal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-secondary/10 text-secondary dark:text-secondary-fixed-dim hover:bg-secondary/20 border border-secondary/25 transition-all whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>{t.studentPortalPreview}</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 w-full">{children}</main>
      </div>
    </div>
  );
};
