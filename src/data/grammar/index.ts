import type { GrammarTopic } from '@/types';
import { GRAMMAR_FOUNDATION } from './foundation';
import { GRAMMAR_INTERMEDIATE } from './intermediate';
import { GRAMMAR_ADVANCED } from './advanced';

/** All 15 grammar topics, ordered from pre-A1 to C1. */
export const GRAMMAR_TOPICS: GrammarTopic[] = [
  ...GRAMMAR_FOUNDATION,
  ...GRAMMAR_INTERMEDIATE,
  ...GRAMMAR_ADVANCED,
];

export const GRAMMAR_TOPIC_BY_ID: Record<string, GrammarTopic> = Object.fromEntries(
  GRAMMAR_TOPICS.map((topic) => [topic.id, topic]),
);

export function getGrammarTopic(id: string): GrammarTopic | undefined {
  return GRAMMAR_TOPIC_BY_ID[id];
}
