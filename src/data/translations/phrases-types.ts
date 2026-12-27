export interface PhraseEntry {
  en: string;
  km: string;
  /** Optional alternative Khmer phrasings used for Khmer → English lookup. */
  kmAlt?: string[];
}

export function p(en: string, km: string, kmAlt?: string[]): PhraseEntry {
  return { en, km, ...(kmAlt ? { kmAlt } : {}) };
}
