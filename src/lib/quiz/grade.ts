import type { AnswerMap, AnswerValue, Question } from '@/types';
import { normalizePunctuation } from '@/lib/utils';

/** Comparison form for typed answers: case-insensitive, punctuation- and spacing-insensitive. */
export function normalizeAnswer(value: string): string {
  return normalizePunctuation(value)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[.,!?;:"'“”‘’។៕៖()\[\]{}…\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function candidates(question: { answer: string; accepted?: string[] }): string[] {
  return [question.answer, ...(question.accepted ?? [])].map(normalizeAnswer).filter(Boolean);
}

export function isQuestionAnswered(question: Question, value: AnswerValue | undefined): boolean {
  switch (question.type) {
    case 'multiple-choice':
    case 'fill-blank':
    case 'word-order':
    case 'translation':
      return typeof value === 'string' && value.trim().length > 0;
    case 'true-false':
      return typeof value === 'boolean';
    case 'matching':
      if (!value || typeof value !== 'object') return false;
      return question.pairs.every((pair) => {
        const selected = value[pair.left];
        return typeof selected === 'string' && selected.trim().length > 0;
      });
  }
}

export function isQuestionCorrect(question: Question, value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;

  switch (question.type) {
    case 'multiple-choice':
      return typeof value === 'string' && value === question.answer;
    case 'true-false':
      return typeof value === 'boolean' && value === question.answer;
    case 'fill-blank':
    case 'translation': {
      if (typeof value !== 'string') return false;
      const normalized = normalizeAnswer(value);
      return normalized.length > 0 && candidates(question).includes(normalized);
    }
    case 'word-order': {
      if (typeof value !== 'string') return false;
      const normalized = normalizeAnswer(value);
      return normalized.length > 0 && candidates(question).includes(normalized);
    }
    case 'matching': {
      if (!value || typeof value !== 'object') return false;
      return question.pairs.every((pair) => value[pair.left] === pair.right);
    }
  }
}

export interface QuestionResult {
  question: Question;
  value: AnswerValue | undefined;
  answered: boolean;
  correct: boolean;
}

export interface QuizGrade {
  results: QuestionResult[];
  correct: number;
  total: number;
  score: number;
  incorrectQuestions: Question[];
  unanswered: number;
}

/** Score a quiz from the learner's real answers. */
export function gradeQuiz(questions: Question[], answers: AnswerMap): QuizGrade {
  const results: QuestionResult[] = questions.map((question) => {
    const value = answers[question.id];
    return {
      question,
      value,
      answered: isQuestionAnswered(question, value),
      correct: isQuestionCorrect(question, value),
    };
  });
  const correct = results.filter((result) => result.correct).length;
  const total = results.length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  return {
    results,
    correct,
    total,
    score,
    incorrectQuestions: results.filter((result) => !result.correct).map((result) => result.question),
    unanswered: results.filter((result) => !result.answered).length,
  };
}

function acceptedText(question: { answer: string; accepted?: string[] }): string {
  const alternatives = (question.accepted ?? []).filter((item) => normalizeAnswer(item) !== normalizeAnswer(question.answer));
  return alternatives.length > 0 ? `${question.answer}  (also accepted: ${alternatives.join(' / ')})` : question.answer;
}

/** Display the expected answer for review screens. */
export function getCorrectAnswerText(question: Question): string {
  switch (question.type) {
    case 'multiple-choice':
      return question.answer;
    case 'true-false':
      return question.answer ? 'True' : 'False';
    case 'fill-blank':
    case 'translation':
      return acceptedText(question);
    case 'word-order':
      return acceptedText(question);
    case 'matching':
      return question.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('; ');
  }
}

/** Deterministic rotation so matching options are not shown in the same order as the prompts. */
export function rotateOptions<T>(options: readonly T[], seed: string): T[] {
  if (options.length <= 1) return [...options];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
  }
  const shift = (hash % (options.length - 1)) + 1;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

export function createEmptyAnswers(questions: Question[]): AnswerMap {
  const answers: AnswerMap = {};
  for (const question of questions) {
    if (question.type === 'matching') {
      answers[question.id] = Object.fromEntries(question.pairs.map((pair) => [pair.left, '']));
    }
  }
  return answers;
}
