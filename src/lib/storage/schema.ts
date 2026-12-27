import type {
  AppData,
  AppLanguage,
  AppSettings,
  CardSchedule,
  Certificate,
  CustomDictionaryEntry,
  CustomWordList,
  FlashcardRating,
  LessonProgress,
  LessonStepProgress,
  ListeningProgress,
  ProgressState,
  QuizAttempt,
  ReadingProgress,
  ReviewLogEntry,
  SpeakingPractice,
  ThemePreference,
  TranslationHistoryItem,
  TranslatorState,
  VocabularyState,
  WritingProgress,
} from '@/types';
import { clamp } from '@/lib/utils';
import type { Question } from '@/types';

export const STORAGE_KEY = 'fonzy-academy-data';
export const SCHEMA_VERSION = 1;
export const MINUTES_GOAL_OPTIONS = [10, 15, 20, 30, 45, 60, 90] as const;
export const VOCAB_GOAL_OPTIONS = [5, 10, 15, 20, 30] as const;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): UnknownRecord {
  return isRecord(value) ? value : {};
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function uniqueStrings(value: unknown): string[] {
  return Array.from(new Set(asStringArray(value)));
}

export function createDefaultSettings(): AppSettings {
  return {
    language: 'en',
    theme: 'light',
    dailyGoalMinutes: 20,
    dailyVocabGoal: 10,
    speechRate: 0.95,
    voiceURI: '',
    displayName: '',
    notifications: {
      dailyReminder: true,
      soundEffects: true,
      resultToasts: true,
    },
  };
}

export function createDefaultProgress(): ProgressState {
  return {
    completedLessons: {},
    lessonSteps: {},
    lastLessonId: null,
    grammarStudied: {},
    readingCompleted: {},
    listeningCompleted: {},
    speakingPracticed: {},
    writingCompleted: {},
  };
}

export function createDefaultVocabulary(): VocabularyState {
  return {
    favorites: [],
    learned: {},
    difficult: {},
    cardProgress: {},
    reviewLog: [],
    dailyReviewed: {},
    customLists: [],
  };
}

export function createDefaultTranslator(): TranslatorState {
  return {
    history: [],
    customEntries: [],
  };
}

export function createDefaultData(): AppData {
  return {
    version: SCHEMA_VERSION,
    settings: createDefaultSettings(),
    progress: createDefaultProgress(),
    vocabulary: createDefaultVocabulary(),
    quizzes: { history: [], certificates: [] },
    translator: createDefaultTranslator(),
    activity: { dailySeconds: {} },
  };
}

/* --------------------------------- Sanitizers -------------------------------- */

function sanitizeSettings(value: unknown): AppSettings {
  const defaults = createDefaultSettings();
  const raw = asRecord(value);
  const language: AppLanguage = raw.language === 'km' || raw.language === 'en' ? raw.language : defaults.language;
  const theme: ThemePreference =
    raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : defaults.theme;
  const minutes = asNumber(raw.dailyGoalMinutes, defaults.dailyGoalMinutes);
  const vocabGoal = asNumber(raw.dailyVocabGoal, defaults.dailyVocabGoal);
  const notifications = asRecord(raw.notifications);

  return {
    language,
    theme,
    dailyGoalMinutes: Number.isFinite(minutes) ? clamp(Math.round(minutes), 5, 180) : defaults.dailyGoalMinutes,
    dailyVocabGoal: Number.isFinite(vocabGoal) ? clamp(Math.round(vocabGoal), 1, 100) : defaults.dailyVocabGoal,
    speechRate: clamp(asNumber(raw.speechRate, defaults.speechRate), 0.5, 1.5),
    voiceURI: asString(raw.voiceURI, ''),
    displayName: asString(raw.displayName, '').slice(0, 60),
    notifications: {
      dailyReminder: asBoolean(notifications.dailyReminder, defaults.notifications.dailyReminder),
      soundEffects: asBoolean(notifications.soundEffects, defaults.notifications.soundEffects),
      resultToasts: asBoolean(notifications.resultToasts, defaults.notifications.resultToasts),
    },
  };
}

function sanitizeCompletedLessons(value: unknown): Record<string, LessonProgress> {
  const result: Record<string, LessonProgress> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id || !isRecord(raw)) continue;
    const bestScore = typeof raw.bestScore === 'number' ? clamp(Math.round(raw.bestScore), 0, 100) : undefined;
    result[id] = {
      completedAt: asString(raw.completedAt, new Date().toISOString()),
      ...(bestScore !== undefined ? { bestScore } : {}),
    };
  }
  return result;
}

