export interface DictionaryEntry {
  en: string;
  km: string;
  pos?: string;
  /** Translation used inside a composed sentence when the standalone meaning differs. */
  sentenceKm?: string;
  note?: string;
}

export function d(
  en: string,
  km: string,
  pos = '',
  extra: Partial<Pick<DictionaryEntry, 'sentenceKm' | 'note'>> = {},
): DictionaryEntry {
  return { en, km, pos, ...extra };
}
