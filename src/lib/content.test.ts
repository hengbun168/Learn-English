import { describe, expect, it } from 'vitest';
import type { Question } from '@/types';
import { ALL_LESSONS, LEVELS, getLevelLessonCount, getLessonsByLevel } from '@/data/curriculum';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { READING_PASSAGES } from '@/data/reading';
import { LISTENING_LESSONS } from '@/data/listening';
import { WRITING_EXERCISES } from '@/data/writing';
import { SPEAKING_PHRASES } from '@/data/speaking';
import { VOCABULARY, VOCABULARY_CATEGORIES } from '@/data/vocabulary';
import { FAQ_ITEMS } from '@/data/faq';
import { UNKNOWN_WORDS_MESSAGE } from '@/lib/translation';
import { checkWriting } from '@/lib/writing';
import { getQuizQuestionPool, getQuizzes, getLessonsByLevel as quizLessonsByLevel } from '@/data/quizzes';
import { normalizeAnswer } from '@/lib/quiz';
import { normalizePunctuation } from '@/lib/utils';

const KHMER = /[\u1780-\u17FF]/;
const QUESTION_TYPES = new Set(['multiple-choice', 'fill-blank', 'true-false', 'matching', 'word-order', 'translation']);

function validateQuestion(question: Question, where: string): void {
  expect(question.id.trim().length, `${where}: question id`).toBeGreaterThan(0);
  expect(QUESTION_TYPES.has(question.type), `${where}: unknown type ${question.type}`).toBe(true);
  expect(question.prompt.trim().length, `${where} (${question.id}): prompt`).toBeGreaterThan(0);
  expect(question.explanation.trim().length, `${where} (${question.id}): explanation`).toBeGreaterThan(0);

  switch (question.type) {
    case 'multiple-choice': {
      expect(question.options.length, `${where} (${question.id}): options`).toBeGreaterThanOrEqual(2);
      expect(question.options, `${where} (${question.id}): answer must be one of the options`).toContain(question.answer);
      expect(new Set(question.options).size, `${where} (${question.id}): duplicate options`).toBe(question.options.length);
      break;
    }
    case 'true-false':
      expect(typeof question.answer, `${where} (${question.id}): true-false answer`).toBe('boolean');
      break;
    case 'fill-blank':
    case 'translation':
      expect(question.answer.trim().length, `${where} (${question.id}): answer`).toBeGreaterThan(0);
      break;
    case 'word-order': {
      expect(question.words.length, `${where} (${question.id}): word chips`).toBeGreaterThanOrEqual(2);
      expect(normalizeAnswer(question.answer).length, `${where} (${question.id}): answer`).toBeGreaterThan(0);
      const chips = question.words
        .flatMap((word) => normalizeAnswer(word).split(' '))
        .filter(Boolean)
        .sort();
      const answerTokens = normalizeAnswer(question.answer).split(' ').filter(Boolean).sort();
      expect(answerTokens, `${where} (${question.id}): answer must reuse the given word chips`).toEqual(chips);
      break;
    }
    case 'matching': {
      expect(question.pairs.length, `${where} (${question.id}): matching pairs`).toBeGreaterThanOrEqual(2);
      const lefts = question.pairs.map((pair) => pair.left);
      const rights = question.pairs.map((pair) => pair.right);
      expect(lefts.every((item) => item.trim().length > 0), `${where} (${question.id}): left labels`).toBe(true);
      expect(rights.every((item) => item.trim().length > 0), `${where} (${question.id}): right labels`).toBe(true);
      expect(new Set(lefts).size, `${where} (${question.id}): duplicate left prompts`).toBe(lefts.length);
      expect(new Set(rights).size, `${where} (${question.id}): duplicate right choices`).toBe(rights.length);
      break;
    }
  }
}

function validateQuestions(questions: Question[], where: string): void {
  const ids = questions.map((question) => question.id);
  expect(new Set(ids).size, `${where}: duplicate question ids`).toBe(ids.length);
  for (const question of questions) validateQuestion(question, where);
}

