import { describe, expect, it } from 'vitest';
import type { LevelId, QuizAttempt, QuizState } from '@/types';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { READING_PASSAGES } from '@/data/reading';
import { LISTENING_LESSONS } from '@/data/listening';
import { SPEAKING_PHRASES } from '@/data/speaking';
import { WRITING_EXERCISES } from '@/data/writing';
import { ALL_LESSONS, LEVELS } from '@/data/curriculum';
import { createDefaultData } from '@/lib/storage';
import {
  addActiveSeconds,
  getActiveDayCount,
  getBestAssessmentScores,
  getCurrentLevelId,
  getDailyGoals,
  getDailyVocabCount,
  getLevelStats,
  getOverallStats,
  getRecommendedLesson,
  getSecondsInLastDays,
  getStreak,
  getWeeklyActivity,
  hasPassedAssessment,
} from './index';

function attempt(
  kind: QuizAttempt['kind'],
  levelId: LevelId | undefined,
  passed: boolean,
  score = passed ? 80 : 40,
  id = `attempt-${Math.random()}`,
): QuizAttempt {
  return {
    id,
    quizId: levelId ? `assessment-${levelId}` : 'special-vocabulary',
    quizTitle: 'Quiz',
    kind,
    ...(levelId ? { levelId } : {}),
    score,
    correct: passed ? 8 : 4,
    total: 10,
    passed,
    durationSeconds: 60,
    completedAt: '2026-03-10T09:00:00.000Z',
    incorrectQuestions: [],
  };
}

function emptyQuizState(): QuizState {
  return { history: [], certificates: [] };
}

