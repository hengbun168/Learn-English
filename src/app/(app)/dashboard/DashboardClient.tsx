'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flame,
  GraduationCap,
  Headphones,
  Languages,
  Layers,
  Library,
  Mic,
  PenLine,
  Play,
  RotateCcw,
  Route,
  Settings,
  Sparkles,
  SpellCheck,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { Badge, Card, LoadingState, PageHeader, ProgressBar, SectionHeading, StatCard } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { LearnLevelMark } from '@/components/learning/LearnLevelMark';
import { LEVELS, getLevel, getLessonById } from '@/data/curriculum';
import {
  getBestAssessmentScores,
  getCurrentLevelId,
  getDailyGoals,
  getLevelStats,
  getOverallStats,
  getRecommendedLesson,
  getSecondsInLastDays,
  getStreak,
  getWeeklyActivity,
  hasPassedAssessment,
} from '@/lib/progress';
import { countDueCards } from '@/lib/srs';
import { cn, formatDate, formatStudyTime, getDateKey } from '@/lib/utils';

interface QuickLink {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}

const QUICK_LINKS: QuickLink[] = [
  {
    href: '/translator',
    title: 'Translator',
    description: 'Translate English and Khmer offline.',
    icon: Languages,
    iconClass: 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300',
  },
  {
    href: '/vocabulary',
    title: 'Vocabulary',
    description: 'Browse and save bilingual words.',
    icon: Library,
    iconClass: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300',
  },
  {
    href: '/flashcards',
    title: 'Flashcards',
    description: 'Review due words with spaced repetition.',
    icon: Layers,
    iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300',
  },
  {
    href: '/grammar',
    title: 'Grammar',
    description: 'Master rules with clear examples.',
    icon: SpellCheck,
    iconClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  },
  {
    href: '/speaking',
    title: 'Speaking',
    description: 'Practise everyday phrases aloud.',
    icon: Mic,
    iconClass: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300',
  },
  {
    href: '/listening',
    title: 'Listening',
    description: 'Train your ear with real dialogues.',
    icon: Headphones,
    iconClass: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300',
  },
  {
    href: '/reading',
    title: 'Reading',
    description: 'Read stories with Khmer support.',
    icon: BookOpenCheck,
    iconClass: 'bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-300',
  },
  {
    href: '/writing',
    title: 'Writing',
    description: 'Write sentences and get instant checks.',
    icon: PenLine,
    iconClass: 'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300',
  },
  {
    href: '/quizzes',
    title: 'Quizzes',
    description: 'Take assessments and earn certificates.',
    icon: ClipboardCheck,
    iconClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300',
  },
];

