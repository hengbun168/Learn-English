import type { ReadingPassage } from '@/types';
import { READING_SET_1 } from './set-1';
import { READING_SET_2 } from './set-2';

export const READING_PASSAGES: ReadingPassage[] = [...READING_SET_1, ...READING_SET_2];

export const READING_BY_ID: Record<string, ReadingPassage> = Object.fromEntries(
  READING_PASSAGES.map((passage) => [passage.id, passage]),
);

export function getReadingPassage(id: string): ReadingPassage | undefined {
  return READING_BY_ID[id];
}
