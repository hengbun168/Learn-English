import type { CardSchedule, FlashcardRating, VocabularyState } from '@/types';
import { addDays, getDateKey } from '@/lib/utils';

/**
 * Box-based spaced repetition intervals in days.
 * Box 0 is "relearning" and is scheduled again after ten minutes.
 */
export const BOX_INTERVALS = [0, 1, 3, 7, 16, 35, 75, 160, 365] as const;
export const RELEARN_MINUTES = 10;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Local spaced-repetition scheduler (an SM-2-inspired Leitner box system).
 * - again: reset to box 0, see again in 10 minutes, ease decreases
 * - hard:  keep box, grow interval slowly, ease decreases
 * - good:  advance one box (1, 3, 7, 16 … days)
 * - easy:  advance two boxes, ease increases
 */
export function scheduleCard(
  previous: CardSchedule | undefined,
  rating: FlashcardRating,
  now: Date = new Date(),
): CardSchedule {
  let box = previous?.box ?? 0;
  let ease = previous?.ease ?? 2.3;
  let lapses = previous?.lapses ?? 0;
  const intervalBefore = previous?.intervalDays ?? 0;
  let intervalDays = 0;
  let dueAt: Date;

  switch (rating) {
    case 'again': {
      lapses += 1;
      ease = Math.max(1.3, round2(ease - 0.2));
      box = 0;
      intervalDays = 0;
      dueAt = new Date(now.getTime() + RELEARN_MINUTES * 60 * 1000);
      break;
    }
    case 'hard': {
      ease = Math.max(1.3, round2(ease - 0.15));
      box = Math.max(1, Math.min(box, 8));
      intervalDays = previous && intervalBefore > 0 ? Math.max(1, Math.round(intervalBefore * 1.2)) : 1;
      dueAt = addDays(now, intervalDays);
      break;
    }
    case 'good': {
      ease = Math.min(3.2, round2(ease + 0.05));
      box = Math.min(8, box + 1);
      intervalDays = BOX_INTERVALS[box];
      dueAt = addDays(now, intervalDays);
      break;
    }
    case 'easy': {
      ease = Math.min(3.2, round2(ease + 0.15));
      box = Math.min(8, Math.max(box + 2, 2));
      intervalDays = BOX_INTERVALS[box];
      dueAt = addDays(now, intervalDays);
      break;
    }
  }

  return {
    wordId: previous?.wordId ?? '',
    box,
    ease,
    intervalDays,
    dueAt: dueAt.toISOString(),
    lastReviewedAt: now.toISOString(),
    reps: (previous?.reps ?? 0) + 1,
    lapses,
  };
}

export function isCardDue(card: CardSchedule | undefined, now: Date = new Date()): boolean {
  if (!card) return false;
  return new Date(card.dueAt).getTime() <= now.getTime();
}

function addDailyReviewed(dailyReviewed: Record<string, string[]>, wordId: string, now: Date): Record<string, string[]> {
  const key = getDateKey(now);
  const existing = dailyReviewed[key] ?? [];
  if (existing.includes(wordId)) return dailyReviewed;
  return { ...dailyReviewed, [key]: [...existing, wordId] };
}

/** Apply a flashcard review to vocabulary state (scheduling, learned/difficult flags, log, daily goal). */
export function applyFlashcardReview(
  vocabulary: VocabularyState,
  wordId: string,
  rating: FlashcardRating,
  now: Date = new Date(),
): VocabularyState {
  const scheduled = scheduleCard(vocabulary.cardProgress[wordId], rating, now);
  const card: CardSchedule = { ...scheduled, wordId };
  const iso = now.toISOString();

  const learned = { ...vocabulary.learned };
  const difficult = { ...vocabulary.difficult };
  if (rating === 'again' || rating === 'hard') {
    difficult[wordId] = iso;
    delete learned[wordId];
  } else {
    learned[wordId] = learned[wordId] ?? iso;
    delete difficult[wordId];
  }

  const logEntry = {
    wordId,
    rating,
    reviewedAt: iso,
    intervalDays: card.intervalDays,
    box: card.box,
  };

  return {
    ...vocabulary,
    learned,
    difficult,
    cardProgress: { ...vocabulary.cardProgress, [wordId]: card },
    reviewLog: [...vocabulary.reviewLog, logEntry].slice(-1000),
    dailyReviewed: addDailyReviewed(vocabulary.dailyReviewed, wordId, now),
  };
}

/** Explicit "Mark as learned" quick action (no schedule change). */
export function setWordLearned(
  vocabulary: VocabularyState,
  wordId: string,
  learned: boolean,
  now: Date = new Date(),
): VocabularyState {
  const nextLearned = { ...vocabulary.learned };
  const nextDifficult = { ...vocabulary.difficult };
  if (learned) {
    nextLearned[wordId] = nextLearned[wordId] ?? now.toISOString();
    delete nextDifficult[wordId];
  } else {
    delete nextLearned[wordId];
  }
  return {
    ...vocabulary,
    learned: nextLearned,
    difficult: nextDifficult,
    dailyReviewed: learned ? addDailyReviewed(vocabulary.dailyReviewed, wordId, now) : vocabulary.dailyReviewed,
  };
}

/** Explicit "Mark as difficult" quick action (no schedule change). */
export function setWordDifficult(
  vocabulary: VocabularyState,
  wordId: string,
  difficult: boolean,
  now: Date = new Date(),
): VocabularyState {
  const nextDifficult = { ...vocabulary.difficult };
  const nextLearned = { ...vocabulary.learned };
  if (difficult) {
    nextDifficult[wordId] = now.toISOString();
  } else {
    delete nextDifficult[wordId];
  }
  return { ...vocabulary, difficult: nextDifficult, learned: nextLearned };
}

export function toggleFavorite(vocabulary: VocabularyState, wordId: string): VocabularyState {
  const exists = vocabulary.favorites.includes(wordId);
  return {
    ...vocabulary,
    favorites: exists ? vocabulary.favorites.filter((id) => id !== wordId) : [...vocabulary.favorites, wordId],
  };
}

export function countDueCards(vocabulary: VocabularyState, now: Date = new Date()): number {
  return Object.values(vocabulary.cardProgress).filter((card) => isCardDue(card, now)).length;
}
