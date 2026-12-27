import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Languages,
  Route,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/primitives';
import { ALL_LESSONS, LEVELS, getLessonById, getLessonsByLevel } from '@/data/curriculum';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { VOCABULARY } from '@/data/vocabulary';
import { cn, percentage } from '@/lib/utils';
import { HOME_CONTAINER } from './SectionIntro';

const HERO_GRID_STYLE = {
  backgroundImage:
    'linear-gradient(to right, rgb(var(--c-line) / 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--c-line) / 0.55) 1px, transparent 1px)',
  backgroundSize: '56px 56px',
  WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 85%)',
  maskImage: 'linear-gradient(to bottom, black, transparent 85%)',
} as const;

const TRUST_POINTS = (lessonCount: number, levelCount: number, grammarCount: number): string[] => [
  `${lessonCount} structured lessons`,
  `${levelCount} CEFR levels`,
  `${grammarCount} grammar topics`,
  '100% free',
  'No login needed',
];

export function HomeHero() {
  const lessonCount = ALL_LESSONS.length;
  const levelCount = LEVELS.length;
  const wordCount = VOCABULARY.length;
  const grammarCount = GRAMMAR_TOPICS.length;

  // Sample data for the product preview card — grounded in the real curriculum.
  const sampleLevel = LEVELS[1] ?? LEVELS[0];
  const sampleTotal = getLessonsByLevel(sampleLevel.id).length;
  const sampleCompleted = Math.min(2, sampleTotal);
  const samplePercent = percentage(sampleCompleted, sampleTotal);
  const upNext = getLessonById('a1-3') ?? ALL_LESSONS[0];
  const upNextLevel = LEVELS.find((level) => level.id === upNext.levelId) ?? LEVELS[0];

  const atAGlance = [
    { value: lessonCount, label: 'Structured lessons', hint: 'Pre-A1 to C2' },
    { value: levelCount, label: 'CEFR levels', hint: 'One step at a time' },
    { value: wordCount, label: 'Vocabulary words', hint: 'With flashcards' },
    { value: grammarCount, label: 'Grammar topics', hint: 'With Khmer support' },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-brand-50 via-surface to-surface dark:from-navy-900 dark:via-surface dark:to-surface">
      {/* Decorative background: faint grid, soft colour glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={HERO_GRID_STYLE} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-48 -z-10 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-900/20"
      />

      <div className={cn(HOME_CONTAINER, 'pb-12 pt-12 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20')}>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 xl:gap-12">
          {/* Copy */}
          <div className="relative z-10">
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-brand-200/80 bg-card/80 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur dark:border-brand-900 dark:bg-navy-900/60 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>For Khmer Speakers</span>
              <span aria-hidden="true" className="text-brand-300 dark:text-brand-700">
                •
              </span>
              <span>Pre-A1 to C2</span>
              <span aria-hidden="true" className="text-brand-300 dark:text-brand-700">
                •
              </span>
              <span>Free</span>
            </p>

            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.05rem] xl:text-[3.5rem]">
              Start Learning English{' '}
              <span className="text-brand-600 dark:text-brand-400">From Zero Today.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Learn English step by step with clear explanations in Khmer, practical lessons, and free tools that
              help you speak, read, write, and build your future.
            </p>

            <p className="mt-3 font-khmer text-sm font-medium leading-7 text-brand-700 sm:text-base dark:text-brand-300">
              រៀនភាសាអង់គ្លេសពីសូន្យ ដើម្បីអនាគតរបស់អ្នក។
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <LinkButton href="/dashboard" size="lg" className="w-full sm:w-auto">
                Start Learning
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/learn" variant="secondary" size="lg" className="w-full sm:w-auto">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Explore Courses
              </LinkButton>
              <LinkButton href="/translator" variant="outline" size="lg" className="w-full sm:w-auto">
                <Languages className="h-4 w-4" aria-hidden="true" />
                Open Translator
              </LinkButton>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 text-sm font-medium text-muted">
              {TRUST_POINTS(lessonCount, levelCount, grammarCount).map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview built from pure CSS/JSX */}
          <div className="relative mx-auto w-full max-w-[540px] px-3 pb-12 pt-12 sm:px-8">
            <div
              aria-hidden="true"
              className="absolute inset-x-8 top-12 -z-10 h-[72%] rounded-[2.5rem] bg-gradient-to-br from-brand-200/70 via-sky-100/60 to-brand-100/40 blur-2xl dark:from-brand-900/40 dark:via-sky-950/30 dark:to-brand-950/30"
            />

            {/* Floating mini card: daily goal */}
            <div className="absolute left-0 top-0 z-20 flex items-center gap-2.5 rounded-2xl border border-line bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur sm:-left-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
                <Target className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold leading-tight text-muted">Daily goal</p>
                <p className="text-sm font-extrabold leading-tight text-ink">12 / 15 min</p>
              </div>
            </div>

            {/* Main mock card */}
            <div className="relative rounded-3xl border border-line bg-card p-5 shadow-lift sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
                    <Route className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-ink sm:text-base">Your learning path</p>
                    <p className="text-xs text-muted">
                      CEFR path · {lessonCount} lessons
                    </p>
                  </div>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-soft px-2.5 py-1 text-[10px] font-semibold text-muted sm:text-[11px]">
                  Sample preview
                </span>
              </div>

              {/* Level stepper */}
              <div className="mt-6">
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute left-[7.1429%] right-[7.1429%] top-[11px] h-0.5 rounded-full bg-soft"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute left-[7.1429%] top-[11px] h-0.5 w-[14.2857%] rounded-full bg-brand-600"
                  />
                  <ol className="relative grid grid-cols-7" aria-label="Sample learning path from Pre-A1 to C2">
                    {LEVELS.map((level, index) => {
                      const state = index === 0 ? 'complete' : index === 1 ? 'current' : 'upcoming';
                      return (
                        <li key={level.id} className="flex flex-col items-center gap-1.5">
                          <span
                            className={cn(
                              'flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-extrabold',
                              state === 'complete' && 'border-brand-600 bg-brand-600 text-white',
                              state === 'current' &&
                                'border-brand-600 bg-card text-brand-700 ring-4 ring-brand-600/15 dark:text-brand-300',
                              state === 'upcoming' && 'border-line bg-soft',
                            )}
                          >
                            {state === 'complete' ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : state === 'current' ? (
                              index + 1
                            ) : (
                              <span className="h-1.5 w-1.5 rounded-full bg-muted/50" aria-hidden="true" />
                            )}
                          </span>
                          <span
                            className={cn(
                              'whitespace-nowrap text-[10px] font-bold leading-none',
                              state === 'current'
                                ? 'text-brand-700 dark:text-brand-300'
                                : state === 'complete'
                                  ? 'text-ink'
                                  : 'text-muted',
                            )}
                          >
                            {level.cefr}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Current level sample */}
              <div className="mt-5 rounded-2xl border border-line bg-surface/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-brand-600 px-2 py-1 text-xs font-extrabold leading-none text-white">
                      {sampleLevel.cefr}
                    </span>
                    <p className="text-sm font-bold text-ink">
                      {sampleLevel.name}
                      <span className="ml-1.5 font-khmer text-xs font-medium text-muted">{sampleLevel.nameKm}</span>
                    </p>
                  </div>
                  <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
                    {sampleCompleted} of {sampleTotal} lessons
                  </span>
                </div>
                <ProgressBar value={samplePercent} className="mt-3" tone="brand" />
              </div>

              {/* Up next sample lesson */}
              <Link
                href={`/lessons/${upNext.id}`}
                className="group mt-4 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/70 p-3.5 transition-colors hover:border-brand-200 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-brand-900 dark:bg-brand-950/40 dark:hover:border-brand-800 dark:hover:bg-brand-950/70"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand-600 shadow-sm dark:text-brand-300">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-300">
                    Up next
                  </span>
                  <span className="mt-0.5 block text-sm font-bold leading-snug text-ink">{upNext.title}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                    <span>
                      {upNextLevel.cefr} · Lesson {upNext.order}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {upNext.durationMinutes} min
                    </span>
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-300"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Floating mini card: offline dictionary translator */}
            <div className="absolute bottom-0 left-0 z-20 hidden items-center gap-2.5 rounded-2xl border border-line bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur sm:flex">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                <Languages className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="max-w-[8.5rem] text-sm font-extrabold leading-tight text-ink">
                  Offline dictionary translator
                </p>
                <p className="mt-0.5 text-[11px] font-semibold leading-tight text-muted">
                  EN ↔ <span className="font-khmer">ខ្មែរ</span> · not AI
                </p>
              </div>
            </div>

            {/* Floating mini card: quiz passed / certificate earned */}
            <div className="absolute bottom-0 right-0 z-20 flex items-center gap-2.5 rounded-2xl border border-line bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur sm:-right-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                <Trophy className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold leading-tight text-ink">Quiz passed</p>
                <p className="text-[11px] font-semibold leading-tight text-muted">Certificate earned</p>
              </div>
            </div>
          </div>
        </div>

        {/* At a glance — real curriculum numbers */}
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-card sm:mt-16 sm:grid-cols-4">
          {atAGlance.map((stat) => (
            <div key={stat.label} className="flex flex-col bg-card px-5 py-5 text-center sm:py-6">
              <dt className="order-2 mt-1 text-sm font-bold text-ink">{stat.label}</dt>
              <dd className="order-1 text-2xl font-extrabold tracking-tight text-brand-600 sm:text-3xl dark:text-brand-400">
                {stat.value}
              </dd>
              <dd className="order-3 mt-0.5 text-xs text-muted">{stat.hint}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
