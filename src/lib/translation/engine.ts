import type { CustomDictionaryEntry } from '@/types';
import { VOCABULARY } from '@/data/vocabulary';
import { CORE_DICTIONARY, PHRASES } from '@/data/translations';
import { normalizePunctuation } from '@/lib/utils';

export type TranslationLang = 'en' | 'km';
export type TranslationMode = 'exact-phrase' | 'dictionary' | 'word-by-word' | 'partial';

export interface MatchedTerm {
  source: string;
  target: string;
  kind: 'word' | 'phrase';
}

export interface TranslationResult {
  sourceText: string;
  translatedText: string;
  sourceLang: TranslationLang;
  targetLang: TranslationLang;
  mode: TranslationMode;
  unknownWords: string[];
  matchedTerms: MatchedTerm[];
}

export interface DictionarySearchResult {
  en: string;
  km: string;
  pos?: string;
  note?: string;
  example?: string;
  exampleKm?: string;
  source: 'dictionary' | 'vocabulary' | 'phrase' | 'custom';
}

interface MergedRecord {
  en: string;
  km: string;
  sentenceKm?: string;
  pos?: string;
  note?: string;
  example?: string;
  exampleKm?: string;
  source: 'dictionary' | 'vocabulary' | 'phrase' | 'custom';
}

interface ReverseEntry {
  key: string;
  english: string;
  kind: 'word' | 'phrase';
}

interface PhraseMatcher {
  tokens: string[];
  record: MergedRecord;
}

interface TranslationIndex {
  wordsEn: Map<string, MergedRecord>;
  phrasesEn: Map<string, MergedRecord>;
  phrasesByFirst: Map<string, PhraseMatcher[]>;
  phrasesKmExact: Map<string, ReverseEntry>;
  wordsKmExact: Map<string, ReverseEntry>;
  reverseByFirst: Map<string, ReverseEntry[]>;
}

export const UNKNOWN_WORDS_MESSAGE = 'Some words are not available in the offline dictionary yet.';

