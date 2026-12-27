import type {
  ActivityState,
  LevelId,
  Lesson,
  LessonProgress,
  ProgressState,
  QuizState,
  VocabularyState,
} from '@/types';
import { LEVELS } from '@/data/curriculum';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { READING_PASSAGES } from '@/data/reading';
import { LISTENING_LESSONS } from '@/data/listening';
import { SPEAKING_PHRASES } from '@/data/speaking';
import { WRITING_EXERCISES } from '@/data/writing';
import { getQuizzes, getLessonsByLevel } from '@/data/quizzes';
import { addDays, getDateKey, percentage } from '@/lib/utils';

export interface LevelStats {
  levelId: LevelId;
  total: number;
  completed: number;
  percent: number;
}

export interface OverallStats {
  lessonsTotal: number;
  lessonsCompleted: number;
  lessonPercent: number;
  grammarStudied: number;
  grammarTotal: number;
  readingCompleted: number;
  readingTotal: number;
  listeningCompleted: number;
  listeningTotal: number;
  speakingPracticed: number;
  speakingTotal: number;
  writingCompleted: number;
  writingTotal: number;
  quizzesTaken: number;
  certificates: number;
  levelsPassed: number;
}

export function getLessons(): Lesson[] {
  return LEVELS.flatMap((level) => getLessonsByLevel(level.id));
}

export function getLevelStats(levelId: LevelId, completedLessons: Record<string, LessonProgress>): LevelStats {
  const lessons = getLessonsByLevel(levelId);
  const completed = lessons.filter((lesson) => Boolean(completedLessons[lesson.id])).length;
  return { levelId, total: lessons.length, completed, percent: percentage(completed, lessons.length) };
}

export function getOverallStats(progress: ProgressState, quizzes: QuizState): OverallStats {
  const lessons = getLessons();
  const lessonsCompleted = lessons.filter((lesson) => Boolean(progress.completedLessons[lesson.id])).length;
  const levelsPassed = LEVELS.filter((level) =>
    quizzes.history.some(
      (attempt) => attempt.kind === 'assessment' && attempt.levelId === level.id && attempt.passed,
    ),
  ).length;

  return {
    lessonsTotal: lessons.length,
    lessonsCompleted,
    lessonPercent: percentage(lessonsCompleted, lessons.length),
    grammarStudied: GRAMMAR_TOPICS.filter((topic) => Boolean(progress.grammarStudied[topic.id])).length,
    grammarTotal: GRAMMAR_TOPICS.length,
    readingCompleted: READING_PASSAGES.filter((passage) => Boolean(progress.readingCompleted[passage.id])).length,
    readingTotal: READING_PASSAGES.length,
    listeningCompleted: LISTENING_LESSONS.filter((lesson) => Boolean(progress.listeningCompleted[lesson.id])).length,
    listeningTotal: LISTENING_LESSONS.length,
    speakingPracticed: SPEAKING_PHRASES.filter((phrase) => (progress.speakingPracticed[phrase.id]?.count ?? 0) > 0)
      .length,
    speakingTotal: SPEAKING_PHRASES.length,
    writingCompleted: WRITING_EXERCISES.filter((exercise) => Boolean(progress.writingCompleted[exercise.id])).length,
    writingTotal: WRITING_EXERCISES.length,
    quizzesTaken: quizzes.history.length,
    certificates: quizzes.certificates.length,
    levelsPassed,
  };
}

/** Best score per level assessment, from real quiz attempts. */
export function getBestAssessmentScores(quizzes: QuizState): Partial<Record<LevelId, number>> {
  const best: Partial<Record<LevelId, number>> = {};
  for (const attempt of quizzes.history) {
    if (attempt.kind !== 'assessment' || !attempt.levelId) continue;
    const current = best[attempt.levelId];
    if (current === undefined || attempt.score > current) best[attempt.levelId] = attempt.score;
  }
  return best;
}

export function hasPassedAssessment(quizzes: QuizState, levelId: LevelId): boolean {
  return quizzes.history.some(
    (attempt) => attempt.kind === 'assessment' && attempt.levelId === levelId && attempt.passed,
  );
}

/** First level whose assessment has not been passed yet; C2 once everything is passed. */
export function getCurrentLevelId(quizzes: QuizState): LevelId {
  const next = LEVELS.find((level) => !hasPassedAssessment(quizzes, level.id));
  return next ? next.id : 'c2';
}

export interface RecommendedLesson {
  lesson: Lesson;
  levelId: LevelId;
  /** True when every lesson is already marked complete. */
  allComplete: boolean;
  /** True when the recommended lesson is in the learner's current level. */
  inCurrentLevel: boolean;
}

