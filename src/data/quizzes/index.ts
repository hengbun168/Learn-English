import type {
  LevelId,
  Lesson,
  MultipleChoiceQuestion,
  Question,
  QuizDefinition,
  VocabularyWord,
} from '@/types';
import { LEVELS, getLessonsByLevel } from '@/data/curriculum';
import { getReadingPassage } from '@/data/reading';
import { getListeningLesson } from '@/data/listening';
import { VOCABULARY } from '@/data/vocabulary';
import { GRAMMAR_TOPICS } from '@/data/grammar';

export { getLessonsByLevel };

/** Shared settings for every special (non-assessment) quiz. */
const SPECIAL_PASS_SCORE = 70;

/** Clone a question with a quiz-specific id so every pool stays collision-free. */
function reId(prefix: string, question: Question): Question {
  return { ...question, id: `${prefix}-${question.id}` } as Question;
}

/** Deterministic rotation so the correct option is not always first. */
function rotate<T>(items: T[], shift: number): T[] {
  if (items.length <= 1) return [...items];
  const offset = ((shift % items.length) + items.length) % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Pick up to `count` unique distractor strings that differ from the answer. */
function pickDistractors(candidates: string[], exclude: string, seed: number, count: number): string[] {
  const picked: string[] = [];
  const seen = new Set<string>([exclude.trim().toLowerCase()]);
  for (let step = 1; step <= candidates.length && picked.length < count; step += 1) {
    const candidate = candidates[(seed * 13 + step * 37) % candidates.length];
    const key = candidate.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      picked.push(candidate);
    }
  }
  return picked;
}

/* --------------------------------- Vocabulary ------------------------------- */

function buildVocabQuestions(): Question[] {
  const questions: Question[] = [];
  const khmerUse = new Map<string, number>();
  for (const word of VOCABULARY) khmerUse.set(word.khmer, (khmerUse.get(word.khmer) ?? 0) + 1);

  const allKhmer = VOCABULARY.map((word) => word.khmer);
  const uniqueKhmerWords = VOCABULARY.filter((word) => (khmerUse.get(word.khmer) ?? 0) === 1);
  const uniqueEnglish = uniqueKhmerWords.map((word) => word.word);

  VOCABULARY.forEach((word, index) => {
    // 1) English → Khmer meaning
    const kmDistractors = pickDistractors(allKhmer, word.khmer, index + 1, 3);
    if (kmDistractors.length === 3) {
      const q: MultipleChoiceQuestion = {
        id: `vocab-en-km-${word.id}`,
        type: 'multiple-choice',
        instruction: 'Choose the correct Khmer meaning.',
        prompt: `What does “${word.word}” mean in Khmer?`,
        options: rotate([word.khmer, ...kmDistractors], index),
        answer: word.khmer,
        explanation: `“${word.word}” (${word.pronunciation}) means “${word.khmer}” in Khmer. Example: ${word.example}`,
      };
      questions.push(q);
    }

    // 2) Khmer → English (only for meanings that map to a single English word here)
    if ((khmerUse.get(word.khmer) ?? 0) === 1) {
      const enDistractors = pickDistractors(uniqueEnglish, word.word, index + 2, 3);
      if (enDistractors.length === 3) {
        const q: MultipleChoiceQuestion = {
          id: `vocab-km-en-${word.id}`,
          type: 'multiple-choice',
          instruction: 'Choose the English word that matches the Khmer meaning.',
          prompt: `Which English word means “${word.khmer}”?`,
          options: rotate([word.word, ...enDistractors], index + 1),
          answer: word.word,
          explanation: `“${word.khmer}” in English is “${word.word}” (${word.partOfSpeech}). Example: ${word.example}`,
        };
        questions.push(q);
      }
    }

    // 3) Example sentence with the word blanked out
    const clipped = replaceWordWithBlank(word);
    if (clipped) {
      questions.push({
        id: `vocab-cloze-${word.id}`,
        type: 'fill-blank',
        instruction: `Complete the sentence with the missing word (${word.partOfSpeech}).`,
        prompt: clipped,
        answer: word.word,
        accepted: word.word.charAt(0).toUpperCase() === word.word.charAt(0)
          ? [word.word.toLowerCase()]
          : [word.word.charAt(0).toUpperCase() + word.word.slice(1)],
        explanation: `The missing word is “${word.word}” (${word.khmer}, ${word.pronunciation}). Full sentence: ${word.example}`,
      });
    }
  });

  return questions;
}

