'use client';

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Route,
  Star,
  Trophy,
} from 'lucide-react';
import { Badge, Card, LoadingState, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { LearnLevelMark } from '@/components/learning/LearnLevelMark';
import { LEVELS, getLevelLessonCount } from '@/data/curriculum';
import { getQuizById } from '@/data/quizzes';
import {
  getBestAssessmentScores,
  getCurrentLevelId,
  getLevelStats,
  getOverallStats,
  hasPassedAssessment,
} from '@/lib/progress';
import { cn } from '@/lib/utils';

export default function LearnPage() {
  const { data, hydrated } = useAcademy();

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Your roadmap"
          title="Learning Paths"
          description="Your road from Pre-A1 to C2 — seven guided levels, each with five lessons and a level assessment."
          icon={Route}
        />
        <LoadingState label="Loading your learning paths…" />
      </div>
    );
  }

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = LEVELS.find((level) => level.id === currentLevelId) ?? LEVELS[0];
  const currentIndex = LEVELS.findIndex((level) => level.id === currentLevelId);
  const nextLevel = currentIndex >= 0 ? LEVELS[currentIndex + 1] : undefined;
  const overall = getOverallStats(data.progress, data.quizzes);
  const bestScores = getBestAssessmentScores(data.quizzes);
  const currentAssessment = getQuizById(`assessment-${currentLevel.id}`);
  const currentPassScore = currentAssessment?.passScore ?? 70;
  const allPassed = LEVELS.every((level) => hasPassedAssessment(data.quizzes, level.id));

  return (
    <div>
      <PageHeader
        eyebrow="Your roadmap"
        title="Learning Paths"
        description="Your road from Pre-A1 to C2 — seven guided levels, each with five lessons and a level assessment."
        icon={Route}
        actions={
          <LinkButton href="/lessons" variant="outline" size="sm">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Lesson library
          </LinkButton>
        }
      />

      {/* Current level banner */}
      <Card className="mb-6 overflow-hidden border-brand-200 bg-gradient-to-br from-brand-50 via-card to-card p-5 sm:p-6 dark:border-brand-900 dark:from-brand-950/70">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" /> Current level
                </Badge>
                <span className="text-sm font-extrabold text-ink">
                  {currentLevel.cefr} · {currentLevel.name}
                </span>
                <span className="font-khmer text-sm text-muted">{currentLevel.nameKm}</span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                {allPassed
                  ? `You have passed all ${LEVELS.length} level assessments. Keep refining your English at ${currentLevel.cefr} ${currentLevel.name} — every level stays open for review.`
                  : `You are working through ${currentLevel.cefr} ${currentLevel.name}. Pass the ${currentLevel.cefr} assessment with ${currentPassScore}% or higher to advance to the next recommended level${nextLevel ? ` (${nextLevel.cefr} ${nextLevel.name})` : ''}. Levels stay open, so you can always go back and review.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <LinkButton href={`/learn/${currentLevel.id}`} variant="primary" size="sm">
                  Open current level <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton href={`/quizzes/assessment-${currentLevel.id}`} variant="outline" size="sm">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />{' '}
                  {hasPassedAssessment(data.quizzes, currentLevel.id) ? 'Review assessment' : 'Take assessment'}
                </LinkButton>
              </div>
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-line bg-card p-4 lg:w-72">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted">
              <span>Overall course progress</span>
              <span className="text-brand-700 dark:text-brand-300">{overall.lessonPercent}%</span>
            </div>
            <ProgressBar className="mt-2" value={overall.lessonPercent} tone="brand" label="Course progress" />
            <p className="mt-2.5 text-xs leading-5 text-muted">
              <span className="font-bold text-ink">{overall.lessonsCompleted}</span> of {overall.lessonsTotal} lessons completed ·{' '}
              <span className="font-bold text-ink">{overall.levelsPassed}</span> of {LEVELS.length} assessments passed
            </p>
          </div>
        </div>
      </Card>

      {/* Levels */}
      <div className="grid gap-5 lg:grid-cols-2">
        {LEVELS.map((level) => {
          const stats = getLevelStats(level.id, data.progress.completedLessons);
          const isCurrent = level.id === currentLevelId;
          const passed = hasPassedAssessment(data.quizzes, level.id);
          const bestScore = bestScores[level.id];
          const lessonCount = getLevelLessonCount(level.id);
          const assessment = getQuizById(`assessment-${level.id}`);
          const passScore = assessment?.passScore ?? 70;
          const assessmentLabel = passed ? 'Review assessment' : bestScore !== undefined ? 'Retake assessment' : 'Take assessment';
          const visibleFocus = level.focus.slice(0, 4);
          const extraFocus = level.focus.length - visibleFocus.length;

          return (
            <Card
              key={level.id}
              className={cn(
                'flex flex-col p-5 sm:p-6',
                isCurrent && 'border-brand-300 ring-1 ring-brand-200 dark:border-brand-700 dark:ring-brand-900',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <LearnLevelMark number={level.number} active={isCurrent} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-600 dark:text-brand-400">
                        {level.cefr}
                      </span>
                      {isCurrent && (
                        <Badge tone="brand">
                          <Star className="h-3 w-3" aria-hidden="true" /> Current level
                        </Badge>
                      )}
                      {passed && (
                        <Badge tone="green">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Assessment passed
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold text-ink sm:text-xl">{level.name}</h2>
                    <p className="font-khmer text-sm text-muted">{level.nameKm}</p>
                  </div>
                </div>
                {typeof bestScore === 'number' && (
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                      passed
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
                    )}
                    title={`Best assessment score: ${bestScore}%`}
                  >
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> {bestScore}%
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm font-semibold text-ink">{level.tagline}</p>
              <p className="mt-1 text-sm leading-6 text-muted">{level.description}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {visibleFocus.map((item) => (
                  <span key={item} className="rounded-full bg-soft px-2.5 py-1 text-xs font-medium text-muted">
                    {item}
                  </span>
                ))}
                {extraFocus > 0 && (
                  <span
                    className="rounded-full bg-soft px-2.5 py-1 text-xs font-medium text-muted"
                    title={level.focus.slice(4).join(', ')}
                  >
                    +{extraFocus} more
                  </span>
                )}
              </div>

              <div className="mt-5 rounded-2xl bg-soft/70 p-4">
                <ProgressBar
                  value={stats.percent}
                  tone={passed ? 'green' : 'brand'}
                  label={`${stats.completed} of ${stats.total} lessons completed`}
                  showValue
                />
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {lessonCount} lessons
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" /> Best assessment:{' '}
                    <span className="font-bold text-ink">{bestScore !== undefined ? `${bestScore}%` : 'Not taken yet'}</span>
                  </span>
                  <span>Pass mark: {passScore}%</span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                <LinkButton
                  href={`/learn/${level.id}`}
                  variant={isCurrent ? 'primary' : 'secondary'}
                  size="md"
                  className="w-full sm:w-auto"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" /> Open level
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton
                  href={`/quizzes/assessment-${level.id}`}
                  variant="outline"
                  size="md"
                  className="w-full sm:w-auto"
                >
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> {assessmentLabel}
                </LinkButton>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