describe('progress helpers', () => {
  it('calculates streak from active days ending today or yesterday', () => {
    const today = '2026-03-10';
    expect(getStreak({ dailySeconds: {} }, today)).toBe(0);
    expect(
      getStreak({ dailySeconds: { '2026-03-10': 60, '2026-03-09': 30, '2026-03-08': 10 } }, today),
    ).toBe(3);
    // Today has not started yet, but yesterday and the day before are active.
    expect(getStreak({ dailySeconds: { '2026-03-09': 30, '2026-03-08': 10 } }, today)).toBe(2);
    // A gap stops the streak.
    expect(getStreak({ dailySeconds: { '2026-03-10': 60, '2026-03-08': 10 } }, today)).toBe(1);
    expect(getStreak({ dailySeconds: { '2026-03-07': 60, '2026-03-06': 10 } }, today)).toBe(0);
    // Zero-second entries do not count.
    expect(getStreak({ dailySeconds: { '2026-03-10': 0, '2026-03-09': 30 } }, today)).toBe(1);
  });

  it('advances the current level only when real assessment attempts are passed', () => {
    expect(getCurrentLevelId(emptyQuizState())).toBe('pre-a1');
    const failed = attempt('assessment', 'pre-a1', false, 65);
    expect(hasPassedAssessment({ history: [failed], certificates: [] }, 'pre-a1')).toBe(false);
    expect(getCurrentLevelId({ history: [failed], certificates: [] })).toBe('pre-a1');

    const passedPreA1 = { history: [failed, attempt('assessment', 'pre-a1', true, 75)], certificates: [] };
    expect(getCurrentLevelId(passedPreA1)).toBe('a1');
    expect(hasPassedAssessment(passedPreA1, 'pre-a1')).toBe(true);

    const specialOnly = { history: [attempt('special', undefined, true, 100)], certificates: [] };
    expect(getCurrentLevelId(specialOnly)).toBe('pre-a1');

    const allPassed: QuizState = {
      history: LEVELS.map((level, index) => attempt('assessment', level.id, true, 80, `a-${index}`)),
      certificates: [],
    };
    expect(getCurrentLevelId(allPassed)).toBe('c2');
  });

  it('tracks best assessment scores from attempts', () => {
    const quizzes: QuizState = {
      history: [
        attempt('assessment', 'a1', false, 55, '1'),
        attempt('assessment', 'a1', true, 72, '2'),
        attempt('assessment', 'a1', true, 91, '3'),
        attempt('special', undefined, true, 100, '4'),
      ],
      certificates: [],
    };
    expect(getBestAssessmentScores(quizzes)).toEqual({ a1: 91 });
  });

  it('recommends the next incomplete lesson in the current level first', () => {
    const progress = createDefaultData().progress;
    const quizzes = emptyQuizState();
    expect(getRecommendedLesson(progress, quizzes)).toMatchObject({
      lesson: { id: 'pre-a1-1' },
      allComplete: false,
      inCurrentLevel: true,
    });

    progress.completedLessons['pre-a1-1'] = { completedAt: '2026-03-10T09:00:00.000Z' };
    expect(getRecommendedLesson(progress, quizzes).lesson.id).toBe('pre-a1-2');

    // Passing Pre-A1 makes A1 the current level even if some Pre-A1 lessons are unfinished.
    const passedPreA1: QuizState = {
      history: [attempt('assessment', 'pre-a1', true, 80)],
      certificates: [],
    };
    expect(getRecommendedLesson(progress, passedPreA1)).toMatchObject({
      lesson: { id: 'a1-1' },
      inCurrentLevel: true,
      allComplete: false,
    });
  });

  it('reports allComplete and falls back to the last lesson when everything is done', () => {
    const progress = createDefaultData().progress;
    for (const lesson of ALL_LESSONS) progress.completedLessons[lesson.id] = { completedAt: '2026-03-10T09:00:00.000Z' };
    const result = getRecommendedLesson(progress, emptyQuizState());
    expect(result.allComplete).toBe(true);
    expect(result.lesson.id).toBe(ALL_LESSONS[ALL_LESSONS.length - 1].id);
  });

  it('computes level and overall stats from real content', () => {
    const data = createDefaultData();
    data.progress.completedLessons['pre-a1-1'] = { completedAt: '2026-03-10T09:00:00.000Z' };
    data.progress.completedLessons['pre-a1-2'] = { completedAt: '2026-03-10T09:00:00.000Z' };
    data.progress.grammarStudied['articles-a-an-the'] = '2026-03-10T09:00:00.000Z';
    data.progress.readingCompleted['reading-at-the-market'] = { completedAt: '2026-03-10T09:00:00.000Z', score: 4, total: 5 };
    data.quizzes.history.push(attempt('assessment', 'pre-a1', true, 88));

    expect(getLevelStats('pre-a1', data.progress.completedLessons)).toEqual({
      levelId: 'pre-a1',
      total: 5,
      completed: 2,
      percent: 40,
    });

    const stats = getOverallStats(data.progress, data.quizzes);
    expect(stats.lessonsTotal).toBe(ALL_LESSONS.length);
    expect(stats.lessonsCompleted).toBe(2);
    expect(stats.lessonPercent).toBe(Math.round((2 / ALL_LESSONS.length) * 100));
    expect(stats.grammarStudied).toBe(1);
    expect(stats.grammarTotal).toBe(GRAMMAR_TOPICS.length);
    expect(stats.readingCompleted).toBe(1);
    expect(stats.readingTotal).toBe(READING_PASSAGES.length);
    expect(stats.readingTotal).toBe(7);
    expect(stats.listeningTotal).toBe(LISTENING_LESSONS.length);
    expect(stats.listeningTotal).toBe(6);
    expect(stats.speakingTotal).toBe(SPEAKING_PHRASES.length);
    expect(stats.speakingTotal).toBe(12);
    expect(stats.writingTotal).toBe(WRITING_EXERCISES.length);
    expect(stats.quizzesTaken).toBe(1);
    expect(stats.levelsPassed).toBe(1);
  });

  it('builds weekly activity and 7-day totals', () => {
    const end = new Date(2026, 2, 10, 12, 0, 0);
    const activity = {
      dailySeconds: { '2026-03-10': 600, '2026-03-04': 120, '2026-03-03': 999, '2026-03-06': 0 },
    };
    const week = getWeeklyActivity(activity, end);
    expect(week).toHaveLength(7);
    expect(week[0].dateKey).toBe('2026-03-04');
    expect(week[0].seconds).toBe(120);
    expect(week[6].dateKey).toBe('2026-03-10');
    expect(week[6].seconds).toBe(600);
    expect(getSecondsInLastDays(activity, 7, end)).toBe(720);
    expect(getActiveDayCount(activity)).toBe(2);
  });

  it('adds active seconds and computes daily goals honestly', () => {
    const activity = addActiveSeconds({ dailySeconds: {} }, 125.4, new Date(2026, 2, 10, 9, 0, 0));
    expect(activity.dailySeconds['2026-03-10']).toBe(125);
    expect(addActiveSeconds(activity, 0, new Date(2026, 2, 10, 9, 0, 0))).toBe(activity);

    const vocab = createDefaultData().vocabulary;
    vocab.dailyReviewed['2026-03-10'] = ['w1', 'w2', 'w3'];
    expect(getDailyVocabCount(vocab, '2026-03-10')).toBe(3);
    expect(getDailyVocabCount(vocab, '2026-03-09')).toBe(0);

    const goals = getDailyGoals(
      {
        activity: { dailySeconds: { '2026-03-10': 600 } },
        vocabulary: vocab,
        settings: { dailyGoalMinutes: 20, dailyVocabGoal: 10 },
      },
      '2026-03-10',
    );
    expect(goals).toEqual({
      minutesDone: 10,
      minutesGoal: 20,
      minutesPercent: 50,
      vocabDone: 3,
      vocabGoal: 10,
      vocabPercent: 30,
    });
  });
});