function replaceWordWithBlank(word: VocabularyWord): string | null {
  const pattern = new RegExp(`\\b${escapeRegExp(word.word)}\\b`, 'i');
  if (!pattern.test(word.example)) return null;
  const blanked = word.example.replace(pattern, '_____');
  return blanked === word.example ? null : blanked;
}

/* ---------------------------------- Pools ----------------------------------- */

function lessonPool(levelId: LevelId): Question[] {
  return getLessonsByLevel(levelId).flatMap((lesson: Lesson) => [
    ...lesson.practice.map((q) => reId(`assess-${levelId}`, q)),
    ...lesson.quiz.map((q) => reId(`assess-${levelId}`, q)),
  ]);
}

const VOCAB_QUESTIONS: Question[] = buildVocabQuestions();
const GRAMMAR_QUESTIONS: Question[] = GRAMMAR_TOPICS.flatMap((topic) => topic.exercises);

const ASSESSMENT_META: Record<LevelId, { badgeLabel: string; title: string; description: string }> = {
  'pre-a1': {
    badgeLabel: 'Pre-A1 Foundation',
    title: 'Pre-A1 Level Assessment',
    description: 'Check that you know greetings, the alphabet, numbers and everyday classroom English.',
  },
  a1: {
    badgeLabel: 'A1 Explorer',
    title: 'A1 Level Assessment',
    description: 'Assess your first steps: present tenses, basic questions, family, food and daily routines.',
  },
  a2: {
    badgeLabel: 'A2 Builder',
    title: 'A2 Level Assessment',
    description: 'Show that you can handle past events, future plans, comparisons and practical situations.',
  },
  b1: {
    badgeLabel: 'B1 Communicator',
    title: 'B1 Level Assessment',
    description: 'Test your ability to connect ideas with perfect tenses, conditionals, passives and longer texts.',
  },
  b2: {
    badgeLabel: 'B2 Achiever',
    title: 'B2 Level Assessment',
    description: 'Evaluate your control of reported speech, relative clauses, deduction and structured writing.',
  },
  c1: {
    badgeLabel: 'C1 Advanced',
    title: 'C1 Level Assessment',
    description: 'Challenge yourself with advanced grammar, inference, formal register and nuanced vocabulary.',
  },
  c2: {
    badgeLabel: 'C2 Mastery',
    title: 'C2 Level Assessment',
    description: 'Demonstrate near-native precision: connotation, idiom, complex reading and persuasive style.',
  },
};

function buildAssessments(): QuizDefinition[] {
  return LEVELS.map((level) => {
    const meta = ASSESSMENT_META[level.id];
    return {
      id: `assessment-${level.id}`,
      title: meta.title,
      description: meta.description,
      kind: 'assessment',
      levelId: level.id,
      badgeLabel: meta.badgeLabel,
      passScore: 70,
      randomCount: 10,
      pool: lessonPool(level.id),
      shuffle: true,
    };
  });
}

function buildReadingChallenge(): QuizDefinition {
  const first = getReadingPassage('reading-at-the-market');
  const second = getReadingPassage('reading-school-library');
  const passages = [first, second].filter((passage): passage is NonNullable<typeof passage> => Boolean(passage));
  const text = passages
    .map(
      (passage, index) =>
        `${index === 0 ? 'Passage 1' : 'Passage 2'}: ${passage.title}\n\n${passage.paragraphs
          .map((paragraph) => paragraph.en)
          .join('\n\n')}`,
    )
    .join('\n\n──────────\n\n');

  const questions = passages.flatMap((passage) =>
    passage.questions.map((q) => reId('quiz-reading', q)),
  );

  return {
    id: 'special-reading',
    title: 'Reading Challenge: Market & Library',
    description:
      'Read two short passages — a conversation at the market and an article about a school library — and answer eight questions. You can show the text while you take the quiz.',
    kind: 'special',
    badgeLabel: 'Reading Explorer',
    passScore: SPECIAL_PASS_SCORE,
    resources: {
      type: 'reading',
      title: 'Reading Challenge: Market & Library',
      text,
    },
    questions,
  };
}

