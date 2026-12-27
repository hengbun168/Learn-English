import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { ALL_LESSONS, LEVELS, getLessonById } from '@/data/curriculum';
import type { Lesson } from '@/types';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_SECTION, SectionIntro } from './SectionIntro';

/** One real lesson from six different CEFR levels, in curriculum order. */
const POPULAR_LESSON_IDS = ['pre-a1-1', 'a1-2', 'a2-1', 'b1-2', 'b2-1', 'c1-2'] as const;

export function HomePopularLessons() {
  const lessons = POPULAR_LESSON_IDS.map((id) => getLessonById(id)).filter(
    (lesson): lesson is Lesson => Boolean(lesson),
  );

  return (
    <section id="popular-lessons" className={cn('border-y border-line bg-card', HOME_SECTION)}>
      <div className={HOME_CONTAINER}>
        <SectionIntro
          eyebrow="Popular lessons"
          eyebrowIcon={BookOpen}
          title="Start with a lesson that meets you where you are."
          description="Six favourites from across the curriculum — from your very first English sounds to advanced idioms. Each lesson includes Khmer support, examples, practice and a quiz."
          action={
            <LinkButton href="/lessons" variant="outline" size="md">
              All {ALL_LESSONS.length} lessons
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          }
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {lessons.map((lesson) => {
            const level = LEVELS.find((item) => item.id === lesson.levelId) ?? LEVELS[0];
            return (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}`}
                className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-card hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:hover:border-brand-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold leading-none text-brand-700 dark:bg-brand-950 dark:text-brand-200">
                    <span>{level.cefr}</span>
                    <span aria-hidden="true" className="text-brand-300 dark:text-brand-700">
                      •
                    </span>
                    <span className="font-semibold">{level.name}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {lesson.durationMinutes} min
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold leading-snug tracking-tight text-ink transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 font-khmer text-sm font-medium leading-6 text-muted">{lesson.titleKm}</p>
                <p className="mt-3 flex-1 text-sm leading-6 text-muted">{lesson.summary}</p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-xs font-semibold text-muted">Lesson {lesson.order}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-300">
                    Open lesson
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
