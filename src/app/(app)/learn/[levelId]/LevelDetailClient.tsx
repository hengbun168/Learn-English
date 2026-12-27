'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ListChecks,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import type { LevelId } from '@/types';
import { Badge, Card, LoadingState, ProgressBar, SectionHeading } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { LEVELS, getLevel, getLessonsByLevel } from '@/data/curriculum';
import { getQuizById } from '@/data/quizzes';
import {
  getBestAssessmentScores,
  getCurrentLevelId,
  getLevelStats,
  hasPassedAssessment,
} from '@/lib/progress';
import { cn, formatDate } from '@/lib/utils';

const STEP_COUNT = 7;

export function LevelDetailClient({ levelId }: { levelId: LevelId }) {
  const { data, hydrated } = useAcademy();
  const level = getLevel(levelId);

  if (!level) return null;

  const backLink = (
    <Link
      href="/learn"
      className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All learning paths
    </Link>
  );

  if (!hydrated) {
    return (
      <div className="space-y-5">
        {backLink}
        <LoadingState label={`Loading ${level.cefr} ${level.name}…`} />
      </div>
    );
  }

  const levelIndex = LEVELS.findIndex((item) => item.id === level.id);
  const previousLevel = levelIndex > 0 ? LEVELS[levelIndex - 1] : null;
  const nextLevel = levelIndex >= 0 && levelIndex < LEVELS.length - 1 ? LEVELS[levelIndex + 1] : null;

  const lessons = getLessonsByLevel(level.id);
  const stats = getLevelStats(level.id, data.progress.completedLessons);
  const currentLevelId = getCurrentLevelId(data.quizzes);
  const isCurrent = level.id === currentLevelId;
  const passed = hasPassedAssessment(data.quizzes, level.id);
  const bestScore = getBestAssessmentScores(data.quizzes)[level.id];

  const assessment = getQuizById(`assessment-${level.id}`);
  const passScore = assessment?.passScore ?? 70;
  const assessmentTitle = assessment?.title ?? `${level.cefr} Level Assessment`;
  const assessmentDescription =
    assessment?.description ?? `Check your understanding of the ${level.cefr} ${level.name} level.`;

  const firstIncomplete = lessons.find((lesson) => !data.progress.completedLessons[lesson.id]);
  const nextLesson = firstIncomplete ?? lessons[0];
  const allComplete = stats.total > 0 && stats.completed === stats.total;
  const heroCtaLabel = allComplete ? 'Review lessons' : stats.completed > 0 ? 'Continue lesson' : 'Start lesson';
  const assessmentLabel = passed ? 'Review assessment' : bestScore !== undefined ? 'Retake assessment' : 'Take assessment';

  return (
    <div className="space-y-6">
      {backLink}

      {/* Level hero */}
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-navy-900 via-navy-800 to-brand-700 p-6 text-white shadow-lift sm:p-8">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                Level {level.number} · {level.cefr}
              </span>
              {isCurrent && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" /> Current level
                </span>
              )}
              {passed && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-50">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Assessment passed
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {level.cefr} {level.name}
              <span className="ml-3 align-middle font-khmer text-xl font-semibold text-brand-100 sm:text-2xl">
                {level.nameKm}
              </span>
            </h1>
            <p className="mt-2 text-base font-semibold text-brand-100">{level.tagline}</p>
            <p className="mt-3 text-sm leading-6 text-brand-50/90 sm:text-base">{level.description}</p>
            <p className="mt-3 font-khmer text-sm leading-8 text-brand-50 sm:text-base">{level.descriptionKm}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {level.focus.map((item) => (
                <span key={item} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lg:w-80">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-extrabold text-white">{lessons.length}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-100">Lessons</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">{stats.completed}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-100">Completed</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">{bestScore !== undefined ? `${bestScore}%` : '—'}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-100">Best quiz</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-brand-100">
                <span>Level progress</span>
                <span>{stats.percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={stats.percent}
                aria-label={`${level.cefr} level progress`}
                className="h-2 w-full overflow-hidden rounded-full bg-white/20"
              >
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-500"
                  style={{ width: `${stats.percent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-brand-100">
                {stats.completed} of {stats.total} lessons completed
              </p>
            </div>
            {nextLesson && (
              <LinkButton
                href={`/lessons/${nextLesson.id}`}
                variant="secondary"
                size="md"
                className="mt-4 w-full !bg-white !text-brand-700 hover:!bg-brand-50 active:!bg-brand-100"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" /> {heroCtaLabel}
              </LinkButton>
            )}
            {allComplete && (
              <p className="mt-2 text-center text-xs text-brand-100">All lessons complete — review any lesson any time.</p>
            )}
          </div>
        </div>
      </Card>

      {/* Lesson list */}
      <section aria-label={`${level.cefr} lessons`}>
        <SectionHeading
          title="Lessons in this level"
          description={`Work through the ${lessons.length} lessons in order, then take the level assessment.`}
        />
        <ol className="space-y-4">
          {lessons.map((lesson) => {
            const completed = data.progress.completedLessons[lesson.id];
            const isComplete = Boolean(completed);
            const lessonBest = completed?.bestScore;
            const savedStepRaw = data.progress.lessonSteps[lesson.id]?.step;
            const savedStep =
              typeof savedStepRaw === 'number' ? Math.min(STEP_COUNT - 1, Math.max(0, Math.round(savedStepRaw))) : null;
            const actionLabel = isComplete ? 'Review lesson' : savedStep !== null ? 'Continue lesson' : 'Start lesson';

            return (
              <li key={lesson.id}>
                <Card className={cn('p-5 sm:p-6', isComplete && 'border-emerald-200 dark:border-emerald-900')}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold',
                        isComplete
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200',
                      )}
                    >
                      {lesson.order}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                          Lesson {lesson.order} of {lessons.length}
                        </span>
                        {isComplete && (
                          <Badge tone="green">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Completed
                          </Badge>
                        )}
                        {typeof lessonBest === 'number' && (
                          <Badge tone={lessonBest >= 70 ? 'green' : 'amber'}>
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> Best quiz {lessonBest}%
                          </Badge>
                        )}
                        {!isComplete && savedStep !== null && (
                          <Badge tone="brand">
                            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Resume at step {savedStep + 1} of{' '}
                            {STEP_COUNT}
                          </Badge>
                        )}
                      </div>

                      <h3 className="mt-2 text-lg font-extrabold leading-7 text-ink">{lesson.title}</h3>
                      <p className="font-khmer text-sm text-muted sm:text-base">{lesson.titleKm}</p>
                      <p className="mt-2 text-sm leading-6 text-muted">{lesson.summary}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ListChecks className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.vocab.length} words ·{' '}
                          {lesson.practice.length} practice · {lesson.quiz.length} quiz questions
                        </span>
                        {isComplete && completed && (
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Completed{' '}
                            {formatDate(completed.completedAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 sm:pl-2">
                      <LinkButton
                        href={`/lessons/${lesson.id}`}
                        variant={isComplete ? 'outline' : 'primary'}
                        size="md"
                        className="w-full sm:w-auto"
                      >
                        {actionLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </LinkButton>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Level assessment */}
      <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-card p-5 sm:p-6 dark:border-brand-900 dark:from-brand-950/60">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
              <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-ink">{assessmentTitle}</h2>
                {passed ? (
                  <Badge tone="green">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Passed
                  </Badge>
                ) : bestScore !== undefined ? (
                  <Badge tone="amber">Best score {bestScore}% · Not passed yet</Badge>
                ) : (
                  <Badge tone="neutral">Not taken yet</Badge>
                )}
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{assessmentDescription}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
                <span>
                  Pass mark: <span className="font-bold text-ink">{passScore}%</span>
                </span>
                <span>
                  Best score: <span className="font-bold text-ink">{bestScore !== undefined ? `${bestScore}%` : '—'}</span>
                </span>
                {typeof assessment?.randomCount === 'number' && (
                  <span>{assessment.randomCount} questions per attempt</span>
                )}
              </div>
              <p className="mt-2 text-xs leading-5 text-muted">
                Passing unlocks the next recommended level. You can retake the assessment as often as you like.
              </p>
            </div>
          </div>
          <LinkButton
            href={`/quizzes/assessment-${level.id}`}
            variant={passed ? 'outline' : 'primary'}
            size="lg"
            className="w-full shrink-0 sm:w-auto"
          >
            {assessmentLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
        </div>
      </Card>

      {/* Previous / next level */}
      <nav aria-label="Level navigation" className="grid gap-4 sm:grid-cols-2">
        {previousLevel ? (
          <Link
            href={`/learn/${previousLevel.id}`}
            className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-brand-300 hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:border-brand-700"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" aria-hidden="true" /> Previous level
            </span>
            <p className="mt-1.5 text-base font-bold text-ink">
              {previousLevel.cefr} · {previousLevel.name}
            </p>
            <p className="font-khmer text-sm text-muted">{previousLevel.nameKm}</p>
          </Link>
        ) : (
          <div
            aria-disabled="true"
            className="hidden items-center justify-center rounded-2xl border border-dashed border-line p-4 text-sm text-muted sm:flex"
          >
            This is the first level
          </div>
        )}
        {nextLevel ? (
          <Link
            href={`/learn/${nextLevel.id}`}
            className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-brand-300 hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-right dark:hover:border-brand-700"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              Next level <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-base font-bold text-ink">
              {nextLevel.cefr} · {nextLevel.name}
            </p>
            <p className="font-khmer text-sm text-muted">{nextLevel.nameKm}</p>
          </Link>
        ) : (
          <div
            aria-disabled="true"
            className="hidden items-center justify-center rounded-2xl border border-dashed border-line p-4 text-sm text-muted sm:flex"
          >
            You have reached the final level
          </div>
        )}
      </nav>
    </div>
  );
}
