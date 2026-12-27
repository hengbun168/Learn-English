import type { Lesson, LevelId } from '@/types';
import { LEVELS } from './levels';
import { LEVEL_0_LESSONS } from './level-0';
import { LEVEL_1_LESSONS } from './level-1';
import { LEVEL_2_LESSONS } from './level-2';
import { LEVEL_3_LESSONS } from './level-3';
import { LEVEL_4_LESSONS } from './level-4';
import { LEVEL_5_LESSONS } from './level-5';
import { LEVEL_6_LESSONS } from './level-6';

export { LEVELS };
export {
  LEVEL_0_LESSONS,
  LEVEL_1_LESSONS,
  LEVEL_2_LESSONS,
  LEVEL_3_LESSONS,
  LEVEL_4_LESSONS,
  LEVEL_5_LESSONS,
  LEVEL_6_LESSONS,
};

const LESSONS_BY_LEVEL: Record<LevelId, Lesson[]> = {
  'pre-a1': LEVEL_0_LESSONS,
  a1: LEVEL_1_LESSONS,
  a2: LEVEL_2_LESSONS,
  b1: LEVEL_3_LESSONS,
  b2: LEVEL_4_LESSONS,
  c1: LEVEL_5_LESSONS,
  c2: LEVEL_6_LESSONS,
};

/** Every lesson in curriculum order (level 0 → 6, lesson order). */
export const ALL_LESSONS: Lesson[] = LEVELS.flatMap((level) =>
  [...LESSONS_BY_LEVEL[level.id]].sort((a, b) => a.order - b.order),
);

export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function getLevel(levelId: string): (typeof LEVELS)[number] | undefined {
  return LEVELS.find((level) => level.id === levelId);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSONS_BY_ID[lessonId];
}

export function getLessonsByLevel(levelId: string): Lesson[] {
  return [...(LESSONS_BY_LEVEL[levelId as LevelId] ?? [])].sort((a, b) => a.order - b.order);
}

export function getAdjacentLessons(lessonId: string): { previous: Lesson | null; next: Lesson | null } {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? ALL_LESSONS[index - 1] : null,
    next: index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null,
  };
}

export function getLevelLessonCount(levelId: LevelId): number {
  return LESSONS_BY_LEVEL[levelId]?.length ?? 0;
}