describe('content integrity', () => {
  it('has 7 CEFR levels and 35 distinct, complete lessons', () => {
    expect(LEVELS.map((level) => level.id)).toEqual(['pre-a1', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2']);
    expect(ALL_LESSONS).toHaveLength(35);
    expect(new Set(ALL_LESSONS.map((lesson) => lesson.id)).size).toBe(ALL_LESSONS.length);

    const allLessonQuestionIds: string[] = [];
    for (const level of LEVELS) {
      const lessons = getLessonsByLevel(level.id);
      expect(lessons, `${level.id} lesson count`).toHaveLength(5);
      expect(getLevelLessonCount(level.id)).toBe(5);
      expect(quizLessonsByLevel(level.id).map((lesson) => lesson.id)).toEqual(lessons.map((lesson) => lesson.id));
      expect(level.name.trim().length).toBeGreaterThan(0);
      expect(level.cefr.trim().length).toBeGreaterThan(0);
      expect(level.focus.length).toBeGreaterThan(0);
      expect(KHMER.test(level.nameKm), `${level.id}: Khmer level name`).toBe(true);
      expect(KHMER.test(level.descriptionKm), `${level.id}: Khmer level description`).toBe(true);

      for (const lesson of lessons) {
        const where = `lesson ${lesson.id}`;
        expect(lesson.levelId).toBe(level.id);
        expect(lesson.title.trim().length, `${where}: title`).toBeGreaterThan(0);
        expect(KHMER.test(lesson.titleKm), `${where}: Khmer title`).toBe(true);
        expect(lesson.summary.trim().length, `${where}: summary`).toBeGreaterThan(0);
        expect(lesson.durationMinutes, `${where}: duration`).toBeGreaterThan(0);
        expect(lesson.objectives.length, `${where}: objectives`).toBeGreaterThan(0);
        expect(lesson.objectivesKm.length, `${where}: objectivesKm`).toBe(lesson.objectives.length);
        expect(lesson.objectivesKm.every((item) => KHMER.test(item)), `${where}: objectivesKm Khmer`).toBe(true);
        expect(lesson.explanationEn.length, `${where}: explanationEn`).toBeGreaterThan(0);
        expect(lesson.explanationKm.length, `${where}: explanationKm`).toBeGreaterThan(0);
        expect(lesson.explanationKm.every((item) => KHMER.test(item)), `${where}: explanationKm Khmer`).toBe(true);
        expect(lesson.vocab.length, `${where}: vocabulary`).toBeGreaterThanOrEqual(3);
        for (const word of lesson.vocab) {
          expect(word.en.trim().length, `${where}: vocab en`).toBeGreaterThan(0);
          expect(KHMER.test(word.km), `${where}: vocab km for ${word.en}`).toBe(true);
          expect(word.ipa.trim().length, `${where}: vocab ipa for ${word.en}`).toBeGreaterThan(0);
          expect(word.example.trim().length, `${where}: vocab example for ${word.en}`).toBeGreaterThan(0);
          expect(KHMER.test(word.exampleKm), `${where}: vocab exampleKm for ${word.en}`).toBe(true);
        }
        expect(lesson.pronunciationTips.length, `${where}: pronunciation tips`).toBeGreaterThan(0);
        expect(lesson.examples.length, `${where}: examples`).toBeGreaterThan(0);
        for (const example of lesson.examples) {
          expect(example.en.trim().length, `${where}: example en`).toBeGreaterThan(0);
          expect(KHMER.test(example.km), `${where}: example km`).toBe(true);
        }
        expect(lesson.practice.length, `${where}: practice`).toBeGreaterThanOrEqual(2);
        expect(lesson.quiz.length, `${where}: quiz`).toBeGreaterThanOrEqual(2);
        validateQuestions(lesson.practice, `${where} practice`);
        validateQuestions(lesson.quiz, `${where} quiz`);
        allLessonQuestionIds.push(...lesson.practice.map((q) => q.id), ...lesson.quiz.map((q) => q.id));
      }
    }
    expect(new Set(allLessonQuestionIds).size, 'lesson question ids should be globally unique').toBe(
      allLessonQuestionIds.length,
    );
  });

  it('has 15 grammar topics with complete explanations, mistakes, tips and exercises', () => {
    expect(GRAMMAR_TOPICS).toHaveLength(15);
    expect(new Set(GRAMMAR_TOPICS.map((topic) => topic.id)).size).toBe(GRAMMAR_TOPICS.length);
    const allExercises: string[] = [];
    for (const topic of GRAMMAR_TOPICS) {
      const where = `grammar ${topic.id}`;
      expect(topic.title.trim().length, `${where}: title`).toBeGreaterThan(0);
      expect(KHMER.test(topic.titleKm), `${where}: titleKm`).toBe(true);
      expect(topic.summaryEn.trim().length, `${where}: summaryEn`).toBeGreaterThan(0);
      expect(KHMER.test(topic.summaryKm), `${where}: summaryKm`).toBe(true);
      expect(topic.explanationEn.length, `${where}: explanationEn`).toBeGreaterThan(0);
      expect(topic.explanationKm.length, `${where}: explanationKm`).toBeGreaterThan(0);
      expect(topic.explanationKm.every((item) => KHMER.test(item)), `${where}: explanationKm Khmer`).toBe(true);
      expect(topic.examples.length, `${where}: examples`).toBeGreaterThan(0);
      for (const example of topic.examples) {
        expect(example.en.trim().length, `${where}: example en`).toBeGreaterThan(0);
        expect(KHMER.test(example.km), `${where}: example km`).toBe(true);
      }
      expect(topic.commonMistakes.length, `${where}: common mistakes`).toBeGreaterThan(0);
      for (const mistake of topic.commonMistakes) {
        expect(mistake.wrong.trim().length, `${where}: mistake wrong`).toBeGreaterThan(0);
        expect(mistake.right.trim().length, `${where}: mistake right`).toBeGreaterThan(0);
        expect(mistake.whyEn.trim().length, `${where}: mistake whyEn`).toBeGreaterThan(0);
        expect(KHMER.test(mistake.whyKm), `${where}: mistake whyKm`).toBe(true);
      }
      expect(topic.tips.length, `${where}: tips`).toBeGreaterThan(0);
      expect(topic.exercises.length, `${where}: exercises`).toBeGreaterThanOrEqual(3);
      validateQuestions(topic.exercises, where);
      allExercises.push(...topic.exercises.map((q) => q.id));
    }
    expect(new Set(allExercises).size).toBe(allExercises.length);
  });

  it('has 7 reading passages and 6 listening lessons with bilingual support and questions', () => {
    expect(READING_PASSAGES).toHaveLength(7);
    expect(new Set(READING_PASSAGES.map((passage) => passage.id)).size).toBe(READING_PASSAGES.length);
    const readingQuestions: string[] = [];
    for (const passage of READING_PASSAGES) {
      const where = `reading ${passage.id}`;
      expect(passage.title.trim().length, `${where}: title`).toBeGreaterThan(0);
      expect(KHMER.test(passage.titleKm), `${where}: titleKm`).toBe(true);
      expect(passage.minutes, `${where}: minutes`).toBeGreaterThan(0);
      expect(passage.paragraphs.length, `${where}: paragraphs`).toBeGreaterThanOrEqual(2);
      for (const paragraph of passage.paragraphs) {
        expect(paragraph.en.trim().length, `${where}: paragraph en`).toBeGreaterThan(20);
        expect(KHMER.test(paragraph.km), `${where}: paragraph km`).toBe(true);
      }
      expect(passage.vocab.length, `${where}: vocab`).toBeGreaterThan(0);
      for (const item of passage.vocab) {
        expect(item.en.trim().length, `${where}: vocab en`).toBeGreaterThan(0);
        expect(KHMER.test(item.km), `${where}: vocab km`).toBe(true);
      }
      expect(passage.questions.length, `${where}: questions`).toBeGreaterThanOrEqual(4);
      validateQuestions(passage.questions, where);
      readingQuestions.push(...passage.questions.map((q) => q.id));
    }
    expect(new Set(readingQuestions).size).toBe(readingQuestions.length);

    expect(LISTENING_LESSONS).toHaveLength(6);
    expect(new Set(LISTENING_LESSONS.map((lesson) => lesson.id)).size).toBe(LISTENING_LESSONS.length);
    const listeningQuestions: string[] = [];
    for (const lesson of LISTENING_LESSONS) {
      const where = `listening ${lesson.id}`;
      expect(lesson.title.trim().length, `${where}: title`).toBeGreaterThan(0);
      expect(KHMER.test(lesson.titleKm), `${where}: titleKm`).toBe(true);
      expect(lesson.description.trim().length, `${where}: description`).toBeGreaterThan(0);
      expect(KHMER.test(lesson.descriptionKm), `${where}: descriptionKm`).toBe(true);
      expect(lesson.minutes, `${where}: minutes`).toBeGreaterThan(0);
      expect(lesson.lines.length, `${where}: lines`).toBeGreaterThanOrEqual(4);
      for (const line of lesson.lines) {
        expect(line.speaker.trim().length, `${where}: speaker`).toBeGreaterThan(0);
        expect(line.text.trim().length, `${where}: line text`).toBeGreaterThan(0);
      }
      expect(lesson.keyPhrases.length, `${where}: key phrases`).toBeGreaterThan(0);
      for (const phrase of lesson.keyPhrases) {
        expect(phrase.en.trim().length, `${where}: key phrase en`).toBeGreaterThan(0);
        expect(KHMER.test(phrase.km), `${where}: key phrase km`).toBe(true);
      }
      expect(lesson.questions.length, `${where}: questions`).toBeGreaterThanOrEqual(4);
      validateQuestions(lesson.questions, where);
      listeningQuestions.push(...lesson.questions.map((q) => q.id));
    }
    expect(new Set(listeningQuestions).size).toBe(listeningQuestions.length);
  });

  it('has complete writing and speaking material with honest model answers', () => {
    expect(WRITING_EXERCISES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(WRITING_EXERCISES.map((item) => item.id)).size).toBe(WRITING_EXERCISES.length);
    for (const exercise of WRITING_EXERCISES) {
      const where = `writing ${exercise.id}`;
      expect(exercise.title.trim().length, `${where}: title`).toBeGreaterThan(0);
      expect(KHMER.test(exercise.titleKm), `${where}: titleKm`).toBe(true);
      expect(exercise.instructions.trim().length, `${where}: instructions`).toBeGreaterThan(0);
      expect(KHMER.test(exercise.instructionsKm), `${where}: instructionsKm`).toBe(true);
      expect(exercise.prompt.trim().length, `${where}: prompt`).toBeGreaterThan(0);
      expect(exercise.modelAnswer.trim().length, `${where}: model answer`).toBeGreaterThan(0);
      const checked = checkWriting(exercise.modelAnswer, exercise);
      expect(checked.allPassed, `${where}: model answer should pass its rule checks`).toBe(true);
    }

    expect(SPEAKING_PHRASES).toHaveLength(12);
    expect(new Set(SPEAKING_PHRASES.map((phrase) => phrase.id)).size).toBe(SPEAKING_PHRASES.length);
    for (const phrase of SPEAKING_PHRASES) {
      expect(phrase.text.trim().length).toBeGreaterThan(0);
      expect(KHMER.test(phrase.translationKm)).toBe(true);
      expect(phrase.focus.trim().length).toBeGreaterThan(0);
      expect(phrase.tip.trim().length).toBeGreaterThan(0);
    }
  });

  it('has a substantial bilingual vocabulary and honest FAQ', () => {
    expect(VOCABULARY_CATEGORIES).toHaveLength(11);
    expect(VOCABULARY.length).toBeGreaterThanOrEqual(130);
    expect(new Set(VOCABULARY.map((word) => word.id)).size).toBe(VOCABULARY.length);
    const usedCategories = new Set(VOCABULARY.map((word) => word.category));
    for (const category of VOCABULARY_CATEGORIES) {
      expect(usedCategories.has(category), `vocabulary category ${category} should have words`).toBe(true);
    }
    for (const word of VOCABULARY) {
      expect(word.word.trim().length).toBeGreaterThan(0);
      expect(KHMER.test(word.khmer), `Khmer meaning for ${word.word}`).toBe(true);
      expect(word.pronunciation.trim().length).toBeGreaterThan(0);
      expect(word.partOfSpeech.trim().length).toBeGreaterThan(0);
      expect(word.example.trim().length).toBeGreaterThan(0);
      expect(KHMER.test(word.exampleKhmer), `Khmer example for ${word.word}`).toBe(true);
    }

    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(6);
    expect(FAQ_ITEMS.every((item) => item.question.trim().length > 0 && item.answer.trim().length > 20)).toBe(true);
    const faqText = FAQ_ITEMS.map((item) => `${item.question} ${item.answer}`).join(' ');
    expect(faqText).toMatch(/offline dictionary/i);
    expect(faqText).toMatch(/LocalStorage/i);
    expect(faqText).toMatch(/not accredited/i);
    expect(faqText).toMatch(/not professional proofreading/i);
  });

  it('defines all 12 quizzes with valid pools, resources, thresholds and unique question ids', () => {
    const quizzes = getQuizzes();
    expect(quizzes).toHaveLength(12);
    expect(new Set(quizzes.map((quiz) => quiz.id)).size).toBe(quizzes.length);

    const assessmentIds = LEVELS.map((level) => `assessment-${level.id}`);
    for (const level of LEVELS) {
      const quiz = quizzes.find((item) => item.id === `assessment-${level.id}`);
      expect(quiz, `assessment for ${level.id}`).toBeDefined();
      if (!quiz) continue;
      expect(quiz.kind).toBe('assessment');
      expect(quiz.levelId).toBe(level.id);
      expect(quiz.passScore).toBe(70);
      expect(quiz.shuffle).toBe(true);
      const pool = getQuizQuestionPool(quiz);
      expect(pool.length, `${quiz.id}: pool size`).toBeGreaterThanOrEqual(quiz.randomCount ?? 10);
      validateQuestions(pool, quiz.id);
    }
    expect(quizzes.filter((quiz) => quiz.kind === 'assessment').map((quiz) => quiz.id)).toEqual(assessmentIds);

    const specials = quizzes.filter((quiz) => quiz.kind === 'special');
    expect(specials.map((quiz) => quiz.id).sort()).toEqual(
      ['special-grammar', 'special-listening', 'special-mixed', 'special-reading', 'special-vocabulary'].sort(),
    );

    for (const quiz of specials) {
      expect(quiz.passScore).toBe(70);
      expect(quiz.badgeLabel.trim().length).toBeGreaterThan(0);
      expect(quiz.description.trim().length).toBeGreaterThan(20);
      const questions = getQuizQuestionPool(quiz);
      expect(questions.length, `${quiz.id}: questions or pool`).toBeGreaterThan(0);
      validateQuestions(questions, quiz.id);
      if (quiz.pool && quiz.randomCount) {
        expect(quiz.randomCount, `${quiz.id}: randomCount cannot exceed pool`).toBeLessThanOrEqual(quiz.pool.length);
      }
      if (quiz.questions && quiz.questions.length > 0) {
        validateQuestions(quiz.questions, `${quiz.id} fixed questions`);
      }
      if (quiz.resources) {
        expect(quiz.resources.title.trim().length).toBeGreaterThan(0);
        if (quiz.resources.type === 'reading') {
          expect((quiz.resources.text ?? '').trim().length).toBeGreaterThan(100);
        } else {
          expect((quiz.resources.lines ?? []).length).toBeGreaterThan(2);
        }
      }
    }

    const readingQuiz = quizzes.find((quiz) => quiz.id === 'special-reading');
    expect(readingQuiz?.resources?.type).toBe('reading');
    const listeningQuiz = quizzes.find((quiz) => quiz.id === 'special-listening');
    expect(listeningQuiz?.resources?.type).toBe('listening');

    // Every question id across all quizzes must be globally unique so saved attempts never collide.
    const allQuizQuestionIds = quizzes.flatMap((quiz) => getQuizQuestionPool(quiz).map((question) => question.id));
    expect(new Set(allQuizQuestionIds).size, 'quiz question ids should be globally unique').toBe(allQuizQuestionIds.length);
  });

  it('keeps the offline translator limitation message exact', () => {
    expect(UNKNOWN_WORDS_MESSAGE).toBe('Some words are not available in the offline dictionary yet.');
    expect(normalizePunctuation('“Hello” — it’s fine…')).toBe('"Hello" - it\'s fine…');
  });
});
