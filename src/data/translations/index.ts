import { DICTIONARY_FUNCTION_WORDS } from './dictionary-function';
import { DICTIONARY_VERBS } from './dictionary-verbs';
import { DICTIONARY_DESCRIBING } from './dictionary-describing';
import { DICTIONARY_TOPICS_A } from './dictionary-topics-a';
import { DICTIONARY_TOPICS_B } from './dictionary-topics-b';
import { PHRASES_CONVERSATION } from './phrases-conversation';
import { PHRASES_SITUATIONS } from './phrases-situations';
import type { DictionaryEntry } from './dictionary-types';
import type { PhraseEntry } from './phrases-types';

export type { DictionaryEntry, PhraseEntry };

export const CORE_DICTIONARY: DictionaryEntry[] = [
  ...DICTIONARY_FUNCTION_WORDS,
  ...DICTIONARY_VERBS,
  ...DICTIONARY_DESCRIBING,
  ...DICTIONARY_TOPICS_A,
  ...DICTIONARY_TOPICS_B,
];

export const PHRASES: PhraseEntry[] = [...PHRASES_CONVERSATION, ...PHRASES_SITUATIONS];

export const COMMON_PHRASE_SUGGESTIONS: string[] = [
  'Good morning',
  'How are you?',
  'Nice to meet you',
  'I am learning English',
  'Thank you very much',
  'Where is the market?',
  'How much is this?',
  'I would like a coffee',
  'Turn left at the traffic light',
  'I need a doctor',
  'Thank you for your email',
  'I look forward to hearing from you',
];