function sanitizeLessonSteps(value: unknown): Record<string, LessonStepProgress> {
  const result: Record<string, LessonStepProgress> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id || !isRecord(raw)) continue;
    result[id] = {
      step: Math.max(0, Math.round(asNumber(raw.step, 0))),
      updatedAt: asString(raw.updatedAt, new Date().toISOString()),
    };
  }
  return result;
}

function sanitizeReading(value: unknown): Record<string, ReadingProgress> {
  const result: Record<string, ReadingProgress> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id || !isRecord(raw)) continue;
    result[id] = {
      completedAt: asString(raw.completedAt, new Date().toISOString()),
      score: Math.max(0, Math.round(asNumber(raw.score, 0))),
      total: Math.max(0, Math.round(asNumber(raw.total, 0))),
    };
  }
  return result;
}

function sanitizeListening(value: unknown): Record<string, ListeningProgress> {
  return sanitizeReading(value) as Record<string, ListeningProgress>;
}

function sanitizeSpeaking(value: unknown): Record<string, SpeakingPractice> {
  const result: Record<string, SpeakingPractice> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id || !isRecord(raw)) continue;
    result[id] = {
      count: Math.max(0, Math.round(asNumber(raw.count, 0))),
      lastPracticedAt: asString(raw.lastPracticedAt, new Date().toISOString()),
    };
  }
  return result;
}

function sanitizeWriting(value: unknown): Record<string, WritingProgress> {
  const result: Record<string, WritingProgress> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id || !isRecord(raw)) continue;
    result[id] = {
      completedAt: asString(raw.completedAt, new Date().toISOString()),
      attempts: Math.max(0, Math.round(asNumber(raw.attempts, 0))),
      bestPassedChecks: Math.max(0, Math.round(asNumber(raw.bestPassedChecks, 0))),
      totalChecks: Math.max(0, Math.round(asNumber(raw.totalChecks, 0))),
    };
  }
  return result;
}

function sanitizeStringDateRecord(value: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [id, raw] of Object.entries(asRecord(value))) {
    if (!id) continue;
    result[id] = asString(raw, '');
  }
  return result;
}

function sanitizeProgress(value: unknown): ProgressState {
  const raw = asRecord(value);
  const lastLessonId = raw.lastLessonId;
  return {
    completedLessons: sanitizeCompletedLessons(raw.completedLessons),
    lessonSteps: sanitizeLessonSteps(raw.lessonSteps),
    lastLessonId: typeof lastLessonId === 'string' && lastLessonId ? lastLessonId : null,
    grammarStudied: sanitizeStringDateRecord(raw.grammarStudied),
    readingCompleted: sanitizeReading(raw.readingCompleted),
    listeningCompleted: sanitizeListening(raw.listeningCompleted),
    speakingPracticed: sanitizeSpeaking(raw.speakingPracticed),
    writingCompleted: sanitizeWriting(raw.writingCompleted),
  };
}

const RATINGS: FlashcardRating[] = ['again', 'hard', 'good', 'easy'];

function sanitizeCardProgress(value: unknown): Record<string, CardSchedule> {
  const result: Record<string, CardSchedule> = {};
  for (const [wordId, raw] of Object.entries(asRecord(value))) {
    if (!wordId || !isRecord(raw)) continue;
    const intervalDays = Math.max(0, asNumber(raw.intervalDays, 0));
    result[wordId] = {
      wordId,
      box: clamp(Math.round(asNumber(raw.box, 0)), 0, 8),
      ease: clamp(asNumber(raw.ease, 2.3), 1.3, 3.2),
      intervalDays,
      dueAt: asString(raw.dueAt, new Date(0).toISOString()),
      lastReviewedAt: typeof raw.lastReviewedAt === 'string' ? raw.lastReviewedAt : null,
      reps: Math.max(0, Math.round(asNumber(raw.reps, 0))),
      lapses: Math.max(0, Math.round(asNumber(raw.lapses, 0))),
    };
  }
  return result;
}

function sanitizeReviewLog(value: unknown): ReviewLogEntry[] {
  if (!Array.isArray(value)) return [];
  const logs: ReviewLogEntry[] = [];
  for (const raw of value.slice(-1000)) {
    if (!isRecord(raw)) continue;
    const rating = RATINGS.includes(raw.rating as FlashcardRating) ? (raw.rating as FlashcardRating) : null;
    if (!rating || typeof raw.wordId !== 'string') continue;
    logs.push({
      wordId: raw.wordId,
      rating,
      reviewedAt: asString(raw.reviewedAt, new Date(0).toISOString()),
      intervalDays: Math.max(0, asNumber(raw.intervalDays, 0)),
      box: clamp(Math.round(asNumber(raw.box, 0)), 0, 8),
    });
  }
  return logs;
}

