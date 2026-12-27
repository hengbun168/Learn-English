'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  Flame,
  Layers,
  LayoutDashboard,
  Route,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { LinkButton } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/primitives';
import { ALL_LESSONS, LEVELS } from '@/data/curriculum';
import { VOCABULARY } from '@/data/vocabulary';
import { getCurrentLevelId, getLevelStats, getRecommendedLesson, getStreak } from '@/lib/progress';
import { cn, percentage } from '@/lib/utils';

const STAT_TONES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300',
} as const;

type StatTone = keyof typeof STAT_TONES;

function LocalBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Saved only in this browser
    </span>
  );
}

function ZeroStat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <dt className="flex items-center gap-1.5 text-[11px] font-semibold leading-tight text-muted">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-2 text-lg font-extrabold tracking-tight text-ink">{value}</dd>
    </div>
  );
}

function PreviewStat({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  tone: StatTone;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-surface p-4">
      <dt className="flex items-start justify-between gap-2 text-[11px] font-semibold leading-tight text-muted">
        <span className="pt-0.5">{label}</span>
        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', STAT_TONES[tone])}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </dt>
      <dd className="mt-2">
        <span className="block text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{value}</span>
        <span className="mt-0.5 block text-[11px] leading-4 text-muted">{hint}</span>
      </dd>
    </div>
  );
}

function ProgressSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="relative overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-card sm:p-7"
    >
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="flex items-center justify-between gap-3">
          <div className="h-8 w-44 rounded-xl bg-soft" />
          <div className="h-6 w-36 rounded-full bg-soft" />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-2xl bg-soft" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-soft" />
              <div className="h-4 w-40 rounded bg-soft" />
              <div className="h-3 w-32 rounded bg-soft" />
            </div>
          </div>
          <div className="mt-4 h-2 w-full rounded-full bg-soft" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 rounded-2xl border border-line bg-surface" />
          ))}
        </div>
        <div className="h-28 rounded-2xl bg-soft" />
      </div>
      <span className="sr-only">Loading your saved progress…</span>
    </div>
  );
}

function ZeroState() {
  const lessonsTotal = ALL_LESSONS.length;
  const wordsTotal = VOCABULARY.length;
  const firstLevel = LEVELS[0];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-100/70 blur-3xl dark:bg-brand-950/70"
      />
      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            </span>
            Your dashboard preview
          </span>
          <LocalBadge />
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
              Your journey starts with one lesson.
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              You have no saved progress on this device yet. Finish a lesson, review a flashcard or take a quiz,
              and your stats will appear here automatically.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ZeroStat icon={BookOpenCheck} label="Lessons completed" value={`0 / ${lessonsTotal}`} />
          <ZeroStat icon={Layers} label="Words learned" value={`0 / ${wordsTotal}`} />
          <ZeroStat icon={ClipboardCheck} label="Quizzes taken" value="0" />
          <ZeroStat icon={Trophy} label="Certificates" value="0" />
        </dl>
        <p className="mt-3 text-xs leading-5 text-muted">
          Start at{' '}
          <span className="font-semibold text-ink">
            {firstLevel.cefr} · {firstLevel.name}
          </span>{' '}
          — all {LEVELS.length} levels are open, so you can begin wherever you feel ready.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <LinkButton href="/dashboard" size="md" className="w-full sm:w-auto">
            Start on your dashboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
          <LinkButton href="/lessons" variant="outline" size="md" className="w-full sm:w-auto">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse lessons
          </LinkButton>
        </div>
        <p className="mt-4 text-xs text-muted">
          No sign-up needed. Your progress is saved on this device automatically.
        </p>
      </div>
    </div>
  );
}

