import type { VocabularyCategory, VocabularyWord } from '@/types';
import { VOCAB_DAILY_FAMILY_FOOD } from './set-1';
import { VOCAB_EDU_TECH_CODE } from './set-2';
import { VOCAB_BUSINESS_TRAVEL_FINANCE } from './set-3';
import { VOCAB_HEALTH_PROFESSIONAL } from './set-4';

export const VOCABULARY_CATEGORIES: VocabularyCategory[] = [
  'Daily English',
  'Family',
  'Food',
  'Education',
  'Technology',
  'Programming',
  'Business',
  'Travel',
  'Finance',
  'Health',
  'Professional English',
];

export const VOCABULARY: VocabularyWord[] = [
  ...VOCAB_DAILY_FAMILY_FOOD,
  ...VOCAB_EDU_TECH_CODE,
  ...VOCAB_BUSINESS_TRAVEL_FINANCE,
  ...VOCAB_HEALTH_PROFESSIONAL,
];

export const VOCAB_BY_ID: Record<string, VocabularyWord> = Object.fromEntries(
  VOCABULARY.map((word) => [word.id, word]),
);

export function getVocabWord(id: string): VocabularyWord | undefined {
  return VOCAB_BY_ID[id];
}

export function getVocabByCategory(category: VocabularyCategory | 'All'): VocabularyWord[] {
  if (category === 'All') return VOCABULARY;
  return VOCABULARY.filter((word) => word.category === category);
}
