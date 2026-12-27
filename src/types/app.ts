import type { LevelId, Question } from './content';

export type AppLanguage = 'km' | 'en';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface NotificationSettings {
  /** In-app reminder banner when the daily goal is not met yet. */
  dailyReminder: boolean;
  /** Short sound played after quiz/practice answers. */
  soundEffects: boolean;
  /** Toast summary after finishing a quiz or exercise. */
  resultToasts: boolean;
}

export interface AppSettings {
  language: AppLanguage;
  theme: ThemePreference;
  dailyGoalMinutes: number;
  dailyVocabGoal: number;
  speechRate: number;
  voiceURI: string;
  displayName: string;
  notifications: NotificationSettings;
}

export interface LessonProgress {
  completedAt: string;
  /** Best practice/quiz score in percent, when the learner took the lesson quiz. */
  bestScore?: number;
}

export interface LessonStepProgress {
  step: number;
  updatedAt: string;
}

export interface ReadingProgress {
  completedAt: string;
  score: number;
  total: number;
}

export interface ListeningProgress {
  completedAt: string;
  score: number;
  total: number;
}

export interface SpeakingPractice {
  count: number;
  lastPracticedAt: string;
}

export interface WritingProgress {
  completedAt: string;
  attempts: number;
  bestPassedChecks: number;
  totalChecks: number;
}

export interface ProgressState {
  completedLessons: Record<string, LessonProgress>;
  lessonSteps: Record<string, LessonStepProgress>;
  lastLessonId: string | null;
  grammarStudied: Record<string, string>;
  readingCompleted: Record<string, ReadingProgress>;
  listeningCompleted: Record<string, ListeningProgress>;
  speakingPracticed: Record<string, SpeakingPractice>;
  writingCompleted: Record<string, WritingProgress>;
}

export type FlashcardRating = 'again' | 'hard' | 'good' | 'easy';

export interface CardSchedule {
  wordId: string;
  /** Spaced-repetition box: 0 = brand new / reset, higher = longer interval. */
  box: number;
  ease: number;
  intervalDays: number;
  dueAt: string;
  lastReviewedAt: string | null;
  reps: number;
  lapses: number;
}

export interface ReviewLogEntry {
  wordId: string;
  rating: FlashcardRating;
  reviewedAt: string;
  intervalDays: number;
  box: number;
}

export interface CustomWordList {
  id: string;
  name: string;
  wordIds: string[];
  createdAt: string;
}

export interface VocabularyState {
  favorites: string[];
  learned: Record<string, string>;
  difficult: Record<string, string>;
  cardProgress: Record<string, CardSchedule>;
  reviewLog: ReviewLogEntry[];
  /** Local date key (YYYY-MM-DD) -> distinct word IDs reviewed that day. */
  dailyReviewed: Record<string, string[]>;
  customLists: CustomWordList[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  kind: 'assessment' | 'special';
  levelId?: LevelId;
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  durationSeconds: number;
  completedAt: string;
  incorrectQuestions: Question[];
  retryOf?: string;
}

export interface Certificate {
  id: string;
  quizId: string;
  quizTitle: string;
  kind: 'assessment' | 'special';
  levelId?: LevelId;
  levelLabel?: string;
  recipientName: string;
  score: number;
  issuedAt: string;
  /** Local reference code. Certificates are stored only in this browser. */
  reference: string;
}

export interface QuizState {
  history: QuizAttempt[];
  certificates: Certificate[];
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: 'en' | 'km';
  targetLang: 'en' | 'km';
  mode: 'exact-phrase' | 'dictionary' | 'word-by-word' | 'partial';
  createdAt: string;
  favorite?: boolean;
}

export interface CustomDictionaryEntry {
  id: string;
  en: string;
  km: string;
  note?: string;
  createdAt: string;
}

export interface TranslatorState {
  history: TranslationHistoryItem[];
  customEntries: CustomDictionaryEntry[];
}

export interface ActivityState {
  /** Local date key (YYYY-MM-DD) -> active study seconds. */
  dailySeconds: Record<string, number>;
}

export interface AppData {
  version: number;
  settings: AppSettings;
  progress: ProgressState;
  vocabulary: VocabularyState;
  quizzes: QuizState;
  translator: TranslatorState;
  activity: ActivityState;
}

export type Updater<T> = (current: T) => T;
