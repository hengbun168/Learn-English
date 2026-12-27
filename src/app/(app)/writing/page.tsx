'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  PenLine,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { WritingExercise, WritingExerciseType } from '@/types';
import { WRITING_EXERCISES } from '@/data/writing';
import { getLevel } from '@/data/curriculum';
import { checkWriting, countSentences, countWords, WRITING_SUMMARY, type WritingCheckResult } from '@/lib/writing';
import { cn } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, LoadingState, Notice, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';

const TYPE_LABELS: Record<'all' | WritingExerciseType, string> = {
  all: 'All',
  alphabet: 'Alphabet',
  spelling: 'Spelling',
  sentence: 'Sentence',
  grammar: 'Grammar',
  paragraph: 'Paragraph',
  story: 'Story',
  email: 'Email',
  professional: 'Professional',
};

export default function WritingPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success } = useToast();

  const [typeFilter, setTypeFilter] = useState<'all' | WritingExerciseType>('all');
  const [selectedId, setSelectedId] = useState<string>(WRITING_EXERCISES[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [feedback, setFeedback] = useState<WritingCheckResult | null>(null);

  const filtered = WRITING_EXERCISES.filter(
    (exercise) => typeFilter === 'all' || exercise.type === typeFilter,
  );
  const activeExercise = filtered.find((ex) => ex.id === selectedId) ?? filtered[0] ?? null;

  const handleSelect = (exercise: WritingExercise) => {
    setSelectedId(exercise.id);
    setDraft('');
    setShowHint(false);
    setShowModel(false);
    setFeedback(null);
  };

  const handleCheck = () => {
    if (!activeExercise) return;
    const result = checkWriting(draft, activeExercise);
    setFeedback(result);

    if (!result.empty) {
      updateData((current) => {
        const existing = current.progress.writingCompleted[activeExercise.id];
        return {
          ...current,
          progress: {
            ...current.progress,
            writingCompleted: {
              ...current.progress.writingCompleted,
              [activeExercise.id]: {
                completedAt: new Date().toISOString(),
                attempts: (existing?.attempts ?? 0) + 1,
                bestPassedChecks: Math.max(existing?.bestPassedChecks ?? 0, result.passedChecks),
                totalChecks: result.totalChecks,
              },
            },
          },
        };
      });
      success(`Checked! ${result.passedChecks} of ${result.totalChecks} automated checks passed.`);
    }
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Rule-based feedback"
          title="Writing Practice"
          description="Practise English writing from alphabet drills to professional emails."
          icon={PenLine}
        />
        <LoadingState label="Loading writing exercises…" />
      </div>
    );
  }

  const completedCount = WRITING_EXERCISES.filter((ex) =>
    Boolean(data.progress.writingCompleted[ex.id]),
  ).length;
  const completedPercent = WRITING_EXERCISES.length > 0
    ? Math.round((completedCount / WRITING_EXERCISES.length) * 100)
    : 0;

  const liveWords = countWords(draft);
  const liveSentences = countSentences(draft);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rule-based feedback"
        title="Writing Practice"
        description="Practise alphabet writing, spelling, sentences, grammar, paragraphs, stories and professional emails with instant rule-based checks."
        icon={PenLine}
      />

      <Notice tone="info">
        <p className="font-semibold">Rule-based review — not AI or professional proofreading</p>
        <p className="mt-0.5">{WRITING_SUMMARY}</p>
      </Notice>

      <Card className="space-y-3 p-4 sm:p-5">
        <ProgressBar
          value={completedPercent}
          tone="green"
          label={`Writing exercises attempted · ${completedCount} of ${WRITING_EXERCISES.length}`}
          showValue
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {(Object.keys(TYPE_LABELS) as Array<'all' | WritingExerciseType>).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                typeFilter === type
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-line bg-card text-muted hover:text-ink',
              )}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Exercise picker */}
        <ul className="space-y-2 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
          {filtered.map((exercise) => {
            const active = activeExercise?.id === exercise.id;
            const saved = data.progress.writingCompleted[exercise.id];
            const level = getLevel(exercise.level);
            return (
              <li key={exercise.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(exercise)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active
                      ? 'border-brand-400 bg-brand-50 shadow-sm dark:border-brand-700 dark:bg-brand-950/60'
                      : 'border-line bg-card hover:border-brand-200 hover:bg-soft',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {level && <Badge tone={active ? 'brand' : 'neutral'}>{level.cefr}</Badge>}
                      <Badge tone="violet">{TYPE_LABELS[exercise.type]}</Badge>
                    </div>
                    {saved && (
                      <Badge tone="green">
                        {saved.bestPassedChecks}/{saved.totalChecks}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-ink">{exercise.title}</p>
                  <p className="font-khmer text-xs text-muted">{exercise.titleKm}</p>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Active exercise */}
        {activeExercise && (
          <div className="min-w-0 space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{getLevel(activeExercise.level)?.cefr ?? activeExercise.level.toUpperCase()}</Badge>
                <Badge tone="violet">{TYPE_LABELS[activeExercise.type]}</Badge>
                {activeExercise.minWords !== undefined && (
                  <Badge tone="neutral">
                    Target: {activeExercise.minWords}
                    {activeExercise.maxWords !== undefined ? `–${activeExercise.maxWords}` : '+'} words
                  </Badge>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-ink">{activeExercise.title}</h2>
              <p className="mt-1 font-khmer text-base text-muted" lang="km">{activeExercise.titleKm}</p>

              <p className="mt-3 text-sm leading-6 text-ink">{activeExercise.instructions}</p>
              <p className="mt-1.5 font-khmer text-sm leading-7 text-brand-700 dark:text-brand-300" lang="km">
                {activeExercise.instructionsKm}
              </p>

              <div className="mt-4 rounded-2xl border border-line bg-soft/70 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Prompt</p>
                <p className="mt-1 text-sm font-semibold leading-6 text-ink">{activeExercise.prompt}</p>
              </div>

              {/* Editor */}
              <div className="mt-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <label htmlFor="writing-draft" className="font-bold uppercase tracking-wide">
                    Your writing
                  </label>
                  <span>
                    {liveWords} {liveWords === 1 ? 'word' : 'words'} · {liveSentences}{' '}
                    {liveSentences === 1 ? 'sentence' : 'sentences'} · {draft.trim().length} chars
                  </span>
                </div>
                <textarea
                  id="writing-draft"
                  rows={activeExercise.type === 'alphabet' || activeExercise.type === 'spelling' ? 3 : 7}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Write your answer here…"
                  className="w-full resize-y rounded-2xl border border-line bg-surface p-4 text-base leading-7 text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" onClick={handleCheck}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Check writing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDraft('');
                      setFeedback(null);
                    }}
                    disabled={!draft && !feedback}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeExercise.hint && (
                    <Button variant="ghost" size="sm" onClick={() => setShowHint((v) => !v)}>
                      <Lightbulb className="h-4 w-4" aria-hidden="true" />
                      {showHint ? 'Hide hint' : 'Show hint'}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setShowModel((v) => !v)}>
                    {showModel ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden="true" /> Hide model answer
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden="true" /> Show model answer
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {showHint && activeExercise.hint && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                  <p className="font-bold">Hint</p>
                  <p className="mt-1 leading-6">{activeExercise.hint}</p>
                </div>
              )}

              {showModel && (
                <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-900 dark:bg-brand-950/40">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                      Example model answer
                    </p>
                    <SpeakButton text={activeExercise.modelAnswer} label="Listen" size="sm" variant="outline" />
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink">
                    {activeExercise.modelAnswer}
                  </p>
                </div>
              )}
            </Card>

            {/* Rule-based feedback */}
            {feedback && (
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-ink">Automated rule-based check</h3>
                    <p className="mt-0.5 text-sm text-muted">
                      {feedback.passedChecks} of {feedback.totalChecks} checks passed ({feedback.score}%)
                    </p>
                  </div>
                  <Badge tone={feedback.allPassed ? 'green' : 'amber'}>
                    {feedback.allPassed ? 'All checks passed' : 'Review suggestions'}
                  </Badge>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {feedback.checks.map((check) => (
                    <li
                      key={check.id}
                      className={cn(
                        'flex items-start gap-3 rounded-2xl border p-3.5 text-sm',
                        check.status === 'pass' && 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30',
                        check.status === 'warn' && 'border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/30',
                        check.status === 'fail' && 'border-rose-200 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/30',
                      )}
                    >
                      {check.status === 'pass' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
                      {check.status === 'warn' && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />}
                      {check.status === 'fail' && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />}
                      <div>
                        <p className="font-bold text-ink">{check.label}</p>
                        <p className="mt-0.5 text-muted">{check.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-5 text-muted">{feedback.summary}</p>
              </Card>
            )}

            {/* Checklist */}
            {activeExercise.checklist && activeExercise.checklist.length > 0 && (
              <Card className="p-5 sm:p-6">
                <h3 className="mb-3 text-base font-bold text-ink">Self-check list</h3>
                <ul className="space-y-2 text-sm text-ink">
                  {activeExercise.checklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