function buildListeningChallenge(): QuizDefinition {
  const breakfast = getListeningLesson('listening-breakfast-order');
  const interview = getListeningLesson('listening-hotel-interview');
  const sections = [breakfast, interview].filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );
  const lines = sections.flatMap((section) => section.lines);
  const questions = sections.flatMap((section) =>
    section.questions.map((q) => reId('quiz-listening', q)),
  );

  return {
    id: 'special-listening',
    title: 'Listening Challenge: Two Dialogues',
    description:
      'Listen to two dialogues — ordering breakfast at a café and a hotel job interview — then answer ten questions. Play each line as many times as you need.',
    kind: 'special',
    badgeLabel: 'Listening Ear',
    passScore: SPECIAL_PASS_SCORE,
    resources: {
      type: 'listening',
      title: 'Listening Challenge: Two Dialogues',
      lines,
    },
    questions,
  };
}

function buildMixedPool(): Question[] {
  const grammar = GRAMMAR_QUESTIONS.map((q) => reId('mix-grammar', q));
  const vocab = VOCAB_QUESTIONS.map((q) => reId('mix-vocab', q));
  const readingQuestions = ['reading-at-the-market', 'reading-school-library', 'reading-letter-from-siem-reap']
    .map((id) => getReadingPassage(id))
    .filter((passage): passage is NonNullable<typeof passage> => Boolean(passage))
    .flatMap((passage) => passage.questions.map((q) => reId('mix-reading', q)));
  const listeningQuestions = ['listening-first-day', 'listening-finding-post-office', 'listening-hotel-interview']
    .map((id) => getListeningLesson(id))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson))
    .flatMap((lesson) => lesson.questions.map((q) => reId('mix-listening', q)));

  return [...vocab, ...grammar, ...readingQuestions, ...listeningQuestions];
}

const MIXED_POOL: Question[] = buildMixedPool();

function buildSpecialQuizzes(): QuizDefinition[] {
  return [
    {
      id: 'special-vocabulary',
      title: 'Vocabulary Builder',
      description:
        'Ten random questions from the academy vocabulary bank: match English words with Khmer meanings, find the right English word and complete example sentences.',
      kind: 'special',
      badgeLabel: 'Vocabulary Builder',
      passScore: SPECIAL_PASS_SCORE,
      randomCount: 10,
      pool: VOCAB_QUESTIONS,
      shuffle: true,
    },
    {
      id: 'special-grammar',
      title: 'Grammar Challenge',
      description:
        'Ten mixed questions drawn from all 15 grammar topics — from articles and tenses to conditionals, reported speech and modals of deduction.',
      kind: 'special',
      badgeLabel: 'Grammar Pro',
      passScore: SPECIAL_PASS_SCORE,
      randomCount: 10,
      pool: GRAMMAR_QUESTIONS.map((q) => reId('quiz-grammar', q)),
      shuffle: true,
    },
    buildReadingChallenge(),
    buildListeningChallenge(),
    {
      id: 'special-mixed',
      title: 'All-Rounder Challenge',
      description:
        'Twelve questions that mix vocabulary, grammar, reading and listening. A little of everything to test your overall English.',
      kind: 'special',
      badgeLabel: 'All-Rounder',
      passScore: SPECIAL_PASS_SCORE,
      randomCount: 12,
      pool: MIXED_POOL,
      shuffle: true,
    },
  ];
}

/* --------------------------------- Exports ---------------------------------- */

let cachedQuizzes: QuizDefinition[] | null = null;

/** All quizzes: 7 level assessments + 5 special challenges. Built once and reused. */
export function getQuizzes(): QuizDefinition[] {
  if (!cachedQuizzes) {
    cachedQuizzes = [...buildAssessments(), ...buildSpecialQuizzes()];
  }
  return cachedQuizzes;
}

export function getQuizById(id: string): QuizDefinition | undefined {
  return getQuizzes().find((quiz) => quiz.id === id);
}

/** All questions a quiz can draw from, in a stable order. */
export function getQuizQuestionPool(quiz: QuizDefinition): Question[] {
  return quiz.questions ?? quiz.pool ?? [];
}

export { VOCAB_QUESTIONS, GRAMMAR_QUESTIONS };
