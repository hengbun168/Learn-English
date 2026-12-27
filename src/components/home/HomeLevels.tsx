import Link from 'next/link';
import { ArrowRight, BookOpen, Route } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { LEVELS, getLessonsByLevel } from '@/data/curriculum';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_SECTION, SectionIntro } from './SectionIntro';

/** Progressive accent per CEFR level: light sky for Pre-A1 up to gold for C2 Mastery. */
const LEVEL_ACCENTS = [
  {
    bar: 'from-sky-400 to-sky-500',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  },
  {
    bar: 'from-sky-500 to-brand-500',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  },
  {
    bar: 'from-brand-500 to-brand-600',
    badge: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300',
  },
  {
    bar: 'from-brand-600 to-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  },
  {
    bar: 'from-indigo-500 to-violet-500',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
  {
    bar: 'from-violet-500 to-fuchsia-500',
    badge: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300',
  },
  {
    bar: 'from-amber-400 to-orange-500',
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
] as const;

export function HomeLevels() {
  const levelCount = LEVELS.length;

  return (
    <section id="levels" className={cn('border-y border-line bg-card', HOME_SECTION)}>
      <div className={HOME_CONTAINER}>
        <SectionIntro
          eyebrow="Your learning path"
          eyebrowIcon={Route}
          title="Seven CEFR levels, from your very first letter to mastery."
          description="Start at Pre-A1 and climb one step at a time. Every level has its own lessons, grammar and vocabulary, plus a 10-question assessment. Nothing is locked, so you can begin wherever you feel ready."
          action={
            <LinkButton href="/learn" variant="outline" size="md">
              Open learning paths
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-6 lg:gap-5">
          {LEVELS.map((level, index) => {
            const accent = LEVEL_ACCENTS[index] ?? LEVEL_ACCENTS[0];
            const lessonCount = getLessonsByLevel(level.id).length;
            const visibleFocus = index < 3 ? 3 : 4;
            const hiddenFocusCount = Math.max(0, level.focus.length - visibleFocus);
            const isLast = index === levelCount - 1;

            return (
              <Link
                key={level.id}
                href={`/learn/${level.id}`}
                className={cn(
                  'group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-card hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:p-6 dark:hover:border-brand-700',
                  index < 3 ? 'lg:col-span-2' : 'lg:col-span-3',
                  isLast && 'sm:col-span-2',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r', accent.bar)}
                />

                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-xl px-2.5 py-1 text-sm font-extrabold leading-none',
                      accent.badge,
                    )}
                  >
                    {level.cefr}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-xs font-semibold text-muted">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {lessonCount} lessons
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3 className="text-lg font-extrabold tracking-tight text-ink">{level.name}</h3>
                  <span className="font-khmer text-sm font-semibold text-muted">{level.nameKm}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-muted">{level.tagline}.</p>

                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${level.cefr} focus areas`}>
                  {level.focus.slice(0, visibleFocus).map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold leading-none text-muted"
                    >
                      {item}
                    </li>
                  ))}
                  {hiddenFocusCount > 0 && (
                    <li className="rounded-full border border-dashed border-line px-2.5 py-1 text-[11px] font-semibold leading-none text-muted">
                      +{hiddenFocusCount} more
                    </li>
                  )}
                </ul>

                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-brand-700 dark:text-brand-300">
                  View level
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
