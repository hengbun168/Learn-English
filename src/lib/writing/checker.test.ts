import { describe, expect, it } from 'vitest';
import type { WritingExercise } from '@/types';
import { WRITING_EXERCISES } from '@/data/writing';
import { checkWriting, countSentences, countWords, tidyDraft } from './checker';

function exercise(overrides: Partial<WritingExercise> = {}): WritingExercise {
  return {
    id: 'test-writing',
    type: 'paragraph',
    title: 'Test task',
    titleKm: 'លំហាត់សាកល្បង',
    level: 'a2',
    instructions: 'Write a short paragraph.',
    instructionsKm: 'សរសេរកថាខណ្ឌខ្លី។',
    prompt: 'Describe your day.',
    modelAnswer: 'I study English every day.',
    ...overrides,
  };
}

describe('writing checker', () => {
  it('counts words and sentences with predictable rules', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('Hello world! It’s a test.')).toBe(5);
    expect(countSentences('')).toBe(0);
    expect(countSentences('Hello world. How are you? Fine!')).toBe(3);
    expect(countSentences('No ending punctuation')).toBe(1);
  });

  it('returns an empty failure for blank submissions', () => {
    const result = checkWriting('   ', exercise());
    expect(result.empty).toBe(true);
    expect(result.allPassed).toBe(false);
    expect(result.passedChecks).toBe(0);
    expect(result.checks[0]).toMatchObject({ id: 'empty', status: 'fail' });
  });

  it('produces honest, limited rule checks for a clean paragraph', () => {
    const task = exercise({ minWords: 5, maxWords: 15, minSentences: 2 });
    const result = checkWriting('I study English every day. My teacher helps me a lot.', task);
    expect(result.empty).toBe(false);
    expect(result.wordCount).toBe(11);
    expect(result.sentenceCount).toBe(2);
    expect(result.allPassed).toBe(true);
    expect(result.score).toBe(100);
    expect(result.checks.map((c) => c.id)).toEqual(
      expect.arrayContaining(['word-count', 'sentence-count', 'capitalization', 'ending-punctuation', 'spacing', 'spelling']),
    );
    expect(result.summary).toMatch(/rule-based review only/i);
    expect(result.summary).toMatch(/not.*professional proofreading/i);
  });

  it('catches measurable issues without pretending to judge meaning', () => {
    const task = exercise({ minWords: 6, maxWords: 20, minSentences: 2 });
    const result = checkWriting('i recieve teh letter  today', task);
    const byId = Object.fromEntries(result.checks.map((check) => [check.id, check]));
    expect(byId['word-count'].status).toBe('fail');
    expect(byId['sentence-count'].status).toBe('fail');
    expect(byId['capitalization'].status).toBe('warn');
    expect(byId['ending-punctuation'].status).toBe('warn');
    expect(byId['spacing'].status).toBe('warn');
    expect(byId['spelling'].status).toBe('warn');
    expect(byId['spelling'].detail).toContain('receive');
    expect(byId['spelling'].detail).toContain('the');
    expect(result.allPassed).toBe(false);
  });

  it('checks task requirements using the exercise patterns', () => {
    const task = exercise({
      requirements: [
        { label: 'Mention your school', patterns: [/school/i] },
        { label: 'Use “because”', patterns: [/\bbecause\b/i] },
      ],
    });
    const missing = checkWriting('I like my class.', task);
    expect(missing.checks.filter((c) => c.id.startsWith('requirement-')).map((c) => c.status)).toEqual(['fail', 'fail']);
    const included = checkWriting('I like my school because my friends are there.', task);
    expect(included.checks.filter((c) => c.id.startsWith('requirement-')).map((c) => c.status)).toEqual(['pass', 'pass']);
  });

  it('checks exact drills by normalized answer', () => {
    const alphabet = exercise({
      type: 'alphabet',
      expectedAnswer: 'A B C D',
      acceptedAnswers: ['ABCD'],
      minWords: undefined,
      maxWords: undefined,
      minSentences: undefined,
    });
    expect(checkWriting('a b c d', alphabet).allPassed).toBe(true);
    expect(checkWriting('A B C E', alphabet).allPassed).toBe(false);

    const spelling = exercise({ type: 'spelling', expectedAnswer: 'beautiful' });
    expect(checkWriting('Beautiful', spelling).allPassed).toBe(true);
    expect(checkWriting('beautifull', spelling).allPassed).toBe(false);
  });

  it('tidies drafts lightly without rewriting meaning', () => {
    expect(tidyDraft('  Hello   world  \n  Next line  ')).toBe('Hello world Next line');
  });

  it('all hand-written model answers pass their own exercises', () => {
    expect(WRITING_EXERCISES.length).toBeGreaterThanOrEqual(8);
    for (const item of WRITING_EXERCISES) {
      const result = checkWriting(item.modelAnswer, item);
      const failed = result.checks.filter((check) => check.status !== 'pass');
      expect(failed, `Model answer for ${item.id} failed checks: ${JSON.stringify(failed)}`).toEqual([]);
      expect(result.allPassed, `Model answer for ${item.id} should pass`).toBe(true);
    }
  });
});
