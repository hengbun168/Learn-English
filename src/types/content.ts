/** Shared domain types for FONZY ENGLISH ACADEMY. */

export type LevelId = 'pre-a1' | 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export interface Level {
  id: LevelId;
  number: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  cefr: string;
  name: string;
  nameKm: string;
  tagline: string;
  description: string;
  descriptionKm: string;
  focus: string[];
}

export interface LessonVocab {
  en: string;
  km: string;
  ipa: string;
  type: string;
  example: string;
  exampleKm: string;
}

export interface ExampleSentence {
  en: string;
  km: string;
}

/* ---------------------------------- Questions --------------------------------- */

export type QuestionType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'true-false'
  | 'matching'
  | 'word-order'
  | 'translation';

interface QuestionBase {
  id: string;
  instruction?: string;
  prompt: string;
  explanation: string;
  /** Optional text the browser can read aloud (listening-style questions). */
  audioText?: string;
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple-choice';
  options: string[];
  answer: string;
}

export interface FillBlankQuestion extends QuestionBase {
  type: 'fill-blank';
  answer: string;
  accepted?: string[];
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'true-false';
  answer: boolean;
}

export interface MatchingQuestion extends QuestionBase {
  type: 'matching';
  pairs: { left: string; right: string }[];
}

export interface WordOrderQuestion extends QuestionBase {
  type: 'word-order';
  /** Words in a scrambled order, shown as chips. Punctuation stays attached to its word. */
  words: string[];
  answer: string;
  accepted?: string[];
}

export interface TranslationQuestion extends QuestionBase {
  type: 'translation';
  answer: string;
  accepted?: string[];
  sourceLang?: 'en' | 'km';
}

export type Question =
  | MultipleChoiceQuestion
  | FillBlankQuestion
  | TrueFalseQuestion
  | MatchingQuestion
  | WordOrderQuestion
  | TranslationQuestion;

export type AnswerValue = string | boolean | Record<string, string>;

export type AnswerMap = Record<string, AnswerValue | undefined>;

/* --------------------------------- Curriculum -------------------------------- */

export interface Lesson {
  id: string;
  levelId: LevelId;
  order: number;
  title: string;
  titleKm: string;
  summary: string;
  durationMinutes: number;
  objectives: string[];
  objectivesKm: string[];
  explanationEn: string[];
  explanationKm: string[];
  vocab: LessonVocab[];
  pronunciationTips: string[];
  examples: ExampleSentence[];
  practice: Question[];
  quiz: Question[];
}

/* -------------------------------- Vocabulary -------------------------------- */

export type VocabularyCategory =
  | 'Daily English'
  | 'Family'
  | 'Food'
  | 'Education'
  | 'Technology'
  | 'Programming'
  | 'Business'
  | 'Travel'
  | 'Finance'
  | 'Health'
  | 'Professional English';

export interface VocabularyWord {
  id: string;
  word: string;
  khmer: string;
  pronunciation: string;
  partOfSpeech: string;
  category: VocabularyCategory;
  example: string;
  exampleKhmer: string;
}

/* ---------------------------------- Grammar --------------------------------- */

export interface GrammarMistake {
  wrong: string;
  right: string;
  whyEn: string;
  whyKm: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  titleKm: string;
  level: LevelId;
  summaryEn: string;
  summaryKm: string;
  explanationEn: string[];
  explanationKm: string[];
  examples: ExampleSentence[];
  commonMistakes: GrammarMistake[];
  exercises: Question[];
  tips: string[];
}

/* ---------------------------------- Reading --------------------------------- */

export interface ReadingPassage {
  id: string;
  title: string;
  titleKm: string;
  level: LevelId;
  kind: 'Story' | 'Conversation' | 'Article';
  minutes: number;
  summary: string;
  paragraphs: { en: string; km: string }[];
  vocab: { en: string; km: string; note?: string }[];
  questions: Question[];
}

/* --------------------------------- Listening -------------------------------- */

export interface ListeningLine {
  speaker: string;
  text: string;
}

export interface ListeningLesson {
  id: string;
  title: string;
  titleKm: string;
  level: LevelId;
  minutes: number;
  description: string;
  descriptionKm: string;
  lines: ListeningLine[];
  keyPhrases: { en: string; km: string }[];
  questions: Question[];
}

/* ---------------------------------- Writing --------------------------------- */

export type WritingExerciseType =
  | 'alphabet'
  | 'spelling'
  | 'sentence'
  | 'grammar'
  | 'paragraph'
  | 'story'
  | 'email'
  | 'professional';

export interface WritingRequirement {
  label: string;
  patterns: RegExp[];
}

export interface WritingExercise {
  id: string;
  type: WritingExerciseType;
  title: string;
  titleKm: string;
  level: LevelId;
  instructions: string;
  instructionsKm: string;
  prompt: string;
  hint?: string;
  expectedAnswer?: string;
  acceptedAnswers?: string[];
  modelAnswer: string;
  minWords?: number;
  maxWords?: number;
  minSentences?: number;
  requirements?: WritingRequirement[];
  checklist?: string[];
}

/* -------------------------------- Speaking ---------------------------------- */

export interface SpeakingPhrase {
  id: string;
  text: string;
  translationKm: string;
  level: LevelId;
  focus: string;
  tip: string;
}

/* ---------------------------------- Quizzes --------------------------------- */

export interface QuizResource {
  type: 'reading' | 'listening';
  title: string;
  text?: string;
  lines?: ListeningLine[];
}

export interface QuizDefinition {
  id: string;
  title: string;
  description: string;
  kind: 'assessment' | 'special';
  levelId?: LevelId;
  badgeLabel: string;
  passScore: number;
  /** Fixed questions, or a pool from which randomCount questions are sampled. */
  questions?: Question[];
  pool?: Question[];
  randomCount?: number;
  resources?: QuizResource;
  /** Mix order of the fixed questions as well. */
  shuffle?: boolean;
}

/* ----------------------------------- FAQ ------------------------------------ */

export interface FaqItem {
  question: string;
  answer: string;
}
