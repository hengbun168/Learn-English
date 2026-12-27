import { describe, expect, it } from 'vitest';
import type { AppData } from '@/types';
import {
  SCHEMA_VERSION,
  STORAGE_KEY,
  createDefaultData,
  loadAppData,
  migrateRawData,
  parseImportedData,
  resetLearningData,
  sanitizeAppData,
  sanitizeQuestionSnapshot,
  saveAppData,
  serializeBackup,
} from './schema';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    raw: () => map,
  };
}

function sampleData(): AppData {
  const data = createDefaultData();
  data.settings.displayName = 'Sokha';
  data.settings.dailyGoalMinutes = 30;
  data.progress.completedLessons['pre-a1-1'] = { completedAt: '2026-02-01T08:00:00.000Z', bestScore: 85 };
  data.vocabulary.favorites = ['hello'];
  data.quizzes.certificates.push({
    id: 'cert_1',
    quizId: 'assessment-pre-a1',
    quizTitle: 'Pre-A1 Level Assessment',
    kind: 'assessment',
    levelId: 'pre-a1',
    levelLabel: 'Pre-A1 Foundation',
    recipientName: 'Sokha',
    score: 90,
    issuedAt: '2026-02-02T09:00:00.000Z',
    reference: 'FONZY-TEST1234',
  });
  return data;
}

