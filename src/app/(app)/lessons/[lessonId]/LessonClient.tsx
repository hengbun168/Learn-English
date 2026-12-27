'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Languages,
  ListChecks,
  MessageSquareQuote,
  RotateCcw,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import { getAdjacentLessons, getLessonById, getLevel } from '@/data/curriculum';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, LoadingState, ProgressBar } from '@/components/ui/primitives';
import { Button, LinkButton } from '@/components/ui/Button';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import {
  LessonExamplesTab,
  LessonExplanationTab,
  LessonObjectivesTab,
  LessonPronunciationTab,
  LessonVocabularyTab,
  type LessonTabId,
} from '@/components/learning/LessonStudyTabs';
import { LessonPracticeTab } from '@/components/learning/LessonPracticeTab';
import { LessonQuizTab } from '@/components/learning/LessonQuizTab';
import { cn, formatDate } from '@/lib/utils';

const STEP_ORDER: LessonTabId[] = [
  'objectives',
  'explanation',
  'vocabulary',
  'pronunciation',
  'examples',
  'practice',
  'quiz',
];

const LESSON_TABS: TabItem[] = [
  { id: 'objectives', label: 'Objectives', icon: Target },
  { id: 'explanation', label: 'Explanation', icon: BookOpen },
  { id: 'vocabulary', label: 'Vocabulary', icon: Languages },
  { id: 'pronunciation', label: 'Pronunciation', icon: Volume2 },
  { id: 'examples', label: 'Examples', icon: MessageSquareQuote },
  { id: 'practice', label: 'Practice', icon: ListChecks },
  { id: 'quiz', label: 'Quiz', icon: ClipboardCheck },
];