/**
 * Pick the next lesson to study: the first incomplete lesson in the current level,
 * then later levels, and finally the first incomplete lesson anywhere (or the last lesson).
 */
export function getRecommendedLesson(progress: ProgressState, quizzes: QuizState): RecommendedLesson {
  const currentLevelId = getCurrentLevelId(quizzes);
  const currentIndex = LEVELS.findIndex((level) => level.id === currentLevelId);
  const completed = progress.completedLessons;

  for (let i = currentIndex; i < LEVELS.length; i += 1) {
    const levelId = LEVELS[i].id;
    const found = getLessonsByLevel(levelId).find((lesson) => !completed[lesson.id]);
    if (found) return { lesson: found, levelId, allComplete: false, inCurrentLevel: i === currentIndex };
  }
  for (let i = 0; i < currentIndex; i += 1) {
    const levelId = LEVELS[i].id;
    const found = getLessonsByLevel(levelId).find((lesson) => !completed[lesson.id]);
    if (found) return { lesson: found, levelId, allComplete: false, inCurrentLevel: false };
  }

  const all = getLessons();
  const last = all[all.length - 1];
  return { lesson: last, levelId: last.levelId, allComplete: true, inCurrentLevel: last.levelId === currentLevelId };
}

/** Consecutive active days ending today (or yesterday, if today has not started yet). */
export function getStreak(activity: ActivityState, todayKey: string = getDateKey()): number {
  const active = new Set(
    Object.entries(activity.dailySeconds)
      .filter(([, seconds]) => typeof seconds === 'number' && seconds > 0)
      .map(([key]) => key),
  );
  if (active.size === 0) return 0;

  const [year, month, day] = todayKey.split('-').map(Number);
  let cursor = new Date(year, (month || 1) - 1, day || 1);
  if (!active.has(getDateKey(cursor))) {
    cursor = addDays(cursor, -1);
    if (!active.has(getDateKey(cursor))) return 0;
  }
  let streak = 0;
  while (active.has(getDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface WeeklyActivityDay {
  dateKey: string;
  /** Short weekday label, e.g. "Mon". */
  label: string;
  seconds: number;
}

export function getWeeklyActivity(activity: ActivityState, endDate: Date = new Date()): WeeklyActivityDay[] {
  const days: WeeklyActivityDay[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = addDays(endDate, -i);
    const dateKey = getDateKey(date);
    days.push({
      dateKey,
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      seconds: activity.dailySeconds[dateKey] ?? 0,
    });
  }
  return days;
}

/** Total active seconds over the last N days (including today). */
export function getSecondsInLastDays(activity: ActivityState, days: number, endDate: Date = new Date()): number {
  let total = 0;
  for (let i = 0; i < days; i += 1) {
    total += activity.dailySeconds[getDateKey(addDays(endDate, -i))] ?? 0;
  }
  return total;
}

export function getActiveDayCount(activity: ActivityState): number {
  return Object.values(activity.dailySeconds).filter((seconds) => seconds > 0).length;
}

export function addActiveSeconds(activity: ActivityState, seconds: number, date: Date = new Date()): ActivityState {
  const amount = Math.max(0, Math.round(seconds));
  if (amount <= 0) return activity;
  const key = getDateKey(date);
  return {
    dailySeconds: {
      ...activity.dailySeconds,
      [key]: (activity.dailySeconds[key] ?? 0) + amount,
    },
  };
}

export function getDailyVocabCount(vocabulary: VocabularyState, dateKey: string = getDateKey()): number {
  return vocabulary.dailyReviewed[dateKey]?.length ?? 0;
}

export function getQuizById(quizId: string) {
  return getQuizzes().find((quiz) => quiz.id === quizId);
}

export interface DailyGoals {
  minutesDone: number;
  minutesGoal: number;
  minutesPercent: number;
  vocabDone: number;
  vocabGoal: number;
  vocabPercent: number;
}

export function getDailyGoals(data: {
  activity: ActivityState;
  vocabulary: VocabularyState;
  settings: { dailyGoalMinutes: number; dailyVocabGoal: number };
}, todayKey: string = getDateKey()): DailyGoals {
  const seconds = data.activity.dailySeconds[todayKey] ?? 0;
  const minutesDone = Math.floor(seconds / 60);
  const vocabDone = getDailyVocabCount(data.vocabulary, todayKey);
  return {
    minutesDone,
    minutesGoal: data.settings.dailyGoalMinutes,
    minutesPercent: percentage(seconds, data.settings.dailyGoalMinutes * 60),
    vocabDone,
    vocabGoal: data.settings.dailyVocabGoal,
    vocabPercent: percentage(vocabDone, data.settings.dailyVocabGoal),
  };
}
