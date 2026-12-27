import { describe, expect, it } from 'vitest';
import type { CustomDictionaryEntry } from '@/types';
import {
  UNKNOWN_WORDS_MESSAGE,
  detectLanguage,
  modeDescription,
  searchDictionary,
  suggestDirection,
  translateText,
} from './engine';

const customEntry: CustomDictionaryEntry = {
  id: 'custom-fonzy',
  en: 'Fonzy',
  km: 'ហ្វុងហ្ស៊ី',
  note: 'Academy name',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('offline translation engine', () => {
  it('detects Khmer and English input', () => {
    expect(detectLanguage('សួស្តី')).toBe('km');
    expect(detectLanguage('Hello there')).toBe('en');
    expect(suggestDirection('Thank you')).toEqual({ sourceLang: 'en', targetLang: 'km' });
    expect(suggestDirection('អរគុណ')).toEqual({ sourceLang: 'km', targetLang: 'en' });
  });

  it('returns an empty result for empty input without warnings', () => {
    const result = translateText('   ', 'en');
    expect(result.translatedText).toBe('');
    expect(result.unknownWords).toEqual([]);
    expect(result.mode).toBe('dictionary');
  });

  it('matches a complete phrase from the phrase book', () => {
    const result = translateText('Hello', 'en');
    expect(result.mode).toBe('exact-phrase');
    expect(result.unknownWords).toEqual([]);
    expect(result.translatedText.length).toBeGreaterThan(0);
    expect(result.matchedTerms.some((term) => term.kind === 'phrase')).toBe(true);
  });

  it('never invents a translation for unknown words and keeps them flagged', () => {
    const result = translateText('Hello qzxqzx', 'en');
    expect(result.unknownWords).toContain('qzxqzx');
    expect(result.translatedText).toContain('qzxqzx');
    expect(result.mode).toBe('partial');
    expect(modeDescription(result.mode)).toBe(UNKNOWN_WORDS_MESSAGE);
    expect(UNKNOWN_WORDS_MESSAGE).toBe('Some words are not available in the offline dictionary yet.');
  });

  it('does not label word-by-word output as a full sentence translation', () => {
    const result = translateText('learn', 'en');
    expect(result.translatedText.length).toBeGreaterThan(0);
    expect(modeDescription(result.mode)).toMatch(/not a full sentence translation|offline dictionary|offline phrase book/i);
  });

  it('uses custom entries and lets them override built-in entries', () => {
    const result = translateText('Fonzy', 'en', [customEntry]);
    expect(result.translatedText).toBe(customEntry.km);
    expect(result.unknownWords).toEqual([]);
    expect(result.mode).toBe('dictionary');

    const reverse = translateText(customEntry.km, 'km', [customEntry]);
    expect(reverse.translatedText.toLowerCase()).toBe('fonzy');
    expect(reverse.unknownWords).toEqual([]);
  });

  it('handles Khmer terminal punctuation when translating to English', () => {
    const result = translateText(`${customEntry.km}។`, 'km', [customEntry]);
    expect(result.translatedText.trim().endsWith('.')).toBe(true);
    expect(result.translatedText.toLowerCase()).toContain('fonzy');
  });

  it('translates multiple lines independently and preserves line breaks', () => {
    const result = translateText('Hello\nThank you', 'en');
    expect(result.translatedText.split('\n')).toHaveLength(2);
    expect(result.translatedText.split('\n').every((line) => line.trim().length > 0)).toBe(true);
    expect(result.unknownWords).toEqual([]);
  });

  it('searches the merged dictionary and returns useful records', () => {
    const results = searchDictionary('learn', []);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((item) => item.en.toLowerCase() === 'learn')).toBe(true);

    const customResults = searchDictionary('Fonzy', [customEntry]);
    expect(customResults[0]).toMatchObject({ en: 'Fonzy', km: customEntry.km, source: 'custom' });
    expect(searchDictionary('   ', [])).toEqual([]);
  });
});
