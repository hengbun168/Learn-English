'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Clock,
  Flame,
  Layers,
  Library,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { LEVELS } from '@/data/curriculum';
import { VOCABULARY } from '@/data/vocabulary';
import {
  getActiveDayCount,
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
import { cn, formatDateTime, formatStudyTime } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { Badge, Card, EmptyState, LoadingState, Notice, PageHeader, ProgressBar, StatCard } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { CertificateGallery } from '@/components/quiz/CertificateGallery';

export default function ProgressPage() {
  const { data, hydrated } = useAcademy();

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Your journey"
          title="Learning Progress"
          description="Detailed breakdown of your lessons, skills, vocabulary, streak and certificates."
          icon={TrendingUp}
        />
        <LoadingState label="Calculating your progress…" />
      </div>
    );
  }

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = LEVELS.find((level) => level.id === currentLevelId) ?? LEVELS[0];
  const overall = getOverallStats(data.progress, data.quizzes);
  const bestScores = getBestAssessmentScores(data.quizzes);
  const streak = getStreak(data.activity);
  const activeDays = getActiveDayCount(data.activity);
  const goals = getDailyGoals(data);
  const weekly = getWeeklyActivity(data.activity);
  const weeklySeconds = getSecondsInLastDays(data.activity, 7);
  const totalSeconds = Object.values(data.activity.dailySeconds).reduce((sum, s) => sum + (s || 0), 0);
  const maxSeconds = Math.max(...weekly.map((day) => day.seconds), 1);
  const recommended = getRecommendedLesson(data.progress, data.quizzes);
  const vocabLearned = Object.keys(data.vocabulary.learned).length;
  const recentQuizzes = [...data.quizzes.history]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 6);

  const skillRows = [
    { label: 'Lessons', done: overall.lessonsCompleted, total: overall.lessonsTotal, href: '/lessons' },
    { label: 'Grammar topics', done: overall.grammarStudied, total: overall.grammarTotal, href: '/grammar' },
    { label: 'Reading passages', done: overall.readingCompleted, total: overall.readingTotal, href: '/reading' },
    { label: 'Listening lessons', done: overall.listeningCompleted, total: overall.listeningTotal, href: '/listening' },
    { label: 'Speaking phrases', done: overall.speakingPracticed, total: overall.speakingTotal, href: '/speaking' },
    { label: 'Writing exercises', done: overall.writingCompleted, total: overall.writingTotal, href: '/writing' },
    { label: 'Vocabulary learned', done: vocabLearned, total: VOCABULARY.length, href: '/vocabulary' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Your journey"
        title="Learning Progress"
        description="Track every lesson, skill, vocabulary word, study day and quiz score. Everything below is calculated from your real LocalStorage activity."
        icon={TrendingUp}
        actions={
          <LinkButton href="/settings" variant="outline" size="sm">
            <Settings className="h-4 w-4" aria-hidden="true" /> Backup data
          </LinkButton>
        }
      />

      <Notice tone="info">
        Progress is saved locally in this browser and device only. It does not sync automatically across other
        browsers or devices — export a JSON backup from Settings whenever you want to keep a copy.
      </Notice>

      {/* Top stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Current level"
          value={currentLevel.cefr}
          hint={currentLevel.name}
          tone="brand"
        />
        <StatCard
          icon={Flame}
          label="Learning streak"
          value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
          hint={`${activeDays} active day${activeDays === 1 ? '' : 's'} total`}
          tone="amber"
        />
        <StatCard
          icon={Clock}
          label="Total study time"
          value={formatStudyTime(totalSeconds)}
          hint={`${formatStudyTime(weeklySeconds)} in the last 7 days`}
          tone="violet"
        />
        <StatCard
          icon={Award}
          label="Certificates earned"
          value={overall.certificates}
          hint={`${overall.quizzesTaken} quiz attempt${overall.quizzesTaken === 1 ? '' : 's'}`}
          tone="green"
        />
      </div>

      {/* Recommended Next Lesson */}
      <Card className="flex flex-col gap-4 border-brand-200 bg-brand-50/70 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-brand-900 dark:bg-brand-950/40">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            Recommended next lesson
          </p>
          <p className="mt-1 text-lg font-extrabold text-ink">{recommended.lesson.title}</p>
          <p className="font-khmer text-sm text-muted" lang="km">{recommended.lesson.titleKm}</p>
        </div>
        <LinkButton href={`/lessons/${recommended.lesson.id}`} variant="primary" size="md" className="shrink-0">
          {recommended.allComplete ? 'Review lesson' : 'Open lesson'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </LinkButton>
      </Card>

      {/* Weekly Activity + Daily Goals */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-ink">Last 7 days</h2>
          <p className="mt-1 text-sm text-muted">{formatStudyTime(weeklySeconds)} studied this week.</p>
          <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-3">
            {weekly.map((day, idx) => {
              const height = day.seconds > 0 ? Math.max(8, Math.round((day.seconds / maxSeconds) * 100)) : 0;
              const isToday = idx === weekly.length - 1;
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
                  <div className="flex h-36 w-full items-end justify-center">
                    {day.seconds > 0 ? (
                      <div
                        title={`${day.label}: ${formatStudyTime(day.seconds)}`}
                        className={cn(
                          'w-full max-w-[36px] rounded-t-lg bg-gradient-to-t',
                          isToday ? 'from-brand-700 to-brand-400' : 'from-brand-600/80 to-brand-400/70',
                        )}
                        style={{ height: `${height}%` }}
                      />
                    ) : (
                      <div className="h-1.5 w-full max-w-[36px] rounded-full bg-soft" />
                    )}
                  </div>
                  <span className={cn('text-[11px] font-semibold', isToday ? 'text-brand-700 dark:text-brand-300' : 'text-muted')}>
                    {day.label}
                  </span>
                  <span className="text-[10px] text-muted">{Math.round(day.seconds / 60)}m</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-ink">Today’s goals</h2>
            <p className="mt-1 text-sm text-muted">Keep building a consistent daily habit.</p>
          </div>
          <ProgressBar
            value={goals.minutesPercent}
            tone="brand"
            label={`Study minutes · ${goals.minutesDone} / ${goals.minutesGoal} min`}
            showValue
          />
          <ProgressBar
            value={goals.vocabPercent}
            tone="green"
            label={`Vocabulary reviewed · ${goals.vocabDone} / ${goals.vocabGoal} words`}
            showValue
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <LinkButton href="/flashcards" variant="secondary" size="sm">
              <Layers className="h-4 w-4" aria-hidden="true" /> Flashcards
            </LinkButton>
            <LinkButton href="/vocabulary" variant="outline" size="sm">
              <Library className="h-4 w-4" aria-hidden="true" /> Word bank
            </LinkButton>
          </div>
        </Card>
      </div>

      {/* Skills + CEFR Level Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-ink">Skill breakdown</h2>
          <div className="space-y-4">
            {skillRows.map((row) => {
              const percent = row.total > 0 ? Math.round((row.done / row.total) * 100) : 0;
              return (
                <Link key={row.label} href={row.href} className="block rounded-xl p-1 transition hover:bg-soft/70">
                  <ProgressBar
                    value={percent}
                    tone={percent === 100 ? 'green' : 'brand'}
                    label={`${row.label} · ${row.done} / ${row.total}`}
                    showValue
                  />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-ink">CEFR levels</h2>
          <ul className="space-y-3">
            {LEVELS.map((level) => {
              const stats = getLevelStats(level.id, data.progress.completedLessons);
              const passed = hasPassedAssessment(data.quizzes, level.id);
              const best = bestScores[level.id];
              return (
                <li key={level.id} className="rounded-2xl border border-line bg-surface p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/learn/${level.id}`}
                      className="flex items-center gap-2 font-bold text-ink hover:text-brand-700 dark:hover:text-brand-300"
                    >
                      <Badge tone={level.id === currentLevelId ? 'brand' : 'neutral'}>{level.cefr}</Badge>
                      <span className="text-sm">{level.name}</span>
                    </Link>
                    <div className="flex items-center gap-2">
                      {passed ? (
                        <Badge tone="green">Passed {best}%</Badge>
                      ) : best !== undefined ? (
                        <Badge tone="amber">Best {best}%</Badge>
                      ) : (
                        <span className="text-xs text-muted">No quiz yet</span>
                      )}
                    </div>
                  </div>
                  <ProgressBar
                    className="mt-2.5"
                    value={stats.percent}
                    tone={passed ? 'green' : 'brand'}
                    label={`${stats.completed} of ${stats.total} lessons`}
                    showValue
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Recent Quizzes */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">Recent quiz scores</h2>
          <LinkButton href="/quizzes" variant="outline" size="sm">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> All quizzes
          </LinkButton>
        </div>
        {recentQuizzes.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No quiz attempts yet"
            description="Take a level assessment or special challenge to record your scores here."
          />
        ) : (
          <ul className="divide-y divide-line">
            {recentQuizzes.map((attempt) => (
              <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-bold text-ink">{attempt.quizTitle}</p>
                  <p className="text-xs text-muted">{formatDateTime(attempt.completedAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={attempt.passed ? 'green' : 'rose'}>
                    {attempt.score}% ({attempt.correct}/{attempt.total})
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Certificates */}
      <section aria-label="Certificates">
        <h2 className="mb-4 text-lg font-bold text-ink">Your certificates</h2>
        <CertificateGallery certificates={data.quizzes.certificates} />
      </section>
    </div>
  );
}