export function LessonClient({ lessonId }: { lessonId: string }) {
  const { data, hydrated, updateData } = useAcademy();
  const { success, info } = useToast();
  const lesson = getLessonById(lessonId);
  const level = lesson ? getLevel(lesson.levelId) : undefined;
  const { previous, next } = getAdjacentLessons(lessonId);

  const [activeTab, setActiveTab] = useState<LessonTabId>('objectives');
  const [initializedFor, setInitializedFor] = useState<string | null>(null);

  // Restore saved step once hydrated for this lesson.
  useEffect(() => {
    if (!hydrated || !lesson || initializedFor === lesson.id) return;
    const savedRaw = data.progress.lessonSteps[lesson.id]?.step;
    const clamped =
      typeof savedRaw === 'number'
        ? Math.min(STEP_ORDER.length - 1, Math.max(0, Math.round(savedRaw)))
        : 0;
    setActiveTab(STEP_ORDER[clamped]);
    setInitializedFor(lesson.id);
    updateData((current) => {
      if (current.progress.lastLessonId === lesson.id) return current;
      return {
        ...current,
        progress: {
          ...current.progress,
          lastLessonId: lesson.id,
        },
      };
    });
  }, [hydrated, lesson, initializedFor, data.progress.lessonSteps, updateData]);

  const goToTab = useCallback(
    (tab: LessonTabId) => {
      setActiveTab(tab);
      const stepIndex = STEP_ORDER.indexOf(tab);
      if (lesson && stepIndex >= 0) {
        const nowIso = new Date().toISOString();
        updateData((current) => ({
          ...current,
          progress: {
            ...current.progress,
            lastLessonId: lesson.id,
            lessonSteps: {
              ...current.progress.lessonSteps,
              [lesson.id]: { step: stepIndex, updatedAt: nowIso },
            },
          },
        }));
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [lesson, updateData],
  );

  if (!lesson || !level) {
    return (
      <Card className="mx-auto max-w-lg p-6 text-center sm:p-8">
        <h1 className="text-xl font-extrabold text-ink">Lesson not found</h1>
        <p className="mt-2 text-sm text-muted">We could not find this lesson. Head back to the lesson library.</p>
        <LinkButton href="/lessons" className="mt-5">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Browse lessons
        </LinkButton>
      </Card>
    );
  }

  if (!hydrated) {
    return <LoadingState label={`Loading ${lesson.title}…`} />;
  }

  const completed = data.progress.completedLessons[lesson.id];
  const isComplete = Boolean(completed);
  const bestScore = completed?.bestScore;
  const stepIndex = Math.max(0, STEP_ORDER.indexOf(activeTab));
  const stepPercent = Math.round(((stepIndex + 1) / STEP_ORDER.length) * 100);

  const handleToggleComplete = () => {
    if (isComplete) {
      updateData((current) => {
        const nextCompleted = { ...current.progress.completedLessons };
        delete nextCompleted[lesson.id];
        return {
          ...current,
          progress: {
            ...current.progress,
            completedLessons: nextCompleted,
          },
        };
      });
      info('Lesson marked as incomplete.');
    } else {
      const nowIso = new Date().toISOString();
      updateData((current) => {
        const existing = current.progress.completedLessons[lesson.id];
        return {
          ...current,
          progress: {
            ...current.progress,
            lastLessonId: lesson.id,
            completedLessons: {
              ...current.progress.completedLessons,
              [lesson.id]: {
                completedAt: nowIso,
                ...(existing?.bestScore !== undefined ? { bestScore: existing.bestScore } : {}),
              },
            },
          },
        };
      });
      success('Lesson marked as completed! Great work.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href={`/learn/${level.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {level.cefr} · {level.name}
          </Link>
          <span className="text-muted" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-ink">Lesson {lesson.order}</span>
        </div>

        <Button
          variant={isComplete ? 'outline' : 'success'}
          size="sm"
          onClick={handleToggleComplete}
        >
          {isComplete ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Completed — undo
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark as completed
            </>
          )}
        </Button>
      </div>

      {/* Header + step progress */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">
                {level.cefr} · Lesson {lesson.order}
              </Badge>
              <Badge tone="neutral">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMinutes} min
              </Badge>
              {isComplete && (
                <Badge tone="green">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Completed
                  {completed?.completedAt ? ` · ${formatDate(completed.completedAt)}` : ''}
                </Badge>
              )}
              {typeof bestScore === 'number' && (
                <Badge tone={bestScore >= 70 ? 'green' : 'amber'}>
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> Best quiz {bestScore}%
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{lesson.title}</h1>
            <p className="mt-1 font-khmer text-base text-muted sm:text-lg">{lesson.titleKm}</p>
          </div>
          <div className="w-full shrink-0 lg:w-64">
            <ProgressBar
              value={isComplete ? 100 : stepPercent}
              tone={isComplete ? 'green' : 'brand'}
              label={`Step ${stepIndex + 1} of ${STEP_ORDER.length}`}
              showValue
            />
            <p className="mt-1.5 text-xs text-muted">
              Your position in this lesson is saved automatically in this browser.
            </p>
          </div>
        </div>
      </Card>

      {/* Step tabs */}
      <Tabs
        items={LESSON_TABS}
        active={activeTab}
        onChange={(id) => goToTab(id as LessonTabId)}
        ariaLabel="Lesson steps"
      />

      {/* Active step panel */}
      <div className="animate-fade-in">
        {activeTab === 'objectives' && (
          <LessonObjectivesTab lesson={lesson} level={level} onGoToTab={goToTab} />
        )}
        {activeTab === 'explanation' && <LessonExplanationTab lesson={lesson} onGoToTab={goToTab} />}
        {activeTab === 'vocabulary' && <LessonVocabularyTab lesson={lesson} onGoToTab={goToTab} />}
        {activeTab === 'pronunciation' && <LessonPronunciationTab lesson={lesson} onGoToTab={goToTab} />}
        {activeTab === 'examples' && <LessonExamplesTab lesson={lesson} onGoToTab={goToTab} />}
        {activeTab === 'practice' && <LessonPracticeTab lesson={lesson} onGoToTab={goToTab} />}
        {activeTab === 'quiz' && (
          <LessonQuizTab
            lesson={lesson}
            nextLesson={next}
            isComplete={isComplete}
            bestScore={bestScore}
            onMarkComplete={handleToggleComplete}
            onGoToTab={goToTab}
          />
        )}
      </div>

      {/* Previous / Next lesson navigation */}
      <nav aria-label="Lesson navigation" className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {previous ? (
          <Link
            href={`/lessons/${previous.id}`}
            className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-brand-300 hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:border-brand-700"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" aria-hidden="true" />
              Previous lesson
            </span>
            <p className="mt-1.5 text-base font-bold text-ink">{previous.title}</p>
            <p className="font-khmer text-sm text-muted">{previous.titleKm}</p>
          </Link>
        ) : (
          <div
            aria-disabled="true"
            className="hidden items-center justify-center rounded-2xl border border-dashed border-line p-4 text-sm text-muted sm:flex"
          >
            This is the first lesson
          </div>
        )}

        {next ? (
          <Link
            href={`/lessons/${next.id}`}
            className={cn(
              'group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-brand-300 hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-right dark:hover:border-brand-700',
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              Next lesson
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-base font-bold text-ink">{next.title}</p>
            <p className="font-khmer text-sm text-muted">{next.titleKm}</p>
          </Link>
        ) : (
          <Link
            href="/quizzes"
            className="group rounded-2xl border border-brand-200 bg-brand-50 p-4 shadow-card transition hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-right dark:border-brand-900 dark:bg-brand-950/60"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
              End of curriculum
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-base font-bold text-ink">Take the final level assessment</p>
            <p className="text-sm text-muted">Test everything you learned across the academy.</p>
          </Link>
        )}
      </nav>
    </div>
  );
}