function sanitizeDailyReviewed(value: unknown): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const [date, words] of Object.entries(asRecord(value))) {
    if (!date) continue;
    result[date] = uniqueStrings(words);
  }
  return result;
}

function sanitizeCustomLists(value: unknown): CustomWordList[] {
  if (!Array.isArray(value)) return [];
  const lists: CustomWordList[] = [];
  for (const raw of value) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') continue;
    const name = raw.name.trim().slice(0, 50);
    if (!name) continue;
    lists.push({
      id: raw.id,
      name,
      wordIds: uniqueStrings(raw.wordIds),
      createdAt: asString(raw.createdAt, new Date().toISOString()),
    });
  }
  return lists.slice(0, 50);
}

function sanitizeVocabulary(value: unknown): VocabularyState {
  const raw = asRecord(value);
  return {
    favorites: uniqueStrings(raw.favorites),
    learned: sanitizeStringDateRecord(raw.learned),
    difficult: sanitizeStringDateRecord(raw.difficult),
    cardProgress: sanitizeCardProgress(raw.cardProgress),
    reviewLog: sanitizeReviewLog(raw.reviewLog),
    dailyReviewed: sanitizeDailyReviewed(raw.dailyReviewed),
    customLists: sanitizeCustomLists(raw.customLists),
  };
}

/** Imports can contain question snapshots inside quiz history; keep only safe, well-formed shapes. */
export function sanitizeQuestionSnapshot(value: unknown): Question | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const prompt = asString(value.prompt);
  const explanation = asString(value.explanation);
  const type = asString(value.type);
  if (!id || !prompt) return null;
  const base = {
    id,
    prompt,
    explanation,
    ...(typeof value.instruction === 'string' ? { instruction: value.instruction } : {}),
    ...(typeof value.audioText === 'string' ? { audioText: value.audioText } : {}),
  };

  switch (type) {
    case 'multiple-choice': {
      const options = asStringArray(value.options);
      const answer = asString(value.answer);
      if (options.length < 2 || !options.includes(answer)) return null;
      return { ...base, type, options, answer };
    }
    case 'fill-blank': {
      const answer = asString(value.answer);
      if (!answer) return null;
      return { ...base, type, answer, accepted: asStringArray(value.accepted) };
    }
    case 'true-false': {
      if (typeof value.answer !== 'boolean') return null;
      return { ...base, type, answer: value.answer };
    }
    case 'matching': {
      if (!Array.isArray(value.pairs)) return null;
      const pairs = value.pairs
        .filter(isRecord)
        .map((pair) => ({ left: asString(pair.left), right: asString(pair.right) }))
        .filter((pair) => pair.left && pair.right);
      if (pairs.length === 0) return null;
      return { ...base, type, pairs };
    }
    case 'word-order': {
      const words = asStringArray(value.words);
      const answer = asString(value.answer);
      if (!answer || words.length === 0) return null;
      return { ...base, type, words, answer, accepted: asStringArray(value.accepted) };
    }
    case 'translation': {
      const answer = asString(value.answer);
      if (!answer) return null;
      return {
        ...base,
        type,
        answer,
        accepted: asStringArray(value.accepted),
        ...(value.sourceLang === 'km' || value.sourceLang === 'en' ? { sourceLang: value.sourceLang } : {}),
      };
    }
    default:
      return null;
  }
}

function sanitizeAttempts(value: unknown): QuizAttempt[] {
  if (!Array.isArray(value)) return [];
  const attempts: QuizAttempt[] = [];
  for (const raw of value.slice(0, 150)) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.quizId !== 'string') continue;
    attempts.push({
      id: raw.id,
      quizId: raw.quizId,
      quizTitle: asString(raw.quizTitle, 'Quiz'),
      kind: raw.kind === 'assessment' ? 'assessment' : 'special',
      ...(raw.levelId === 'pre-a1' ||
      raw.levelId === 'a1' ||
      raw.levelId === 'a2' ||
      raw.levelId === 'b1' ||
      raw.levelId === 'b2' ||
      raw.levelId === 'c1' ||
      raw.levelId === 'c2'
        ? { levelId: raw.levelId }
        : {}),
      score: clamp(Math.round(asNumber(raw.score, 0)), 0, 100),
      correct: Math.max(0, Math.round(asNumber(raw.correct, 0))),
      total: Math.max(1, Math.round(asNumber(raw.total, 1))),
      passed: asBoolean(raw.passed, false),
      durationSeconds: Math.max(0, Math.round(asNumber(raw.durationSeconds, 0))),
      completedAt: asString(raw.completedAt, new Date().toISOString()),
      incorrectQuestions: Array.isArray(raw.incorrectQuestions)
        ? raw.incorrectQuestions
            .map(sanitizeQuestionSnapshot)
            .filter((q): q is Question => q !== null)
        : [],
      ...(typeof raw.retryOf === 'string' ? { retryOf: raw.retryOf } : {}),
    });
  }
  return attempts;
}

