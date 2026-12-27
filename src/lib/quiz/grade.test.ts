import { describe, expect, it } from 'vitest';
import type { AnswerMap, Question } from '@/types';
import {
  createEmptyAnswers,
  getCorrectAnswerText,
  gradeQuiz,
  isQuestionAnswered,
  isQuestionCorrect,
  normalizeAnswer,
  rotateOptions,
} from './grade';

const questions: Question[] = [
  {
    id: 'q-mc',
    type: 'multiple-choice',
    prompt: 'Choose the greeting.',
    options: ['Hello', 'Goodbye', 'Never', 'Later'],
    answer: 'Hello',
    explanation: 'Hello is a greeting.',
  },
  {
    id: 'q-blank',
    type: 'fill-blank',
    prompt: 'She ___ a teacher.',
    answer: 'is',
    accepted: ['is'],
    explanation: 'Use is with she.',
  },
  {
    id: 'q-tf',
    type: 'true-false',
    prompt: '“Cat” is an animal.',
    answer: true,
    explanation: 'A cat is an animal.',
  },
  {
    id: 'q-match',
    type: 'matching',
    prompt: 'Match the words.',
    pairs: [
      { left: 'book', right: 'សៀវភៅ' },
      { left: 'water', right: 'ទឹក' },
    ],
    explanation: 'Match meanings.',
  },
  {
    id: 'q-order',
    type: 'word-order',
    prompt: 'Make a sentence.',
    words: ['is', 'She', 'teacher.', 'a'],
    answer: 'She is a teacher.',
    explanation: 'Subject + verb.',
  },
  {
    id: 'q-trans',
    type: 'translation',
    prompt: 'Translate: Thank you',
    answer: 'អរគុណ',
    explanation: 'Thank you is អរគុណ.',
  },
];

describe('quiz grading helpers', () => {
  it('normalizes answers for case, punctuation and spacing differences', () => {
    expect(normalizeAnswer('  She IS a teacher! ')).toBe('she is a teacher');
    expect(normalizeAnswer('thank   you.')).toBe('thank you');
    expect(normalizeAnswer('អរគុណ។')).toBe('អរគុណ');
  });

  it('detects answered and unanswered questions for every question type', () => {
    expect(isQuestionAnswered(questions[0], '')).toBe(false);
    expect(isQuestionAnswered(questions[0], 'Hello')).toBe(true);
    expect(isQuestionAnswered(questions[2], false)).toBe(true);
    expect(isQuestionAnswered(questions[2], undefined)).toBe(false);
    expect(isQuestionAnswered(questions[3], { book: 'សៀវភៅ', water: '' })).toBe(false);
    expect(isQuestionAnswered(questions[3], { book: 'សៀវភៅ', water: 'ទឹក' })).toBe(true);
    expect(isQuestionAnswered(questions[4], 'She is a teacher.')).toBe(true);
    expect(isQuestionAnswered(questions[5], 'អរគុណ')).toBe(true);
  });

  it('scores each question type from real answers only', () => {
    expect(isQuestionCorrect(questions[0], 'Hello')).toBe(true);
    expect(isQuestionCorrect(questions[0], 'Goodbye')).toBe(false);
    expect(isQuestionCorrect(questions[1], '  IS ')).toBe(true);
    expect(isQuestionCorrect(questions[2], true)).toBe(true);
    expect(isQuestionCorrect(questions[2], false)).toBe(false);
    expect(isQuestionCorrect(questions[3], { book: 'សៀវភៅ', water: 'ទឹក' })).toBe(true);
    expect(isQuestionCorrect(questions[3], { book: 'សៀវភៅ', water: 'book' })).toBe(false);
    expect(isQuestionCorrect(questions[4], 'she is a teacher')).toBe(true);
    expect(isQuestionCorrect(questions[4], 'She teacher a is')).toBe(false);
    expect(isQuestionCorrect(questions[5], 'អរគុណ។')).toBe(true);
  });

  it('grades a whole quiz and lists incorrect questions', () => {
    const answers: AnswerMap = {
      'q-mc': 'Hello',
      'q-blank': 'are',
      'q-tf': true,
      'q-match': { book: 'សៀវភៅ', water: 'ទឹក' },
      'q-order': 'She is a teacher.',
      'q-trans': '',
    };
    const grade = gradeQuiz(questions, answers);
    expect(grade.total).toBe(6);
    expect(grade.correct).toBe(4);
    expect(grade.unanswered).toBe(1);
    expect(grade.score).toBe(67);
    expect(grade.incorrectQuestions.map((q) => q.id)).toEqual(['q-blank', 'q-trans']);
    expect(grade.results.find((r) => r.question.id === 'q-blank')).toMatchObject({
      answered: true,
      correct: false,
    });
  });

  it('creates empty answers with a blank matching record', () => {
    const empty = createEmptyAnswers(questions);
    expect(empty['q-match']).toEqual({ book: '', water: '' });
    expect(empty['q-mc']).toBeUndefined();
  });

  it('formats correct answer text for review screens', () => {
    expect(getCorrectAnswerText(questions[0])).toBe('Hello');
    expect(getCorrectAnswerText(questions[2])).toBe('True');
    expect(getCorrectAnswerText(questions[3])).toContain('book → សៀវភៅ');
    expect(getCorrectAnswerText({
      id: 'q-blank',
      type: 'fill-blank',
      prompt: 'She ___ a teacher.',
      answer: 'is',
      accepted: ['is', 'be'],
      explanation: 'Use is with she.',
    })).toBe('is  (also accepted: be)');
  });

  it('rotates matching options deterministically without losing any item', () => {
    const original = ['a', 'b', 'c', 'd'];
    const rotated = rotateOptions(original, 'question-1');
    expect(rotated).toHaveLength(4);
    expect([...rotated].sort()).toEqual([...original].sort());
    expect(rotateOptions(original, 'question-1')).toEqual(rotated);
    expect(rotated).not.toEqual(original);
    expect(rotateOptions(['only'], 'seed')).toEqual(['only']);
  });
});