const PUNCTUATION_CHARS = new Set(Array.from('.,?!;:"\'()[]{}…-–—/។៕៖'));
const KHMER_RANGE = /[\u1780-\u17FF]/;
const OPENING_PUNCT = /^[(\["']/;

const IRREGULAR_PLURALS: Record<string, string> = {
  children: 'child',
  men: 'man',
  women: 'woman',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  lives: 'life',
};

const PROPER_NOUNS =
  /\b(english|khmer|cambodia|america|american|france|french|china|chinese|thailand|thai|vietnam|vietnamese|japan|japanese|korea|korean|australia|england|britain|british|india|indian|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|siem reap|phnom penh|next\.js|react)\b/gi;

export function containsKhmer(text: string): boolean {
  return KHMER_RANGE.test(text);
}

export function detectLanguage(text: string): TranslationLang {
  return containsKhmer(text) ? 'km' : 'en';
}

export function normalizeEnglishKey(text: string): string {
  return normalizePunctuation(text)
    .toLowerCase()
    .replace(/[^a-z0-9']+/g, ' ')
    .replace(/^'+|'+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeKhmerKey(text: string): string {
  return normalizePunctuation(text)
    .replace(/\([^)]*\)/g, '')
    .replace(/[\s\u200B\u00A0។៕៖?!.,;:"'()[\]{}\-–—…/]/g, '')
    .trim();
}

function splitKhmerVariants(km: string): string[] {
  return km
    .split('/')
    .map((part) => normalizeKhmerKey(part))
    .filter((part) => part.length > 0 && part !== '—');
}

/* ------------------------------ Building records ----------------------------- */

function buildMergedRecords(customEntries: readonly CustomDictionaryEntry[]): MergedRecord[] {
  const byKey = new Map<string, MergedRecord>();

  // 1. Vocabulary (rich examples)
  for (const word of VOCABULARY) {
    const key = normalizeEnglishKey(word.word);
    if (!key) continue;
    byKey.set(key, {
      en: word.word,
      km: word.khmer,
      pos: word.partOfSpeech,
      example: word.example,
      exampleKm: word.exampleKhmer,
      source: 'vocabulary',
    });
  }

  // 2. Core dictionary overrides vocabulary meanings, keeping an example only if the Khmer matches.
  for (const entry of CORE_DICTIONARY) {
    const key = normalizeEnglishKey(entry.en);
    if (!key) continue;
    const previous = byKey.get(key);
    const keepExample = previous && previous.km === entry.km ? previous : undefined;
    byKey.set(key, {
      en: entry.en,
      km: entry.km,
      ...(entry.sentenceKm !== undefined ? { sentenceKm: entry.sentenceKm } : {}),
      ...(entry.pos ? { pos: entry.pos } : {}),
      ...(entry.note ? { note: entry.note } : {}),
      ...(keepExample?.example ? { example: keepExample.example, exampleKm: keepExample.exampleKm } : {}),
      source: 'dictionary',
    });
  }

  // 3. Common phrases override word entries when they share a key.
  for (const phrase of PHRASES) {
    const key = normalizeEnglishKey(phrase.en);
    if (!key) continue;
    const previous = byKey.get(key);
    const keepExample = previous && previous.km === phrase.km ? previous : undefined;
    byKey.set(key, {
      en: phrase.en,
      km: phrase.km,
      pos: 'phrase',
      ...(keepExample?.example ? { example: keepExample.example, exampleKm: keepExample.exampleKm } : {}),
      source: 'phrase',
    });
  }

  // 4. Learner's custom entries always win.
  for (const entry of customEntries) {
    const key = normalizeEnglishKey(entry.en);
    if (!key) continue;
    byKey.set(key, {
      en: entry.en.trim(),
      km: entry.km.trim(),
      ...(entry.note ? { note: entry.note } : {}),
      source: 'custom',
    });
  }

  return Array.from(byKey.values());
}

function buildIndex(customEntries: readonly CustomDictionaryEntry[]): TranslationIndex {
  const records = buildMergedRecords(customEntries);
  const wordsEn = new Map<string, MergedRecord>();
  const phrasesEn = new Map<string, MergedRecord>();
  const phrasesByFirst = new Map<string, PhraseMatcher[]>();

  for (const record of records) {
    const key = normalizeEnglishKey(record.en);
    const tokens = key.split(' ').filter(Boolean);
    if (tokens.length === 0) continue;
    if (tokens.length === 1) {
      wordsEn.set(key, record);
    } else {
      phrasesEn.set(key, record);
      const list = phrasesByFirst.get(tokens[0]) ?? [];
      list.push({ tokens, record });
      phrasesByFirst.set(tokens[0], list);
    }
  }
  for (const list of phrasesByFirst.values()) {
    list.sort((a, b) => b.tokens.length - a.tokens.length);
  }

  // Reverse maps: phrases first so natural phrase translations win, then core/vocab words.
  const phrasesKmExact = new Map<string, ReverseEntry>();
  const wordsKmExact = new Map<string, ReverseEntry>();
  const reverseByFirst = new Map<string, ReverseEntry[]>();
  const reverseSeen = new Set<string>();

  const addReverse = (entry: ReverseEntry, force = false) => {
    const target = entry.kind === 'phrase' ? phrasesKmExact : wordsKmExact;
    if (!target.has(entry.key)) target.set(entry.key, entry);
    if (force) target.set(entry.key, entry);
    if (!force && reverseSeen.has(entry.key)) return;
    reverseSeen.add(entry.key);
    const first = entry.key.charAt(0);
    const list = reverseByFirst.get(first) ?? [];
    if (force) {
      // A custom entry with the same Khmer spelling must win the reverse lookup.
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].key === entry.key) list.splice(i, 1);
      }
    }
    list.push(entry);
    reverseByFirst.set(first, list);
  };

  // Phrases (ordered from the phrase book)
  for (const phrase of PHRASES) {
    for (const variant of Array.from(new Set([phrase.km, ...(phrase.kmAlt ?? [])]))) {
      const keys = splitKhmerVariants(variant);
      for (const key of keys) {
        if (!key) continue;
        addReverse({ key, english: phrase.en, kind: 'phrase' });
      }
    }
  }
  // Core dictionary words (single and multiword)
  for (const entry of CORE_DICTIONARY) {
    if (entry.km === '—' || entry.km === '') continue;
    const kind = entry.en.trim().split(/\s+/).length > 1 ? 'phrase' : 'word';
    for (const key of splitKhmerVariants(entry.km)) {
      addReverse({ key, english: entry.en, kind });
    }
  }
  // Vocabulary
  for (const word of VOCABULARY) {
    const kind = word.word.trim().split(/\s+/).length > 1 ? 'phrase' : 'word';
    for (const key of splitKhmerVariants(word.khmer)) {
      addReverse({ key, english: word.word, kind });
    }
  }
  // Custom entries always override reverse lookups.
  for (const entry of customEntries) {
    const kind = entry.en.trim().split(/\s+/).length > 1 ? 'phrase' : 'word';
    const key = normalizeKhmerKey(entry.km);
    if (key) {
      addReverse({ key, english: entry.en.trim(), kind }, true);
    }
  }

  for (const list of reverseByFirst.values()) {
    list.sort((a, b) => b.key.length - a.key.length);
  }

  return { wordsEn, phrasesEn, phrasesByFirst, phrasesKmExact, wordsKmExact, reverseByFirst };
}

let baseIndexCache: TranslationIndex | null = null;
const customIndexCache = new Map<string, TranslationIndex>();

function getIndex(customEntries: readonly CustomDictionaryEntry[]): TranslationIndex {
  if (customEntries.length === 0) {
    if (!baseIndexCache) baseIndexCache = buildIndex([]);
    return baseIndexCache;
  }
  const signature = customEntries
    .map((entry) => `${entry.en}\u0001${entry.km}`)
    .sort()
    .join('\u0002');
  const cached = customIndexCache.get(signature);
  if (cached) return cached;
  const index = buildIndex(customEntries);
  if (customIndexCache.size > 12) customIndexCache.clear();
  customIndexCache.set(signature, index);
  return index;
}

/* --------------------------------- Formatting -------------------------------- */

function mapPunctToKhmer(punctuation: string): string {
  if (/^\.{2,}$/.test(punctuation)) return punctuation;
  let out = '';
  for (const char of punctuation) {
    if (char === '.') out += '។';
    else out += char;
  }
  return out;
}

function mapPunctToEnglish(punctuation: string): string {
  let out = '';
  for (const char of punctuation) {
    if (char === '។' || char === '៕') out += '.';
    else if (char === '៖') out += ':';
    else out += char;
  }
  return out;
}

function appendKhmerWord(out: string, piece: string): string {
  if (!piece) return out;
  if (!out) return piece;
  if (/\s$/.test(out) || /[(\["']$/.test(out)) return out + piece;
  return `${out} ${piece}`;
}

function appendKhmerPunctuation(out: string, rawPunctuation: string): string {
  const mapped = mapPunctToKhmer(rawPunctuation);
  if (!mapped) return out;
  if (OPENING_PUNCT.test(mapped)) {
    return out && !/\s$/.test(out) ? `${out} ${mapped}` : out + mapped;
  }
  return out.replace(/\s+$/, '') + mapped;
}

function appendEnglishWord(out: string, piece: string): string {
  const clean = piece.trim();
  if (!clean) return out;
  if (!out) return clean;
  if (/\s$/.test(out) || /[(\["']$/.test(out)) return out + clean;
  return `${out} ${clean}`;
}

function appendEnglishPunctuation(out: string, mapped: string): string {
  if (!mapped) return out;
  if (OPENING_PUNCT.test(mapped)) {
    return out && !/\s$/.test(out) ? `${out} ${mapped}` : out + mapped;
  }
  return out.replace(/\s+$/, '') + mapped;
}

export function tidyEnglish(input: string): string {
  let text = normalizePunctuation(input)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,.;:!?])(?=[^\s,.;:!?])/g, '$1 ')
    .trim();

  text = text.replace(PROPER_NOUNS, (match) => match.replace(/\b\w/g, (char) => char.toUpperCase()));
  // Pronoun "I" and contractions like "I'm", "I've".
  text = text.replace(/\bi\b/g, 'I').replace(/\bi'(m|ve|ll|d)\b/gi, (_match, suffix: string) => `I'${suffix.toLowerCase()}`);

  if (text) text = text.charAt(0).toUpperCase() + text.slice(1);
  // Capitalize after sentence-ending punctuation.
  text = text.replace(/([.!?]\s+)([a-z])/g, (_match, prefix: string, letter: string) => prefix + letter.toUpperCase());
  return text;
}

function trailingPunctuation(text: string): string {
  const match = text.match(/([.!?។៕៖]+)\s*$/u);
  return match ? match[1] : '';
}

function attachTrailingKhmer(translation: string, source: string): string {
  const trailing = trailingPunctuation(source);
  if (!trailing) return translation;
  const mapped = mapPunctToKhmer(trailing);
  if (!translation) return mapped;
  if (/[.!?។៕៖]$/.test(translation)) return translation;
  return translation + mapped;
}

function attachTrailingEnglish(translation: string, source: string): string {
  const trailing = trailingPunctuation(source);
  const mapped = trailing ? mapPunctToEnglish(trailing) : '';
  const core = tidyEnglish(translation);
  if (!mapped) return core;
  if (/[.!?]$/.test(core)) return core;
  return core + mapped;
}

/* ------------------------------- English scanning ----------------------------- */

interface EnglishToken {
  raw: string;
  lower: string;
  kind: 'word' | 'number' | 'punct';
}

function tokenizeEnglish(text: string): EnglishToken[] {
  const normalized = normalizePunctuation(text);
  const tokens: EnglishToken[] = [];
  const regex = /[A-Za-z]+(?:'[A-Za-z]+)?|\d+(?:[.,]\d+)*|[^\sA-Za-z0-9]+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalized)) !== null) {
    const raw = match[0];
    if (/^[A-Za-z]/.test(raw)) {
      tokens.push({ raw, lower: raw.toLowerCase(), kind: 'word' });
    } else if (/^\d/.test(raw)) {
      tokens.push({ raw, lower: raw, kind: 'number' });
    } else {
      tokens.push({ raw, lower: raw, kind: 'punct' });
    }
  }
  return tokens;
}

function lookupEnglishWord(token: string, wordsEn: Map<string, MergedRecord>): MergedRecord | undefined {
  const direct = wordsEn.get(token);
  if (direct) return direct;

  // Lightweight plural handling: books → book, classes → class, cities → city.
  const irregularBase = IRREGULAR_PLURALS[token];
  if (irregularBase) {
    const irregular = wordsEn.get(irregularBase);
    if (irregular) return irregular;
  }
  if (token.length > 3 && token.endsWith('ies')) {
    const base = `${token.slice(0, -3)}y`;
    const found = wordsEn.get(base);
    if (found) return found;
  }
  if (token.length > 3 && token.endsWith('es')) {
    const found = wordsEn.get(token.slice(0, -2));
    if (found) return found;
  }
  if (token.length > 2 && token.endsWith('s') && !token.endsWith('ss')) {
    const found = wordsEn.get(token.slice(0, -1));
    if (found) return found;
  }
  return undefined;
}

function translateEnglishLine(
  text: string,
  index: TranslationIndex,
): { translatedText: string; mode: TranslationMode; unknownWords: string[]; matchedTerms: MatchedTerm[] } {
  const fullKey = normalizeEnglishKey(text);

  // 1. Whole phrase match (multi-word phrases in the phrase book and dictionary)
  const exactPhrase = fullKey ? index.phrasesEn.get(fullKey) : undefined;
  if (exactPhrase) {
    const target = attachTrailingKhmer(exactPhrase.km, text);
    return {
      translatedText: target,
      mode: 'exact-phrase',
      unknownWords: [],
      matchedTerms: [{ source: exactPhrase.en, target: exactPhrase.km, kind: 'phrase' }],
    };
  }

  // 2. Single dictionary word match
  if (fullKey && !fullKey.includes(' ')) {
    const exactWord = index.wordsEn.get(fullKey);
    if (exactWord) {
      const target = attachTrailingKhmer(exactWord.km, text);
      return {
        translatedText: target,
        mode: 'dictionary',
        unknownWords: [],
        matchedTerms: [{ source: exactWord.en, target: exactWord.km, kind: 'word' }],
      };
    }
  }

  // 3. Phrase + word scanning
  const tokens = tokenizeEnglish(text);
  const matchedTerms: MatchedTerm[] = [];
  const unknownSet = new Set<string>();
  let out = '';
  let wordCount = 0;
  let matchedUnits = 0;

  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];

    if (token.kind === 'punct') {
      out = appendKhmerPunctuation(out, token.raw);
      i += 1;
      continue;
    }
    if (token.kind === 'number') {
      out = appendKhmerWord(out, token.raw);
      wordCount += 1;
      matchedUnits += 1;
      i += 1;
      continue;
    }

    // Try the longest phrase starting with this token.
    const candidates = index.phrasesByFirst.get(token.lower) ?? [];
    let matchedPhrase: PhraseMatcher | undefined;
    for (const candidate of candidates) {
      let ok = true;
      for (let j = 0; j < candidate.tokens.length; j += 1) {
        const next = tokens[i + j];
        if (!next || next.kind !== 'word' || next.lower !== candidate.tokens[j]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        matchedPhrase = candidate;
        break;
      }
    }

    if (matchedPhrase) {
      const piece = matchedPhrase.record.km;
      out = appendKhmerWord(out, piece);
      matchedTerms.push({
        source: matchedPhrase.record.en,
        target: piece,
        kind: 'phrase',
      });
      wordCount += matchedPhrase.tokens.length;
      matchedUnits += 1;
      i += matchedPhrase.tokens.length;
      continue;
    }

    const record = lookupEnglishWord(token.lower, index.wordsEn);
    if (record) {
      const piece = record.sentenceKm !== undefined ? record.sentenceKm : record.km;
      if (piece && piece !== '—') {
        out = appendKhmerWord(out, piece);
        matchedTerms.push({ source: record.en, target: piece, kind: 'word' });
      }
      wordCount += 1;
      matchedUnits += 1;
      i += 1;
      continue;
    }

    // Unknown English word: preserve it in place and report it.
    out = appendKhmerWord(out, token.raw);
    unknownSet.add(token.raw.toLowerCase());
    wordCount += 1;
    i += 1;
  }

  const cleanOut = out.trim();
  const unknownWords = Array.from(unknownSet);
  let mode: TranslationMode;
  if (unknownWords.length > 0) mode = 'partial';
  else if (wordCount <= 1 && matchedUnits === 1) mode = 'dictionary';
  else mode = 'word-by-word';

  return { translatedText: cleanOut, mode, unknownWords, matchedTerms };
}

/* -------------------------------- Khmer scanning ------------------------------ */

function findReverseMatch(text: string, position: number, index: TranslationIndex): ReverseEntry | undefined {
  const first = text.charAt(position);
  const list = index.reverseByFirst.get(first);
  if (!list) return undefined;
  for (const entry of list) {
    if (text.startsWith(entry.key, position)) return entry;
  }
  return undefined;
}

function translateKhmerLine(
  text: string,
  index: TranslationIndex,
): { translatedText: string; mode: TranslationMode; unknownWords: string[]; matchedTerms: MatchedTerm[] } {
  const normalized = normalizePunctuation(text);
  const fullKey = normalizeKhmerKey(normalized);

  // 1. Whole phrase / word exact match
  if (fullKey) {
    const phrase = index.phrasesKmExact.get(fullKey);
    if (phrase) {
      return {
        translatedText: attachTrailingEnglish(phrase.english, normalized),
        mode: 'exact-phrase',
        unknownWords: [],
        matchedTerms: [{ source: fullKey, target: phrase.english, kind: 'phrase' }],
      };
    }
    const word = index.wordsKmExact.get(fullKey);
    if (word) {
      return {
        translatedText: attachTrailingEnglish(word.english, normalized),
        mode: 'dictionary',
        unknownWords: [],
        matchedTerms: [{ source: fullKey, target: word.english, kind: 'word' }],
      };
    }
  }

  // 2. Greedy longest-match scanning. Khmer spaces are optional, so we skip whitespace.
  const matchedTerms: MatchedTerm[] = [];
  const unknownSet = new Set<string>();
  let out = '';
  let i = 0;
  let matchedUnits = 0;

  while (i < normalized.length) {
    const char = normalized.charAt(i);
    if (/\s/.test(char)) {
      i += 1;
      continue;
    }
    if (PUNCTUATION_CHARS.has(char)) {
      // Gather a run of punctuation, e.g. "?!"
      let j = i;
      while (j < normalized.length && PUNCTUATION_CHARS.has(normalized.charAt(j))) j += 1;
      out = appendEnglishPunctuation(out, mapPunctToEnglish(normalized.slice(i, j)));
      i = j;
      continue;
    }

    const match = findReverseMatch(normalized, i, index);
    if (match) {
      out = appendEnglishWord(out, match.english);
      matchedTerms.push({ source: match.key, target: match.english, kind: match.kind });
      matchedUnits += 1;
      i += match.key.length;
      continue;
    }

    // Unknown run: collect until whitespace, punctuation, or the next recognised term.
    let unknown = char;
    i += 1;
    while (i < normalized.length) {
      const nextChar = normalized.charAt(i);
      if (/\s/.test(nextChar) || PUNCTUATION_CHARS.has(nextChar)) break;
      if (findReverseMatch(normalized, i, index)) break;
      unknown += nextChar;
      i += 1;
    }
    out = appendEnglishWord(out, unknown);
    if (!/^\d+$/.test(unknown)) unknownSet.add(unknown);
    matchedUnits += 1;
  }

  const unknownWords = Array.from(unknownSet);
  const tidy = tidyEnglish(out);
  let mode: TranslationMode;
  if (unknownWords.length > 0) mode = 'partial';
  else if (matchedUnits <= 1) mode = 'dictionary';
  else mode = 'word-by-word';

  return { translatedText: tidy, mode, unknownWords, matchedTerms };
}

/* --------------------------------- Public API -------------------------------- */

/**
 * Offline dictionary/phrase translator. It matches full phrases first, then words.
 * It never invents a translation and reports unknown words explicitly.
 */
export function translateText(
  text: string,
  sourceLang: TranslationLang,
  customEntries: readonly CustomDictionaryEntry[] = [],
): TranslationResult {
  const targetLang: TranslationLang = sourceLang === 'en' ? 'km' : 'en';
  const index = getIndex(customEntries);
  const sourceText = text;

  if (!text.trim()) {
    return {
      sourceText,
      translatedText: '',
      sourceLang,
      targetLang,
      mode: 'dictionary',
      unknownWords: [],
      matchedTerms: [],
    };
  }

  const lines = text.split(/\r?\n/);
  const lineResults = lines.map((line) => {
    if (!line.trim()) return { translatedText: '', mode: 'dictionary' as TranslationMode, unknownWords: [], matchedTerms: [] };
    return sourceLang === 'en' ? translateEnglishLine(line, index) : translateKhmerLine(line, index);
  });

  if (lineResults.length === 1) {
    const only = lineResults[0];
    return {
      sourceText,
      translatedText: only.translatedText,
      sourceLang,
      targetLang,
      mode: only.mode,
      unknownWords: only.unknownWords,
      matchedTerms: dedupeMatched(only.matchedTerms),
    };
  }

  const unknownWords = Array.from(new Set(lineResults.flatMap((line) => line.unknownWords)));
  const nonEmptyLines = lineResults.filter((line) => line.translatedText.length > 0);
  const allEmptyArePunct = nonEmptyLines.length === 0;
  const mode: TranslationMode = allEmptyArePunct
    ? 'dictionary'
    : unknownWords.length > 0
      ? 'partial'
      : 'word-by-word';

  return {
    sourceText,
    translatedText: lineResults.map((line) => line.translatedText).join('\n'),
    sourceLang,
    targetLang,
    mode,
    unknownWords,
    matchedTerms: dedupeMatched(lineResults.flatMap((line) => line.matchedTerms)),
  };
}

function dedupeMatched(terms: MatchedTerm[]): MatchedTerm[] {
  const seen = new Set<string>();
  const result: MatchedTerm[] = [];
  for (const term of terms) {
    const key = `${term.source}\u0001${term.target}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(term);
  }
  return result;
}

/** Search the merged English–Khmer dictionary (custom entries, vocabulary, phrases, core). */
export function searchDictionary(
  query: string,
  customEntries: readonly CustomDictionaryEntry[] = [],
  limit = 24,
): DictionarySearchResult[] {
  const rawQuery = normalizePunctuation(query).trim();
  if (!rawQuery) return [];
  const qLower = rawQuery.toLowerCase();
  const qKm = normalizeKhmerKey(rawQuery);
  const records = buildMergedRecords(customEntries);

  const scored: { record: MergedRecord; score: number }[] = [];
  for (const record of records) {
    const en = record.en.toLowerCase();
    const km = record.km.toLowerCase();
    let score = -1;
    if (en === qLower) score = 0;
    else if (en.startsWith(qLower)) score = 1;
    else if (en.split(/\s+/).some((word) => word.startsWith(qLower))) score = 2;
    else if (en.includes(qLower)) score = 3;
    else if (qKm && normalizeKhmerKey(record.km).includes(qKm)) score = km === qKm ? 0 : 4;
    else if (record.note?.toLowerCase().includes(qLower)) score = 5;
    else if (record.example?.toLowerCase().includes(qLower)) score = 6;
    if (score >= 0) scored.push({ record, score });
  }

  scored.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    return a.record.en.length - b.record.en.length || a.record.en.localeCompare(b.record.en);
  });

  return scored.slice(0, limit).map(({ record }) => ({
    en: record.en,
    km: record.km,
    ...(record.pos ? { pos: record.pos } : {}),
    ...(record.note ? { note: record.note } : {}),
    ...(record.example ? { example: record.example } : {}),
    ...(record.exampleKm ? { exampleKm: record.exampleKm } : {}),
    source: record.source,
  }));
}

/** Suggest a default language direction from the text content. */
export function suggestDirection(text: string): { sourceLang: TranslationLang; targetLang: TranslationLang } {
  const sourceLang = detectLanguage(text);
  return { sourceLang, targetLang: sourceLang === 'en' ? 'km' : 'en' };
}

/** Human-readable note shown next to a translation result. */
export function modeDescription(mode: TranslationMode): string {
  switch (mode) {
    case 'exact-phrase':
      return 'Matched a complete phrase in the offline phrase book.';
    case 'dictionary':
      return 'Matched a single entry in the offline dictionary.';
    case 'word-by-word':
      return 'Built from dictionary words and short phrases. Grammar may be approximate — this is not a full sentence translation service.';
    case 'partial':
      return UNKNOWN_WORDS_MESSAGE;
  }
}