function sanitizeCertificates(value: unknown): Certificate[] {
  if (!Array.isArray(value)) return [];
  const certs: Certificate[] = [];
  for (const raw of value) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.quizId !== 'string') continue;
    certs.push({
      id: raw.id,
      quizId: raw.quizId,
      quizTitle: asString(raw.quizTitle, 'Certificate'),
      kind: raw.kind === 'assessment' ? 'assessment' : 'special',
      ...(typeof raw.levelId === 'string' ? { levelId: raw.levelId as Certificate['levelId'] } : {}),
      ...(typeof raw.levelLabel === 'string' ? { levelLabel: raw.levelLabel } : {}),
      recipientName: asString(raw.recipientName, 'Fonzy Learner'),
      score: clamp(Math.round(asNumber(raw.score, 0)), 0, 100),
      issuedAt: asString(raw.issuedAt, new Date().toISOString()),
      reference: asString(raw.reference, 'FONZY-LOCAL'),
    });
  }
  return certs.slice(0, 100);
}

function sanitizeTranslationHistory(value: unknown): TranslationHistoryItem[] {
  if (!Array.isArray(value)) return [];
  const items: TranslationHistoryItem[] = [];
  for (const raw of value) {
    if (!isRecord(raw) || typeof raw.sourceText !== 'string' || typeof raw.translatedText !== 'string') continue;
    const sourceLang = raw.sourceLang === 'km' ? 'km' : 'en';
    const mode = raw.mode;
    if (mode !== 'exact-phrase' && mode !== 'dictionary' && mode !== 'word-by-word' && mode !== 'partial') continue;
    items.push({
      id: asString(raw.id, `tr_${items.length}`),
      sourceText: raw.sourceText,
      translatedText: raw.translatedText,
      sourceLang,
      targetLang: sourceLang === 'en' ? 'km' : 'en',
      mode,
      createdAt: asString(raw.createdAt, new Date().toISOString()),
      favorite: asBoolean(raw.favorite, false),
    });
  }
  return items.slice(0, 60);
}

function sanitizeCustomEntries(value: unknown): CustomDictionaryEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: CustomDictionaryEntry[] = [];
  for (const raw of value) {
    if (!isRecord(raw) || typeof raw.en !== 'string' || typeof raw.km !== 'string') continue;
    const en = raw.en.trim().slice(0, 120);
    const km = raw.km.trim().slice(0, 240);
    if (!en || !km) continue;
    entries.push({
      id: asString(raw.id, `custom_${entries.length}`),
      en,
      km,
      ...(typeof raw.note === 'string' && raw.note.trim() ? { note: raw.note.trim().slice(0, 240) } : {}),
      createdAt: asString(raw.createdAt, new Date().toISOString()),
    });
  }
  return entries.slice(0, 500);
}

function sanitizeTranslator(value: unknown): TranslatorState {
  const raw = asRecord(value);
  return {
    history: sanitizeTranslationHistory(raw.history),
    customEntries: sanitizeCustomEntries(raw.customEntries),
  };
}

function sanitizeActivity(value: unknown): AppData['activity'] {
  const raw = asRecord(value);
  const dailySeconds: Record<string, number> = {};
  for (const [date, seconds] of Object.entries(asRecord(raw.dailySeconds))) {
    if (!date) continue;
    const safe = asNumber(seconds, 0);
    if (safe > 0) dailySeconds[date] = Math.min(safe, 60 * 60 * 16);
  }
  return { dailySeconds };
}

/**
 * Validate unknown data and merge it over defaults. Never throws; malformed fields
 * are dropped or reset so a corrupted backup cannot crash the app.
 */
