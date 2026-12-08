export type Difficulty = 'Easy' | 'Moderate' | 'Difficult';

export type ChapterId =
  | 'life-processes'
  | 'control-and-coordination'
  | 'reproduction'
  | 'genetics-and-variation'
  | 'our-environment';

export interface ChapterMeta {
  id: ChapterId;
  number: string;
  title: string;
  shortTitle: string;
  ncertChapter: string;
  description: string;
  subtopics: string[];
  accentColor: 'emerald' | 'sky' | 'rose' | 'violet' | 'amber';
}

export interface Question {
  id: number;
  chapterId: ChapterId;
  topic: string; // subtopic within the chapter
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  answer: number; // 0-based index (0..3)
  explanation: string;
  ncertRef: string;
  pyqYear?: string; // e.g. "CBSE 2024", "CBSE 2023", "CBSE SQP 2024"
}

export type QuizMode = 'practice' | 'exam';

export interface QuizConfig {
  chapterId: ChapterId;
  studentName: string;
  studentRoll: string;
  topicFilter: string; // 'All' or specific subtopic
  difficultyFilter: 'All' | Difficulty;
  pyqOnly: boolean;
  questionLimit: number;
  mode: QuizMode;
  shuffleQuestions: boolean;
}

export interface QuizAttempt {
  id: string;
  chapterId: ChapterId;
  chapterTitle: string;
  studentName: string;
  studentRoll: string;
  dateIso: string;
  mode: QuizMode;
  topicFilter: string;
  difficultyFilter: 'All' | Difficulty;
  pyqOnly: boolean;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  accuracy: number;
  timeSpentSeconds: number;
}

export interface ActiveSession {
  config: QuizConfig;
  questionIds: number[];
  answers: Record<number, number>; // questionId -> chosen option index
  markedForReview: number[];
  currentIndex: number;
  startedAt: number;
  remainingSeconds: number;
  revealedIds: number[]; // used in practice mode when instant feedback is shown
}
