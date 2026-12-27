import type { ListeningLesson } from '@/types';
import { LISTENING_SET_1 } from './set-1';
import { LISTENING_SET_2 } from './set-2';

/** All listening lessons. */
export const LISTENING_LESSONS: ListeningLesson[] = [...LISTENING_SET_1, ...LISTENING_SET_2];

export const LISTENING_BY_ID: Record<string, ListeningLesson> = Object.fromEntries(
  LISTENING_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function getListeningLesson(id: string): ListeningLesson | undefined {
  return LISTENING_BY_ID[id];
}
