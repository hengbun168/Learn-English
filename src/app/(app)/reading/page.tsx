'use client';

import { useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Languages,
  RotateCcw,
} from 'lucide-react';
import type { AnswerMap, AnswerValue, LevelId, ReadingPassage } from '@/types';
import { READING_PASSAGES } from '@/data/reading';
import { LEVELS, getLevel } from '@/data/curriculum';
import { createEmptyAnswers, gradeQuiz, isQuestionAnswered, type QuizGrade } from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, LoadingState, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { QuestionCard } from '@/components/ui/QuestionCard';

const KINDS: Array<'All' | ReadingPassage['kind']> = ['All', 'Story', 'Conversation', 'Article'];

export default function ReadingPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success } = useToast();

  const [levelFilter, setLevelFilter] = useState<'all' | LevelId>('all');
  const [kindFilter, setKindFilter] = useState<'All' | ReadingPassage['kind']>('All');
  const [selectedId, setSelectedId] = useState<string>(READING_PASSAGES[0]?.id ?? '');
  const [showKhmer, setShowKhmer] = useState(true);
  const [answers, setAnswers] = useState<AnswerMap>(() =>
    READING_PASSAGES[0] ? createEmptyAnswers(READING_PASSAGES[0].questions) : {},
  );
  const [submitted, setSubmitted] = useState(false);
  const [grade, setGrade] = useState<QuizGrade | null>(null);

  const filtered = READING_PASSAGES.filter((passage) => {
    if (levelFilter !== 'all' && passage.level !== levelFilter) return false;
    if (kindFilter !== 'All' && passage.kind !== kindFilter) return false;
    return true;
  });

  const activePassage = filtered.find((passage) => passage.id === selectedId) ?? filtered[0] ?? null;

  const handleSelect = (passage: ReadingPassage) => {
    setSelectedId(passage.id);
    setAnswers(createEmptyAnswers(passage.questions));
    setSubmitted(false);
    setGrade(null);
  };

  const handleSubmit = () => {
    if (!activePassage || submitted) return;
    const result = gradeQuiz(activePassage.questions, answers);
    setGrade(result);
    setSubmitted(true);
    updateData((current) => ({
      ...current,
      progress: {
        ...current.progress,
        readingCompleted: {
          ...current.progress.readingCompleted,
          [activePassage.id]: {
            completedAt: new Date().toISOString(),
            score: result.score,
            total: result.total,
          },
        },
      },
    }));
    playFeedbackSound(result.score >= 70 ? 'complete' : 'wrong');
    success(`Reading quiz saved: ${result.correct} of ${result.total} (${result.score}%).`);
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Comprehension"
          title="Reading Practice"
          description="Stories, conversations and articles with Khmer translations and vocabulary notes."
          icon={BookOpenCheck}
        />
        <LoadingState label="Loading reading passages…" />
      </div>
    );
  }

  const completedCount = READING_PASSAGES.filter((passage) =>
    Boolean(data.progress.readingCompleted[passage.id]),
  ).length;
  const completedPercent = READING_PASSAGES.length > 0
    ? Math.round((completedCount / READING_PASSAGES.length) * 100)
    : 0;
  const answeredCount = activePassage
    ? activePassage.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length
    : 0;
  const allAnswered = activePassage ? answeredCount === activePassage.questions.length : false;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Comprehension"
        title="Reading Practice"
        description="Read beginner stories, everyday conversations and advanced articles. Toggle Khmer translations whenever you need support, study key words and answer comprehension questions."
        icon={BookOpenCheck}
      />

      <Card className="space-y-3 p-4 sm:p-5">
        <ProgressBar
          value={completedPercent}
          tone="green"
          label={`Reading completed · ${completedCount} of ${READING_PASSAGES.length}`}
          showValue
        />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  kindFilter === kind
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-card text-muted hover:text-ink',
                )}
              >
                {kind}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLevelFilter('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                levelFilter === 'all'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
                  : 'border-line bg-card text-muted hover:text-ink',
              )}
            >
              All levels
            </button>
            {LEVELS.map((level) => {
              if (!READING_PASSAGES.some((passage) => passage.level === level.id)) return null;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setLevelFilter(level.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                    levelFilter === level.id
                      ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
                      : 'border-line bg-card text-muted hover:text-ink',
                  )}
                >
                  {level.cefr}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Passage list */}
        <ul className="space-y-2 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
          {filtered.map((passage) => {
            const active = activePassage?.id === passage.id;
            const done = data.progress.readingCompleted[passage.id];
            const level = getLevel(passage.level);
            return (
              <li key={passage.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(passage)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active
                      ? 'border-brand-400 bg-brand-50 shadow-sm dark:border-brand-700 dark:bg-brand-950/60'
                      : 'border-line bg-card hover:border-brand-200 hover:bg-soft',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {level && <Badge tone={active ? 'brand' : 'neutral'}>{level.cefr}</Badge>}
                      <Badge tone="violet">{passage.kind}</Badge>
                    </div>
                    {done && (
                      <Badge tone="green">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {done.score}%
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-ink">{passage.title}</p>
                  <p className="font-khmer text-xs text-muted">{passage.titleKm}</p>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Active passage */}
        {activePassage && (
          <div className="min-w-0 space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{getLevel(activePassage.level)?.cefr ?? activePassage.level.toUpperCase()}</Badge>
                  <Badge tone="violet">{activePassage.kind}</Badge>
                  <Badge tone="neutral">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {activePassage.minutes} min read
                  </Badge>
                </div>
                <Button
                  variant={showKhmer ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setShowKhmer((value) => !value)}
                >
                  <Languages className="h-4 w-4" aria-hidden="true" />
                  {showKhmer ? 'Hide Khmer' : 'Show Khmer'}
                </Button>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-ink sm:text-3xl">{activePassage.title}</h2>
              <p className="mt-1 font-khmer text-base text-muted" lang="km">{activePassage.titleKm}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{activePassage.summary}</p>

              <div className="mt-4">
                <SpeakButton
                  text={activePassage.paragraphs.map((p) => p.en).join(' ')}
                  label="Listen to full passage"
                />
              </div>

              <div className="mt-6 space-y-5">
                {activePassage.paragraphs.map((paragraph, idx) => (
                  <div key={idx} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[15px] leading-8 text-ink">{paragraph.en}</p>
                      <SpeakButton text={paragraph.en} label={`Listen paragraph ${idx + 1}`} iconOnly variant="ghost" />
                    </div>
                    {showKhmer && (
                      <p className="mt-3 border-t border-line pt-3 font-khmer text-[15px] leading-8 text-brand-800/90 dark:text-brand-200/90" lang="km">
                        {paragraph.km}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Vocabulary explanations */}
            <Card className="p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-bold text-ink">Key vocabulary</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {activePassage.vocab.map((item, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-2 rounded-xl border border-line bg-soft/50 p-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-ink">{item.en}</p>
                      <p className="mt-0.5 font-khmer text-sm font-semibold text-brand-700 dark:text-brand-300" lang="km">
                        {item.km}
                      </p>
                      {item.note && <p className="mt-1 text-xs text-muted">{item.note}</p>}
                    </div>
                    <SpeakButton text={item.en} label="Listen" iconOnly variant="ghost" />
                  </li>
                ))}
              </ul>
            </Card>

            {/* Comprehension quiz */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-ink">Reading comprehension</h3>
                  <p className="text-sm text-muted">Answer every question to check your understanding.</p>
                </div>
                <Badge tone="brand">
                  {answeredCount} / {activePassage.questions.length} answered
                </Badge>
              </div>

              {submitted && grade && (
                <div
                  className={cn(
                    'mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4',
                    grade.score >= 70
                      ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40'
                      : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40',
                  )}
                >
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Score: {grade.score}% ({grade.correct} of {grade.total} correct)
                    </p>
                    <p className="text-xs text-muted">Saved to your progress in this browser.</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAnswers(createEmptyAnswers(activePassage.questions));
                      setSubmitted(false);
                      setGrade(null);
                    }}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
                  </Button>
                </div>
              )}

              <div className="space-y-5">
                {activePassage.questions.map((question, idx) => (
                  <div key={question.id} className="rounded-2xl border border-line bg-soft/30 p-4 sm:p-5">
                    <QuestionCard
                      question={question}
                      value={answers[question.id]}
                      onChange={(value: AnswerValue | undefined) =>
                        setAnswers((current) => ({ ...current, [question.id]: value }))
                      }
                      mode={submitted ? 'review' : 'quiz'}
                      number={idx + 1}
                    />
                  </div>
                ))}
              </div>

              {!submitted && (
                <div className="mt-5 flex justify-end">
                  <Button variant="primary" size="md" onClick={handleSubmit} disabled={!allAnswered}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Submit answers
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
