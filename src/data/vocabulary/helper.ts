import type { VocabularyCategory, VocabularyWord } from '@/types';
import { slugify } from '@/lib/utils';

export function v(
  category: VocabularyCategory,
  word: string,
  khmer: string,
  pronunciation: string,
  partOfSpeech: string,
  example: string,
  exampleKhmer: string,
): VocabularyWord {
  return {
    id: slugify(word),
    word,
    khmer,
    pronunciation,
    partOfSpeech,
    category,
    example,
    exampleKhmer,
  };
}