describe('LocalStorage schema and backups', () => {
  it('returns defaults when storage is empty', () => {
    const storage = createMemoryStorage();
    const loaded = loadAppData(storage);
    expect(loaded.fresh).toBe(true);
    expect(loaded.error).toBeUndefined();
    expect(loaded.data.version).toBe(SCHEMA_VERSION);
    expect(loaded.data.settings.theme).toBe('light');
    expect(loaded.data.progress.completedLessons).toEqual({});
  });

  it('saves and loads a round trip through storage', () => {
    const storage = createMemoryStorage();
    const data = sampleData();
    const saved = saveAppData(data, storage);
    expect(saved.ok).toBe(true);
    expect(storage.raw().has(STORAGE_KEY)).toBe(true);

    const loaded = loadAppData(storage);
    expect(loaded.fresh).toBe(false);
    expect(loaded.error).toBeUndefined();
    expect(loaded.data.settings.displayName).toBe('Sokha');
    expect(loaded.data.progress.completedLessons['pre-a1-1']).toEqual(data.progress.completedLessons['pre-a1-1']);
    expect(loaded.data.quizzes.certificates).toHaveLength(1);
    expect(loaded.data.vocabulary.favorites).toEqual(['hello']);
  });

  it('recovers safely from corrupt or future data', () => {
    const corrupt = loadAppData(createMemoryStorage({ [STORAGE_KEY]: '{not-json' }));
    expect(corrupt.fresh).toBe(true);
    expect(corrupt.error).toBeTruthy();
    expect(corrupt.data.progress.completedLessons).toEqual({});

    const future = loadAppData(
      createMemoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: SCHEMA_VERSION + 1 }) }),
    );
    expect(future.fresh).toBe(true);
    expect(future.error).toMatch(/newer version/i);
  });

  it('sanitizes out-of-range settings and malformed collections', () => {
    const sanitized = sanitizeAppData({
      version: 1,
      settings: {
        language: 'fr',
        theme: 'neon',
        dailyGoalMinutes: 9999,
        dailyVocabGoal: -5,
        speechRate: 9,
        notifications: { dailyReminder: false, soundEffects: 'yes' },
      },
      progress: { completedLessons: { bad: 'nope', ok: { completedAt: '2026-01-01T00:00:00.000Z' } } },
      vocabulary: { favorites: ['a', 'a', 42] },
      quizzes: { history: [{ id: 'broken' }], certificates: 'nope' },
    });
    expect(sanitized.settings.language).toBe('en');
    expect(sanitized.settings.theme).toBe('light');
    expect(sanitized.settings.dailyGoalMinutes).toBe(180);
    expect(sanitized.settings.dailyVocabGoal).toBe(1);
    expect(sanitized.settings.speechRate).toBe(1.5);
    expect(sanitized.settings.notifications.dailyReminder).toBe(false);
    expect(sanitized.settings.notifications.soundEffects).toBe(true);
    expect(sanitized.progress.completedLessons.ok).toBeTruthy();
    expect(sanitized.progress.completedLessons.bad).toBeUndefined();
    expect(sanitized.vocabulary.favorites).toEqual(['a']);
    expect(sanitized.quizzes.history).toEqual([]);
    expect(sanitized.quizzes.certificates).toEqual([]);
  });

  it('migrates version 0 prototype backups and validates imports', () => {
    const legacy = {
      version: 0,
      completedLessons: ['pre-a1-1', 'pre-a1-1'],
      lastLessonId: 'pre-a1-1',
      favorites: ['hello', 'hello'],
      settings: { displayName: 'Dara' },
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const migrated = migrateRawData(legacy) as { version: number; progress: { lastLessonId: string } };
    expect(migrated.version).toBe(1);
    expect(migrated.progress.lastLessonId).toBe('pre-a1-1');

    const parsed = parseImportedData(JSON.stringify(legacy));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.settings.displayName).toBe('Dara');
      expect(Object.keys(parsed.data.progress.completedLessons)).toEqual(['pre-a1-1']);
      expect(parsed.data.vocabulary.favorites).toEqual(['hello']);
    }
  });

  it('accepts serialized backups and the optional envelope, and rejects bad input', () => {
    const data = sampleData();
    const direct = parseImportedData(serializeBackup(data));
    expect(direct.ok).toBe(true);

    const envelope = parseImportedData(JSON.stringify({ app: 'fonzy-english-academy', data }));
    expect(envelope.ok).toBe(true);
    if (envelope.ok) expect(envelope.data.settings.displayName).toBe('Sokha');

    expect(parseImportedData('{oops').ok).toBe(false);
    expect(parseImportedData('[]').ok).toBe(false);
    expect(parseImportedData(JSON.stringify({ hello: 'world' })).ok).toBe(false);
    const newer = parseImportedData(JSON.stringify({ ...data, version: SCHEMA_VERSION + 1 }));
    expect(newer.ok).toBe(false);
    if (!newer.ok) expect(newer.error).toMatch(/newer version/i);
  });

  it('resets learning progress while keeping settings', () => {
    const data = sampleData();
    data.vocabulary.learned['hello'] = '2026-02-01T00:00:00.000Z';
    data.translator.customEntries.push({ id: 'c1', en: 'Fonzy', km: 'ហ្វុងហ្ស៊ី', createdAt: '2026-01-01T00:00:00.000Z' });
    data.activity.dailySeconds['2026-02-01'] = 600;
    const reset = resetLearningData(data);
    expect(reset.settings.displayName).toBe('Sokha');
    expect(reset.settings.dailyGoalMinutes).toBe(30);
    expect(reset.progress.completedLessons).toEqual({});
    expect(reset.vocabulary).toEqual(createDefaultData().vocabulary);
    expect(reset.quizzes).toEqual({ history: [], certificates: [] });
    expect(reset.translator).toEqual({ history: [], customEntries: [] });
    expect(reset.activity.dailySeconds).toEqual({});
  });

  it('validates saved question snapshots defensively', () => {
    const mc = sanitizeQuestionSnapshot({
      id: 'q1',
      type: 'multiple-choice',
      prompt: 'Pick one',
      options: ['A', 'B'],
      answer: 'A',
      explanation: 'Because.',
    });
    expect(mc).toMatchObject({ id: 'q1', type: 'multiple-choice', answer: 'A' });
    expect(sanitizeQuestionSnapshot({ id: 'q2', type: 'multiple-choice', prompt: 'Pick', options: ['A'], answer: 'B' })).toBeNull();
    expect(sanitizeQuestionSnapshot({ id: 'q3', type: 'true-false', prompt: 'Yes?', answer: 'true' })).toBeNull();
    expect(sanitizeQuestionSnapshot({ id: 'q4', type: 'matching', prompt: 'Match', pairs: [{ left: 'a', right: '' }] })).toBeNull();
    expect(sanitizeQuestionSnapshot(null)).toBeNull();
  });
});