export function DashboardClient() {
  const { data, hydrated } = useAcademy();

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="space-y-3" aria-hidden="true">
          <div className="h-4 w-40 animate-pulse rounded-lg bg-soft" />
          <div className="h-8 w-72 max-w-full animate-pulse rounded-xl bg-soft" />
          <div className="h-4 w-56 animate-pulse rounded-lg bg-soft" />
        </div>
        <LoadingState label="Loading your dashboard…" />
      </div>
    );
  }

  const now = new Date();
  const todayKey = getDateKey(now);
  const todayLabel = formatDate(now, { weekday: 'long', month: 'long', day: 'numeric' });
  const displayName = data.settings.displayName.trim();

  const recommended = getRecommendedLesson(data.progress, data.quizzes);
  const recommendedLesson = recommended.lesson;
  const recommendedLevel = getLevel(recommended.levelId) ?? LEVELS[0];

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = getLevel(currentLevelId) ?? LEVELS[0];
  const currentLevelStats = getLevelStats(currentLevelId, data.progress.completedLessons);
  const levelPassed = hasPassedAssessment(data.quizzes, currentLevelId);
  const levelBestScore = getBestAssessmentScores(data.quizzes)[currentLevelId];

  const overall = getOverallStats(data.progress, data.quizzes);
  const streak = getStreak(data.activity, todayKey);
  const wordsLearned = Object.keys(data.vocabulary.learned).length;
  const dueCards = countDueCards(data.vocabulary, now);
  const goals = getDailyGoals(data, todayKey);

  const weekly = getWeeklyActivity(data.activity, now);
  const weeklySeconds = getSecondsInLastDays(data.activity, 7, now);
  const maxSeconds = Math.max(...weekly.map((day) => day.seconds), 1);

  const savedStepRaw = data.progress.lessonSteps[recommendedLesson.id]?.step;
  const savedStep = typeof savedStepRaw === 'number' ? Math.min(6, Math.max(0, Math.round(savedStepRaw))) : null;
  const continueLabel = recommended.allComplete ? 'Review lesson' : savedStep !== null ? 'Resume lesson' : 'Start lesson';

  const lastLesson = data.progress.lastLessonId ? getLessonById(data.progress.lastLessonId) : undefined;
  const resumeLesson =
    lastLesson && !data.progress.completedLessons[lastLesson.id] && lastLesson.id !== recommendedLesson.id
      ? lastLesson
      : null;
  const resumeStepRaw = resumeLesson ? data.progress.lessonSteps[resumeLesson.id]?.step : undefined;
  const resumeStep = typeof resumeStepRaw === 'number' ? Math.min(6, Math.max(0, Math.round(resumeStepRaw))) : null;

  const minutesLeft = Math.max(0, goals.minutesGoal - goals.minutesDone);
  const wordsLeft = Math.max(0, goals.vocabGoal - goals.vocabDone);
  const goalComplete = minutesLeft === 0 && wordsLeft === 0;
  const remainingParts: string[] = [];
  if (minutesLeft > 0) remainingParts.push(`${minutesLeft} min of study`);
  if (wordsLeft > 0) remainingParts.push(`${wordsLeft} ${wordsLeft === 1 ? 'word' : 'words'} to review`);

  const assessmentLabel = levelPassed ? 'Review assessment' : levelBestScore !== undefined ? 'Retake assessment' : 'Take assessment';
  const lessonProgressPercent = overall.lessonPercent;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={todayLabel}
        title={`Welcome back, ${displayName || 'learner'}`}
        description="Here is your learning snapshot. Pick up your next lesson, keep your streak alive and hit today’s goals."
        icon={Sparkles}
        actions={
          <>
            <LinkButton href="/lessons" variant="outline" size="sm">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> Lesson library
            </LinkButton>
            <LinkButton href="/learn" variant="secondary" size="sm">
              <Route className="h-4 w-4" aria-hidden="true" /> Learning paths
            </LinkButton>
          </>
        }
      />

      {/* Continue learning hero */}
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-brand-700 via-brand-600 to-navy-900 p-6 text-white shadow-lift sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-100">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> Continue learning
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              <Route className="h-3.5 w-3.5" aria-hidden="true" /> Current level: {currentLevel.cefr} · {currentLevel.name}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-white">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" /> {recommendedLevel.cefr} · {recommendedLevel.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-white">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {recommendedLesson.durationMinutes} min
            </span>
            {savedStep !== null && !recommended.allComplete && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-white">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Step {savedStep + 1} of 7 saved
              </span>
            )}
          </div>

          {recommended.allComplete && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-50">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> All {overall.lessonsTotal} lessons complete — review this lesson or revisit any level.
            </p>
          )}

          <h2 className="mt-4 max-w-2xl text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {recommendedLesson.title}
          </h2>
          <p className="mt-1 font-khmer text-base text-brand-100 sm:text-lg">{recommendedLesson.titleKm}</p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-50/90">{recommendedLesson.summary}</p>

          <div className="mt-6 max-w-md">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-medium text-brand-100">
              <span>
                Course progress · {overall.lessonsCompleted} of {overall.lessonsTotal} lessons
              </span>
              <span>{lessonProgressPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={lessonProgressPercent}
              aria-label="Course progress"
              className="h-2 w-full overflow-hidden rounded-full bg-white/20"
            >
              <div className="h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${lessonProgressPercent}%` }} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LinkButton
              href={`/lessons/${recommendedLesson.id}`}
              size="lg"
              variant="secondary"
              className="!bg-white !text-brand-700 hover:!bg-brand-50 active:!bg-brand-100"
            >
              <Play className="h-4 w-4" aria-hidden="true" /> {continueLabel}
            </LinkButton>
            <Link
              href="/lessons"
              className="inline-flex items-center gap-1.5 rounded-xl px-2 py-2 text-sm font-semibold text-white/90 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Browse all lessons <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>

      {/* Resume last opened lesson when it differs from the recommendation */}
      {resumeLesson && (
        <Card className="flex flex-col gap-4 border-brand-200 bg-brand-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-brand-900 dark:bg-brand-950/40">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand-600 shadow-card dark:text-brand-300">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink">Pick up where you left off</p>
              <p className="mt-0.5 text-sm text-muted">
                Resume: <span className="font-semibold text-ink">{resumeLesson.title}</span>
                {resumeStep !== null ? ` · Step ${resumeStep + 1} of 7` : ''}
              </p>
              <p className="font-khmer text-sm text-muted">{resumeLesson.titleKm}</p>
            </div>
          </div>
          <LinkButton href={`/lessons/${resumeLesson.id}`} variant="outline" size="md" className="shrink-0">
            Resume lesson <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={Flame}
          label="Study streak"
          value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
          hint={streak > 0 ? 'Keep it going today!' : 'Study today to start a streak'}
          tone="amber"
        />
        <StatCard
          icon={BookOpen}
          label="Lessons completed"
          value={`${overall.lessonsCompleted}/${overall.lessonsTotal}`}
          hint={`${overall.lessonPercent}% of the full course`}
          tone="brand"
        />
        <StatCard icon={Library} label="Words learned" value={wordsLearned} hint="Saved in your vocabulary" tone="violet" />
        <StatCard icon={Award} label="Certificates" value={overall.certificates} hint="Quiz certificates earned" tone="green" />
        <StatCard
          icon={Layers}
          label="Due flashcards"
          value={dueCards}
          hint={dueCards > 0 ? 'Ready for review now' : 'Nothing due right now'}
          tone={dueCards > 0 ? 'rose' : 'neutral'}
        />
      </div>

      {/* Activity, goals and level */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5 sm:p-6">
            <SectionHeading
              title="Weekly activity"
              description={`${formatStudyTime(weeklySeconds)} of study in the last 7 days.`}
              action={
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> This week
                </span>
              }
            />
            <div
              className="grid grid-cols-7 gap-2 sm:gap-3"
              role="group"
              aria-label={`Weekly study activity: ${formatStudyTime(weeklySeconds)} in total over the last 7 days`}
            >
              {weekly.map((day, index) => {
                const percent = day.seconds > 0 ? Math.max(8, Math.round((day.seconds / maxSeconds) * 100)) : 0;
                const isToday = index === weekly.length - 1;
                const minutes = Math.round(day.seconds / 60);
                const label = `${day.label}: ${formatStudyTime(day.seconds)}${isToday ? ' (today)' : ''}`;
                return (
                  <div key={day.dateKey} className="flex min-w-0 flex-col items-center gap-1.5">
                    <div className="flex h-36 w-full items-end justify-center">
                      {day.seconds > 0 ? (
                        <div
                          role="img"
                          aria-label={label}
                          title={label}
                          className={cn(
                            'w-full max-w-[36px] rounded-t-lg bg-gradient-to-t transition-all',
                            isToday ? 'from-brand-700 to-brand-400' : 'from-brand-600/80 to-brand-400/70',
                          )}
                          style={{ height: `${percent}%` }}
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={label}
                          title={label}
                          className="h-1.5 w-full max-w-[36px] rounded-full bg-soft"
                        />
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-[11px] font-semibold',
                        isToday ? 'text-brand-700 dark:text-brand-300' : 'text-muted',
                      )}
                    >
                      {day.label}
                    </span>
                    <span className="text-[10px] font-medium text-muted">{minutes > 0 ? `${minutes}m` : '0m'}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Total this week:{' '}
              <span className="font-bold text-ink">{formatStudyTime(weeklySeconds)}</span>
            </p>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionHeading title="Daily goals" description={`Today · ${todayLabel}`} />
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <ProgressBar
                  value={goals.minutesPercent}
                  tone="brand"
                  label={`Study time · ${goals.minutesDone} / ${goals.minutesGoal} min`}
                  showValue
                />
                <p className="mt-2 text-xs text-muted">
                  {minutesLeft > 0 ? `${minutesLeft} min left to reach today’s study goal.` : 'Study goal reached for today.'}
                </p>
              </div>
              <div>
                <ProgressBar
                  value={goals.vocabPercent}
                  tone="green"
                  label={`Vocabulary · ${goals.vocabDone} / ${goals.vocabGoal} words`}
                  showValue
                />
                <p className="mt-2 text-xs text-muted">
                  {wordsLeft > 0 ? `${wordsLeft} ${wordsLeft === 1 ? 'word' : 'words'} left to reach today’s vocabulary goal.` : 'Vocabulary goal reached for today.'}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-soft px-4 py-3">
              <p className="text-sm leading-6 text-ink">
                {goalComplete
                  ? 'Both daily goals are complete — anything more today is a bonus!'
                  : `Still to go today: ${remainingParts.join(' and ')}.`}
              </p>
              <p className="mt-1 text-xs text-muted">
                {dueCards > 0
                  ? `${dueCards} flashcard${dueCards === 1 ? '' : 's'} due for review right now.`
                  : 'No flashcards are due right now.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton href="/flashcards" variant="primary" size="sm">
                <Layers className="h-4 w-4" aria-hidden="true" /> Review flashcards
              </LinkButton>
              <LinkButton href="/settings" variant="outline" size="sm">
                <Settings className="h-4 w-4" aria-hidden="true" /> Adjust goals
              </LinkButton>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">Your current level</h2>
                <p className="mt-0.5 text-sm text-muted">Pass the assessment to move on.</p>
              </div>
              <LearnLevelMark number={currentLevel.number} active />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{currentLevel.cefr}</Badge>
              <span className="text-base font-extrabold text-ink">{currentLevel.name}</span>
              <span className="font-khmer text-sm text-muted">{currentLevel.nameKm}</span>
            </div>
            <ProgressBar
              className="mt-4"
              value={currentLevelStats.percent}
              tone="brand"
              label={`${currentLevelStats.completed} of ${currentLevelStats.total} lessons completed`}
              showValue
            />
            <p className="mt-3 text-sm leading-6 text-muted">
              {levelPassed
                ? `Assessment passed${typeof levelBestScore === 'number' ? ` with a best score of ${levelBestScore}%` : ''}. Keep reviewing or move ahead at your own pace.`
                : currentLevelStats.percent === 100
                  ? 'All lessons in this level are complete. Take the assessment to unlock the next recommended level.'
                  : 'Finish the lessons, then pass the level assessment to unlock the next recommended level.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton href={`/learn/${currentLevel.id}`} variant="primary" size="sm">
                Open level <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href={`/quizzes/assessment-${currentLevel.id}`} variant="outline" size="sm">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> {assessmentLabel}
              </LinkButton>
            </div>
          </Card>

          <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-card p-5 sm:p-6 dark:border-brand-900 dark:from-brand-950/60">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-card">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-ink">How to level up</h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Complete the lessons in your level, then score 70% or higher on the level assessment. The next level becomes your
                  recommended path, and every level stays open for review.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick links */}
      <section aria-label="Quick links">
        <SectionHeading title="Quick links" description="Jump straight into any part of the academy." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-3.5 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:border-brand-700"
              >
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', item.iconClass)}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink">{item.title}</span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-600"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">{item.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
