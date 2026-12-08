export type Language = 'EN' | 'BM';

export type NavSection =
  | 'dashboard'
  | 'courses'
  | 'library'
  | 'review'
  | 'ai-activity'
  | 'admin';

export type CourseWorkspaceTab = 'studio' | 'quiz-builder' | 'obe-analytics';

export type CourseStatus = 'Published' | 'Reviewed' | 'AI draft' | 'Draft';

export interface Course {
  id: string;
  code: string;
  title: string;
  programme: string;
  weekCurrent: number;
  weekTotal: number;
  status: CourseStatus;
  cloAttainment: number | null;
  progressPercent: number;
  semester: string;
  sections: string;
  enrolledCount: number;
}

export type BlockType = 'heading' | 'equation' | 'callout' | 'example' | 'check-question';

export interface MaterialBlock {
  id: string;
  type: BlockType;
  title: string;
  body: string;
  equation?: string;
  badge?: string;
  status: 'published' | 'reviewed' | 'ai-unreviewed' | 'draft';
}

export interface OutlineSection {
  id: string;
  number: number;
  label: string;
  status: 'published' | 'ai-unreviewed' | 'draft';
  blocks: MaterialBlock[];
}

export interface StudioVersionSnapshot {
  id: string;
  label: string;
  timestamp: string;
  sections: OutlineSection[];
}

export type QuestionType = 'MCQ' | 'NUM' | 'NUM*';
export type DifficultyLevel = 'Easy' | 'Med' | 'Hard';
export type QuestionStatus = 'Reviewed' | 'Key needs attention' | 'AI draft';

export interface QuizQuestion {
  id: string;
  number: number;
  type: QuestionType;
  bloom: string;
  difficulty: DifficultyLevel;
  clo: string;
  marks: number;
  status: QuestionStatus;
  category: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  correctAnswer?: number;
  unit?: string;
  allowedUnits?: string[];
  parameterNote?: string;
  attentionNote?: string;
  hasDiagram?: boolean;
  diagramUrl?: string;
}

export interface QuizSettings {
  timeMinutes: number;
  attempts: number;
  shuffle: boolean;
  feedbackPolicy: string;
  windowLabel: string;
  accessScope: string;
}

export interface ItemAnalysisRow {
  id: string;
  itemCode: string;
  topicClo: string;
  difficultyP: number;
  discriminationD: number;
  status: 'Healthy' | 'Flagged (p < 0.2)' | 'Flagged (D < 0.2)';
  sentToBank?: boolean;
}

export interface CqiActionItem {
  id: string;
  completed: boolean;
  text: string;
  meta: string;
}

export interface AIActivityLog {
  id: string;
  timestamp: string;
  action: string;
  courseTitle: string;
  target: string;
  status: 'Verified' | 'Needs Review' | 'Applied';
}

export interface ReviewQueueItem {
  id: string;
  kind: 'AI Draft' | 'Quiz Question' | 'Item Analysis';
  courseTitle: string;
  title: string;
  detail: string;
  clo: string;
  targetTab: CourseWorkspaceTab;
  resolved: boolean;
}
