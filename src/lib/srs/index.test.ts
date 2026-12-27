import { describe, expect, it } from 'vitest';
import type { VocabularyState } from '@/types';
import { createDefaultVocabulary } from '@/lib/storage';
import {
  BOX_INTERVALS,
  RELEARN_MINUTES,
  applyFlashcardReview,
  countDueCards,
  isCardDue,
  scheduleCard,
  setWordDifficult,
  setWordLearned,
  toggleFavorite,
} from './index';

const NOW = new Date('2026-03-10T09:00:00.000Z');
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

describe('spaced repetition scheduler', () => {
  it('schedules the four ratings with honest intervals', () => {
    const again = scheduleCard(undefined, 'again', NOW);
    expect(again.box).toBe(0);
    expect(again.intervalDays).toBe(0);
    expect(again.lapses).toBe(1);
    expect(again.reps).toBe(1);
    expect(again.ease).toBeCloseTo(2.1, 2);
    expect(new Date(again.dueAt).getTime()).toBe(NOW.getTime() + RELEARN_MINUTES * MINUTE);

    const hard = scheduleCard(undefined, 'hard', NOW);
    expect(hard.box).toBe(1);
    expect(hard.intervalDays).toBe(1);
    expect(hard.ease).toBeCloseTo(2.15, 2);
    expect(new Date(hard.dueAt).getTime()).toBe(NOW.getTime() + DAY);

    const good = scheduleCard(undefined, 'good', NOW);
    expect(good.box).toBe(1);
    expect(good.intervalDays).toBe(BOX_INTERVALS[1]);
    expect(good.ease).toBeCloseTo(2.35, 2);

    const easy = scheduleCard(undefined, 'easy', NOW);
    expect(easy.box).toBe(2);
    expect(easy.intervalDays).toBe(BOX_INTERVALS[2]);
    expect(easy.ease).toBeCloseTo(2.45, 2);
  });

  it('advances boxes with Good/Easy, caps at box 8, and resets on Again', () => {
    let card = scheduleCard(undefined, 'good', NOW);
    card = scheduleCard(card, 'good', NOW);
    expect(card.box).toBe(2);
    expect(card.intervalDays).toBe(3);

    let maxed = card;
    for (let i = 0; i < 10; i += 1) maxed = scheduleCard(maxed, 'easy', NOW);
    expect(maxed.box).toBe(8);
    expect(maxed.intervalDays).toBe(BOX_INTERVALS[8]);
    expect(maxed.intervalDays).toBe(365);

    const lapsed = scheduleCard(maxed, 'again', NOW);
    expect(lapsed.box).toBe(0);
    expect(lapsed.intervalDays).toBe(0);
    expect(lapsed.lapses).toBe(maxed.lapses + 1);
    expect(lapsed.ease).toBeLessThan(2.3);
  });

  it('knows when a card is due, but never treats an unseen word as due', () => {
    expect(isCardDue(undefined, NOW)).toBe(false);
    const future = scheduleCard(undefined, 'good', NOW);
    expect(isCardDue(future, NOW)).toBe(false);
    expect(isCardDue(future, new Date(NOW.getTime() + DAY + 1000))).toBe(true);
    const due = scheduleCard(undefined, 'again', NOW);
    expect(isCardDue(due, new Date(NOW.getTime() + 11 * MINUTE))).toBe(true);
  });

  it('records reviews, marks learned or difficult, and counts distinct daily words', () => {
    let vocab: VocabularyState = createDefaultVocabulary();
    vocab = applyFlashcardReview(vocab, 'hello', 'good', NOW);
    expect(vocab.learned.hello).toBeTruthy();
    expect(vocab.difficult.hello).toBeUndefined();
    expect(vocab.cardProgress.hello.box).toBe(1);
    expect(vocab.reviewLog).toHaveLength(1);
    expect(vocab.dailyReviewed['2026-03-10']).toEqual(['hello']);

    vocab = applyFlashcardReview(vocab, 'hello', 'again', NOW);
    expect(vocab.difficult.hello).toBeTruthy();
    expect(vocab.learned.hello).toBeUndefined();
    expect(vocab.cardProgress.hello.box).toBe(0);
    expect(vocab.reviewLog).toHaveLength(2);
    expect(vocab.dailyReviewed['2026-03-10']).toEqual(['hello']);

    vocab = applyFlashcardReview(vocab, 'water', 'easy', NOW);
    expect(vocab.cardProgress.water.box).toBe(2);
    expect(vocab.dailyReviewed['2026-03-10']).toEqual(['hello', 'water']);
    expect(countDueCards(vocab, new Date(NOW.getTime() + 11 * MINUTE))).toBe(1);
  });

  it('keeps explicit learned/difficult/favorite toggles separate from scheduling', () => {
    let vocab: VocabularyState = createDefaultVocabulary();
    vocab = setWordLearned(vocab, 'book', true, NOW);
    expect(vocab.learned.book).toBeTruthy();
    expect(vocab.cardProgress.book).toBeUndefined();
    expect(vocab.dailyReviewed['2026-03-10']).toContain('book');

    vocab = setWordDifficult(vocab, 'book', true, NOW);
    expect(vocab.difficult.book).toBeTruthy();
    expect(vocab.learned.book).toBeTruthy();
    expect(vocab.cardProgress.book).toBeUndefined();

    vocab = setWordLearned(vocab, 'book', false, NOW);
    expect(vocab.learned.book).toBeUndefined();
    expect(vocab.difficult.book).toBeTruthy();
    vocab = setWordDifficult(vocab, 'book', false, NOW);
    expect(vocab.difficult.book).toBeUndefined();

    const favorited = toggleFavorite(vocab, 'book');
    expect(favorited.favorites).toEqual(['book']);
    expect(toggleFavorite(favorited, 'book').favorites).toEqual([]);
    expect(favorited.cardProgress).toEqual(vocab.cardProgress);
  });
});