export function sanitizeAppData(input: unknown): AppData {
  const raw = asRecord(input);
  return {
    version: SCHEMA_VERSION,
    settings: sanitizeSettings(raw.settings),
    progress: sanitizeProgress(raw.progress),
    vocabulary: sanitizeVocabulary(raw.vocabulary),
    quizzes: {
      history: sanitizeAttempts(asRecord(raw.quizzes).history),
      certificates: sanitizeCertificates(asRecord(raw.quizzes).certificates),
    },
    translator: sanitizeTranslator(raw.translator),
    activity: sanitizeActivity(raw.activity),
  };
}

/* --------------------------------- Migration --------------------------------- */

/**
 * Version 0 was a small prototype backup format with flat arrays. It is migrated
 * field-by-field into the current schema. Unknown shapes are left for validation
 * to reject.
 */
export function migrateRawData(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  const wrapped = raw.app === 'fonzy-english-academy' && isRecord(raw.data) ? raw.data : raw;
  const version = asNumber(wrapped.version, NaN);
  if (version === 0) {
    const completed = asStringArray(wrapped.completedLessons);
    const legacyDate = asString(wrapped.createdAt, new Date(0).toISOString());
    return {
      version: 1,
      settings: asRecord(wrapped.settings),
      progress: {
        completedLessons: Object.fromEntries(completed.map((id) => [id, { completedAt: legacyDate }])),
        lastLessonId: typeof wrapped.lastLessonId === 'string' ? wrapped.lastLessonId : null,
      },
      vocabulary: {
        favorites: uniqueStrings(wrapped.favorites),
      },
      activity: asRecord(wrapped.activity),
    };
  }
  return wrapped;
}

export type ParseResult = { ok: true; data: AppData } | { ok: false; error: string };

/** Parse and validate exported backup text. */
export function parseImportedData(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON. Choose a Fonzy backup file.' };
  }
  if (!isRecord(raw)) {
    return { ok: false, error: 'This backup does not contain a Fonzy English Academy data object.' };
  }

  // Accept both raw backups and an optional { app, data } envelope.
  const candidate = raw.app === 'fonzy-english-academy' && isRecord(raw.data) ? raw.data : raw;
  if (raw.app === 'fonzy-english-academy' && !isRecord(raw.data)) {
    return { ok: false, error: 'The backup envelope is missing its data object.' };
  }
  const version = candidate.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) {
    return { ok: false, error: 'This file is missing a valid backup version.' };
  }
  if (version > SCHEMA_VERSION) {
    return {
      ok: false,
      error: 'This backup was created by a newer version of Fonzy English Academy and cannot be imported here.',
    };
  }
  const migrated = migrateRawData(candidate);
  const looksLikeBackup =
    isRecord(migrated) &&
    (isRecord(migrated.settings) ||
      isRecord(migrated.progress) ||
      isRecord(migrated.vocabulary) ||
      isRecord(migrated.quizzes) ||
      isRecord(migrated.translator) ||
      isRecord(migrated.activity));
  if (!looksLikeBackup) {
    return { ok: false, error: 'This JSON file does not look like a Fonzy English Academy backup.' };
  }
  return { ok: true, data: sanitizeAppData(migrated) };
}

export function serializeBackup(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

/** Restore all learning progress while keeping the learner's settings. */
export function resetLearningData(current: AppData): AppData {
  return {
    ...createDefaultData(),
    settings: current.settings,
  };
}

/* ---------------------------------- Storage ---------------------------------- */

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadAppData(storage: StorageLike | null = getBrowserStorage()): {
  data: AppData;
  fresh: boolean;
  error?: string;
} {
  if (!storage) return { data: createDefaultData(), fresh: true, error: 'Browser storage is not available.' };
  let text: string | null = null;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return { data: createDefaultData(), fresh: true, error: 'Browser storage could not be read.' };
  }
  if (!text) return { data: createDefaultData(), fresh: true };

  try {
    const raw: unknown = JSON.parse(text);
    if (!isRecord(raw) || typeof raw.version !== 'number') {
      return { data: createDefaultData(), fresh: true, error: 'Saved data was not recognised and was reset.' };
    }
    if (raw.version > SCHEMA_VERSION) {
      return {
        data: createDefaultData(),
        fresh: true,
        error: 'Saved data was created by a newer version of the app, so it was not loaded.',
      };
    }
    return { data: sanitizeAppData(migrateRawData(raw)), fresh: false };
  } catch {
    return { data: createDefaultData(), fresh: true, error: 'Saved data could not be read and was reset.' };
  }
}

export function saveAppData(
  data: AppData,
  storage: StorageLike | null = getBrowserStorage(),
): { ok: boolean; error?: string } {
  if (!storage) return { ok: false, error: 'Browser storage is not available.' };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not save to this browser. Storage may be full or blocked in private mode.',
    };
  }
}
