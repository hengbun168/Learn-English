import type { WritingExercise } from '@/types';
import { normalizePunctuation, normalizeWhitespace } from '@/lib/utils';

export type WritingCheckStatus = 'pass' | 'fail' | 'warn' | 'info';

export interface WritingCheck {
  id: string;
  label: string;
  status: WritingCheckStatus;
  detail: string;
}

export interface WritingCheckResult {
  checks: WritingCheck[];
  wordCount: number;
  sentenceCount: number;
  characterCount: number;
  passedChecks: number;
  totalChecks: number;
  score: number;
  allPassed: boolean;
  empty: boolean;
  summary: string;
}

export const WRITING_SUMMARY =
  'Rule-based review only. It checks a few measurable points and cannot judge meaning, tone or style like a teacher or professional proofreading.';

const COMMON_MISSPELLINGS: Record<string, string> = {
  teh: 'the',
  recieve: 'receive',
  seperate: 'separate',
  definately: 'definitely',
  becuase: 'because',
  freind: 'friend',
  wich: 'which',
  alot: 'a lot',
  thier: 'their',
  occured: 'occurred',
  untill: 'until',
  goverment: 'government',
  enviroment: 'environment',
  beleive: 'believe',
  accomodate: 'accommodate',
  neccessary: 'necessary',
  tommorow: 'tomorrow',
  writting: 'writing',
  begining: 'beginning',
  buisness: 'business',
  calender: 'calendar',
  sucess: 'success',
  studing: 'studying',
  comunication: 'communication',
  oppurtunity: 'opportunity',
  experiance: 'experience',
  knowlege: 'knowledge',
  langauge: 'language',
  grammer: 'grammar',
  wrold: 'world',
  happend: 'happened',
  interestting: 'interesting',
  diferent: 'different',
  exercize: 'exercise',
  famly: 'family',
  studnt: 'student',
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  // Count whitespace-separated tokens that contain at least one letter or digit.
  const matches = trimmed.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu);
  return matches ? matches.length : 0;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?។៕]+(?=\s|$)/u)
    .map((part) => part.replace(/[\s"'“”‘’)\]]+/g, ' ').trim())
    .filter((part) => /[\p{L}\p{N}]/u.test(part));
  return parts.length;
}

function normalizeExact(text: string): string {
  return normalizePunctuation(text)
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSpelling(text: string): string {
  // Spelling and alphabet drills ignore case and extra spaces, but not letters.
  return normalizeExact(text)
    .replace(/[.,;:!?'"“”‘’()\-–—]/g, (match) => (match === '-' || match === '–' || match === '—' ? '-' : ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function normalizeAlphabetDrill(text: string): string {
  return normalizeSpelling(text).replace(/[\s-]+/g, '');
}

function containsWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^A-Za-z])${escaped}([^A-Za-z]|$)`, 'i').test(text);
}

/** Check an alphabet or spelling drill against its expected answer(s). */
function checkExpectedAnswer(text: string, exercise: WritingExercise): WritingCheck {
  const accepted = [exercise.expectedAnswer ?? '', ...(exercise.acceptedAnswers ?? [])].filter(Boolean);
  const raw = text.trim();
  if (!raw) {
    return {
      id: 'exact-answer',
      label: 'Exact answer',
      status: 'fail',
      detail: 'Write your answer first, then check it.',
    };
  }
  const isAlphabet = exercise.type === 'alphabet';
  const actual = isAlphabet ? normalizeAlphabetDrill(raw) : normalizeSpelling(raw);
  const match = accepted.some((candidate) =>
    (isAlphabet ? normalizeAlphabetDrill(candidate) : normalizeSpelling(candidate)) === actual,
  );
  if (match) {
    return {
      id: 'exact-answer',
      label: 'Exact answer',
      status: 'pass',
      detail: 'Your answer matches the expected answer.',
    };
  }
  return {
    id: 'exact-answer',
    label: 'Exact answer',
    status: 'fail',
    detail: `Not quite. Compare each letter carefully. Expected: ${accepted[0]}${
      accepted.length > 1 ? ` (or: ${accepted.slice(1).join(' / ')})` : ''
    }`,
  };
}

/**
 * Rule-based writing review for a single exercise. It reports only measurable
 * text features (counts, spacing, punctuation, capitalisation, known misspellings
 * and task requirements). It is not professional proofreading.
 */
export function checkWriting(text: string, exercise: WritingExercise): WritingCheckResult {
  const raw = normalizePunctuation(text);
  const trimmed = raw.trim();
  const wordCount = countWords(trimmed);
  const sentenceCount = countSentences(trimmed);
  const characterCount = trimmed.length;
  const checks: WritingCheck[] = [];

  if (!trimmed) {
    checks.push({ id: 'empty', label: 'Response', status: 'fail', detail: 'Write something before checking your work.' });
    return {
      checks,
      wordCount: 0,
      sentenceCount: 0,
      characterCount: 0,
      passedChecks: 0,
      totalChecks: 1,
      score: 0,
      allPassed: false,
      empty: true,
      summary: WRITING_SUMMARY,
    };
  }

  const hasFixedAnswer = Boolean(exercise.expectedAnswer || (exercise.acceptedAnswers && exercise.acceptedAnswers.length > 0));
  if (hasFixedAnswer) {
    checks.push(checkExpectedAnswer(trimmed, exercise));
  }

  // Word count
  if (exercise.minWords !== undefined || exercise.maxWords !== undefined) {
    const min = exercise.minWords ?? 0;
    const max = exercise.maxWords ?? Number.POSITIVE_INFINITY;
    const ok = wordCount >= min && wordCount <= max;
    const target =
      exercise.maxWords !== undefined ? `${min}–${exercise.maxWords} words` : `at least ${min} words`;
    checks.push({
      id: 'word-count',
      label: 'Word count',
      status: ok ? 'pass' : 'fail',
      detail: ok
        ? `${wordCount} words — within the target (${target}).`
        : `${wordCount} words — aim for ${target}.`,
    });
  }

  // Sentence count
  if (exercise.minSentences !== undefined && !hasFixedAnswer) {
    const ok = sentenceCount >= exercise.minSentences;
    checks.push({
      id: 'sentence-count',
      label: 'Sentence count',
      status: ok ? 'pass' : 'fail',
      detail: ok
        ? `${sentenceCount} sentences — target met (at least ${exercise.minSentences}).`
        : `${sentenceCount} sentences — write at least ${exercise.minSentences}. End each sentence with . ! or ?`,
    });
  }

  if (!hasFixedAnswer) {
    // Capitalisation
    const letters = trimmed.match(/\p{L}/u);
    const firstLetter = letters ? letters[0] : '';
    const startsCapital = /^\p{Lu}/u.test(firstLetter);
    const lowerSentenceStarts = Array.from(trimmed.matchAll(/([.!?។៕]\s+)(\p{Ll})/gu)).map((m) => m[2]);
    const lowercaseI = Array.from(trimmed.matchAll(/(^|[\s(])i(?=[\s'’.,!?]|$)/g)).map(() => 'i');
    const capitalIssues: string[] = [];
    if (!startsCapital) capitalIssues.push('Start the first sentence with a capital letter.');
    if (lowerSentenceStarts.length > 0) {
      capitalIssues.push(
        `Begin each sentence with a capital letter (check after punctuation: “${lowerSentenceStarts.join('”, “')}”).`,
      );
    }
    if (lowercaseI.length > 0) capitalIssues.push('Write the pronoun “I” as a capital letter.');
    checks.push({
      id: 'capitalization',
      label: 'Capital letters',
      status: capitalIssues.length === 0 ? 'pass' : 'warn',
      detail: capitalIssues.length === 0 ? 'Sentence beginnings look correctly capitalised.' : capitalIssues.join(' '),
    });

    // Ending punctuation
    const endsProperly = /[.!?។៕]["'”’)\]]*$/.test(trimmed);
    checks.push({
      id: 'ending-punctuation',
      label: 'Ending punctuation',
      status: endsProperly ? 'pass' : 'warn',
      detail: endsProperly
        ? 'The text ends with punctuation.'
        : 'End the last sentence with a full stop (.), question mark (?) or exclamation mark (!).',
    });

    // Spacing
    const doubleSpaces = /\S[ \t]{2,}\S/.test(trimmed) || /\n[ \t]+\S/.test(trimmed);
    const spaceBeforePunct = /\s+[,.;:!?]/g.test(trimmed);
    const missingSpaceAfter = /[,;:!?][A-Za-z]/.test(trimmed) || /[A-Za-z]\.[A-Z][a-z]/.test(trimmed);
    const spacingIssues: string[] = [];
    if (doubleSpaces) spacingIssues.push('Use a single space between words.');
    if (spaceBeforePunct) spacingIssues.push('Do not put a space before a comma, full stop or question mark.');
    if (missingSpaceAfter) spacingIssues.push('Put a space after a comma or sentence-ending punctuation.');
    checks.push({
      id: 'spacing',
      label: 'Spacing & punctuation',
      status: spacingIssues.length === 0 ? 'pass' : 'warn',
      detail: spacingIssues.length === 0 ? 'Spacing around punctuation looks clean.' : spacingIssues.join(' '),
    });

    // Common misspellings
    const foundMisspellings: string[] = [];
    for (const [wrong, right] of Object.entries(COMMON_MISSPELLINGS)) {
      if (containsWord(trimmed, wrong)) foundMisspellings.push(`“${wrong}” → “${right}”`);
    }
    checks.push({
      id: 'spelling',
      label: 'Common spellings',
      status: foundMisspellings.length === 0 ? 'pass' : 'warn',
      detail:
        foundMisspellings.length === 0
          ? 'No words from the common-misspelling list were found. (This list is limited; use a dictionary for other words.)'
          : `Check these common words: ${foundMisspellings.join(', ')}`,
    });

    // Task requirements (content goals from the exercise)
    for (const [index, requirement] of (exercise.requirements ?? []).entries()) {
      const matched = requirement.patterns.some((pattern) => {
        // Reset lastIndex so global regexes can be re-tested safely.
        pattern.lastIndex = 0;
        return pattern.test(trimmed);
      });
      checks.push({
        id: `requirement-${index}`,
        label: requirement.label,
        status: matched ? 'pass' : 'fail',
        detail: matched
          ? 'Included in your writing.'
          : `Not found yet. ${requirement.label} is part of this task.`,
      });
    }
  }

  const scorable = checks.filter((check) => check.status !== 'info');
  const passedChecks = scorable.filter((check) => check.status === 'pass').length;
  const totalChecks = scorable.length;
  const score = totalChecks === 0 ? 0 : Math.round((passedChecks / totalChecks) * 100);
  const allPassed = scorable.length > 0 && scorable.every((check) => check.status === 'pass');

  return {
    checks,
    wordCount,
    sentenceCount,
    characterCount,
    passedChecks,
    totalChecks,
    score,
    allPassed,
    empty: false,
    summary: WRITING_SUMMARY,
  };
}

/** Clean up user text lightly before putting it in a textarea (keeps meaning intact). */
export function tidyDraft(text: string): string {
  return normalizeWhitespace(text.replace(/[ \t]+$/gm, ''));
}