export function HomeProgressPreview() {
  const { data, hydrated } = useAcademy();

  // Server render and the first client render show the skeleton, so date- and
  // device-specific values never cause a hydration mismatch.
  if (!hydrated) {
    return <ProgressSkeleton />;
  }

  const completedLessons = data.progress.completedLessons;
  const completedCount = ALL_LESSONS.filter((lesson) => Boolean(completedLessons[lesson.id])).length;
  const wordsLearned = Object.keys(data.vocabulary.learned).length;
  const quizzesTaken = data.quizzes.history.length;
  const certificates = data.quizzes.certificates.length;
  const hasActivity = Object.values(data.activity.dailySeconds).some((seconds) => seconds > 0);
  const hasProgress =
    completedCount > 0 ||
    wordsLearned > 0 ||
    quizzesTaken > 0 ||
    certificates > 0 ||
    hasActivity ||
    data.vocabulary.favorites.length > 0 ||
    data.translator.history.length > 0;

  if (!hasProgress) {
    return <ZeroState />;
  }

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = LEVELS.find((level) => level.id === currentLevelId) ?? LEVELS[0];
  const levelStats = getLevelStats(currentLevel.id, completedLessons);
  const streak = getStreak(data.activity);
  const recommended = getRecommendedLesson(data.progress, data.quizzes);
  const recommendedLevel = LEVELS.find((level) => level.id === recommended.lesson.levelId) ?? LEVELS[0];
  const lessonPercent = percentage(completedCount, ALL_LESSONS.length);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-brand-100/60 blur-3xl dark:bg-brand-950/60"
      />
      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            </span>
            Your dashboard preview
          </span>
          <LocalBadge />
        </div>

        {/* Current level */}
        <div className="mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-base font-extrabold text-white shadow-sm">
                {currentLevel.cefr}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Current level</p>
                <p className="mt-0.5 text-base font-extrabold leading-snug text-ink sm:text-lg">
                  {currentLevel.name}
                  <span className="ml-2 font-khmer text-sm font-semibold text-muted" lang="km">
                    {currentLevel.nameKm}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Level {currentLevel.number + 1} of {LEVELS.length} · {currentLevel.tagline}
                </p>
              </div>
            </div>
            <Link
              href={`/learn/${currentLevel.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-xs font-bold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
            >
              View level
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ProgressBar
            className="mt-4"
            value={levelStats.percent}
            showValue
            label={`${levelStats.completed} of ${levelStats.total} lessons completed in ${currentLevel.cefr}`}
          />
        </div>

        {/* Real stats */}
        <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <PreviewStat
            icon={BookOpenCheck}
            tone="brand"
            label="Lessons completed"
            value={`${completedCount} / ${ALL_LESSONS.length}`}
            hint={`${lessonPercent}% of the course`}
          />
          <PreviewStat
            icon={Flame}
            tone="amber"
            label="Study streak"
            value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
            hint={streak > 0 ? 'Keep it going today' : 'Study today to start one'}
          />
          <PreviewStat
            icon={Layers}
            tone="violet"
            label="Words learned"
            value={`${wordsLearned}`}
            hint={`of ${VOCABULARY.length} vocabulary words`}
          />
          <PreviewStat
            icon={ClipboardCheck}
            tone="emerald"
            label="Quizzes taken"
            value={`${quizzesTaken}`}
            hint={`${certificates} ${certificates === 1 ? 'certificate' : 'certificates'} earned`}
          />
        </dl>

        {/* Recommended lesson */}
        <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 sm:p-5 dark:border-brand-900 dark:bg-brand-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
              <Route className="h-3.5 w-3.5" aria-hidden="true" />
              {recommended.allComplete ? 'All lessons complete — revisit' : 'Recommended next lesson'}
            </p>
            <span className="inline-flex items-center rounded-full bg-card px-2.5 py-1 text-[11px] font-bold text-brand-700 shadow-sm dark:text-brand-300">
              {recommendedLevel.cefr} · {recommendedLevel.name}
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-snug text-ink">{recommended.lesson.title}</p>
              <p className="mt-0.5 font-khmer text-sm leading-6 text-muted" lang="km">
                {recommended.lesson.titleKm}
              </p>
              <p className="mt-1 text-xs text-muted">
                Lesson {recommended.lesson.order} · {recommended.lesson.durationMinutes} min
              </p>
            </div>
            <LinkButton href={`/lessons/${recommended.lesson.id}`} size="md" className="w-full shrink-0 sm:w-auto">
              {recommended.allComplete ? 'Review lesson' : 'Continue lesson'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            href="/progress"
            className="inline-flex items-center gap-1.5 rounded-lg text-sm font-bold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
          >
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            View full progress
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Open dashboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
