'use client';

import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Route,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import type { LevelId } from '@/types';
import { Badge, Card, EmptyState, LoadingState, PageHeader } from '@/components/ui/primitives';
import { Button, LinkButton } from '@/components/ui/Button';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { LearnLevelMark } from '@/components/learning/LearnLevelMark';
import { ALL_LESSONS, LEVELS } from '@/data/curriculum';
import { getCurrentLevelId } from '@/lib/progress';
import { cn } from '@/lib/utils';

type LevelFilter = 'all' | LevelId;
type StatusFilter = 'all' | 'not-completed' | 'in-progress' | 'completed';

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'not-completed', label: 'Not completed' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

const STEP_COUNT = 7;

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        active
          ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
          : 'border-line bg-card text-muted hover:border-brand-300 hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

export default function LessonsPage() {
  const { data, hydrated } = useAcademy();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Learn"
          title="Lesson Library"
          description="Browse every lesson in the academy, from your first English letter to advanced mastery."
          icon={BookOpen}
        />
        <LoadingState label="Loading the lesson library…" />
      </div>
    );
  }

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = ALL_LESSONS.filter((lesson) => {
    if (levelFilter !== 'all' && lesson.levelId !== levelFilter) return false;
    const isComplete = Boolean(data.progress.completedLessons[lesson.id]);
    const hasSavedStep = Boolean(data.progress.lessonSteps[lesson.id]);
    if (statusFilter === 'completed' && !isComplete) return false;
    if (statusFilter === 'not-completed' && isComplete) return false;
    if (statusFilter === 'in-progress' && (isComplete || !hasSavedStep)) return false;
    if (normalizedQuery) {
      const haystack = `${lesson.title} ${lesson.titleKm} ${lesson.summary}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const groups = LEVELS.map((level) => ({
    level,
    lessons: filtered.filter((lesson) => lesson.levelId === level.id),
  })).filter((group) => group.lessons.length > 0);

  const resetFilters = () => {
    setQuery('');
    setLevelFilter('all');
    setStatusFilter('all');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Learn"
        title="Lesson Library"
        description="Browse every lesson in the academy, from your first English letter to advanced mastery. Search by title or summary, then filter by level and progress."
        icon={BookOpen}
        actions={
          <LinkButton href="/learn" variant="outline" size="sm">
            <Route className="h-4 w-4" aria-hidden="true" /> Learning paths
          </LinkButton>
        }
      />

      {/* Search and filters */}
      <Card className="mb-6 space-y-4 p-4 sm:p-5">
        <div role="search">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search lessons by title, Khmer title or summary…"
              aria-label="Search lessons"
              autoComplete="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-line bg-card pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div role="group" aria-label="Filter by level">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Level</p>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={levelFilter === 'all'} onClick={() => setLevelFilter('all')}>
              All levels
            </FilterChip>
            {LEVELS.map((level) => (
              <FilterChip
                key={level.id}
                active={levelFilter === level.id}
                onClick={() => setLevelFilter(level.id)}
              >
                {level.cefr}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by progress" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wide text-muted">Progress</span>
            {STATUS_FILTERS.map((status) => (
              <FilterChip
                key={status.value}
                active={statusFilter === status.value}
                onClick={() => setStatusFilter(status.value)}
              >
                {status.label}
              </FilterChip>
            ))}
          </div>
          <p className="shrink-0 text-sm text-muted" aria-live="polite">
            Showing <span className="font-bold text-ink">{filtered.length}</span> of {ALL_LESSONS.length} lessons
          </p>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No lessons match your filters"
          description="Try a different keyword, choose another level, or reset the progress filter to see all lessons again."
          action={
            <Button variant="primary" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map(({ level, lessons }) => (
            <section key={level.id} aria-labelledby={`lessons-level-${level.id}`}>
              <div className="mb-4 flex items-center gap-3">
                <LearnLevelMark number={level.number} active={level.id === currentLevelId} />
                <div className="min-w-0">
                  <h2 id={`lessons-level-${level.id}`} className="text-lg font-extrabold text-ink">
                    {level.cefr} · {level.name}
                    <span className="ml-2 font-khmer text-sm font-semibold text-muted">{level.nameKm}</span>
                  </h2>
                  <p className="text-xs text-muted">
                    {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} · {level.tagline}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {lessons.map((lesson) => {
                  const completed = data.progress.completedLessons[lesson.id];
                  const isComplete = Boolean(completed);
                  const bestScore = completed?.bestScore;
                  const savedStepRaw = data.progress.lessonSteps[lesson.id]?.step;
                  const savedStep =
                    typeof savedStepRaw === 'number'
                      ? Math.min(STEP_COUNT - 1, Math.max(0, Math.round(savedStepRaw)))
                      : null;
                  const actionLabel = isComplete ? 'Review lesson' : savedStep !== null ? 'Continue lesson' : 'Start lesson';

                  return (
                    <Card
                      key={lesson.id}
                      className={cn(
                        'flex flex-col p-5',
                        isComplete && 'border-emerald-200 dark:border-emerald-900',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone="brand">{level.cefr}</Badge>
                          <span className="text-xs font-semibold text-muted">Lesson {lesson.order}</span>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMinutes} min
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-extrabold leading-6 text-ink sm:text-lg">{lesson.title}</h3>
                      <p className="font-khmer text-sm text-muted">{lesson.titleKm}</p>
                      <p className="mt-2 text-sm leading-6 text-muted">{lesson.summary}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {isComplete && (
                          <Badge tone="green">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Completed
                          </Badge>
                        )}
                        {!isComplete && savedStep !== null && (
                          <Badge tone="brand">
                            <RotateCcw className="h-3 w-3" aria-hidden="true" /> In progress · Step {savedStep + 1} of{' '}
                            {STEP_COUNT}
                          </Badge>
                        )}
                        {typeof bestScore === 'number' && (
                          <Badge tone={bestScore >= 70 ? 'green' : 'amber'}>
                            <Trophy className="h-3 w-3" aria-hidden="true" /> Best quiz {bestScore}%
                          </Badge>
                        )}
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                        <LinkButton
                          href={`/lessons/${lesson.id}`}
                          size="sm"
                          variant={isComplete ? 'outline' : 'primary'}
                        >
                          {actionLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </LinkButton>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
