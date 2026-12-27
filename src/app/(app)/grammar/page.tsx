'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Languages,
  Lightbulb,
  Search,
  SpellCheck,
  X,
} from 'lucide-react';
import type { LevelId } from '@/types';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { LEVELS, getLevel } from '@/data/curriculum';
import { cn } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, EmptyState, LoadingState, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { GrammarPractice } from '@/components/grammar/GrammarPractice';

export default function GrammarPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success, info } = useToast();

  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | LevelId>('all');
  const [selectedId, setSelectedId] = useState<string>(GRAMMAR_TOPICS[0]?.id ?? '');

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_TOPICS.filter((topic) => {
      if (levelFilter !== 'all' && topic.level !== levelFilter) return false;
      if (q) {
        const hay = `${topic.title} ${topic.titleKm} ${topic.summaryEn} ${topic.summaryKm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, levelFilter]);

  const activeTopic =
    filteredTopics.find((topic) => topic.id === selectedId) ??
    filteredTopics[0] ??
    null;

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Reference library"
          title="Grammar Library"
          description="Master core English grammar topics with clear Khmer and English explanations."
          icon={SpellCheck}
        />
        <LoadingState label="Loading grammar library…" />
      </div>
    );
  }

  const studiedMap = data.progress.grammarStudied;
  const studiedCount = GRAMMAR_TOPICS.filter((topic) => Boolean(studiedMap[topic.id])).length;
  const studiedPercent = GRAMMAR_TOPICS.length > 0 ? Math.round((studiedCount / GRAMMAR_TOPICS.length) * 100) : 0;
  const isSelectedStudied = activeTopic ? Boolean(studiedMap[activeTopic.id]) : false;

  const handleToggleStudied = (topicId: string) => {
    const already = Boolean(studiedMap[topicId]);
    updateData((current) => {
      const next = { ...current.progress.grammarStudied };
      if (already) delete next[topicId];
      else next[topicId] = new Date().toISOString();
      return {
        ...current,
        progress: {
          ...current.progress,
          grammarStudied: next,
        },
      };
    });
    if (already) info('Topic marked as not studied.');
    else success('Grammar topic marked as studied!');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reference library"
        title="Grammar Library"
        description={`Explore ${GRAMMAR_TOPICS.length} essential grammar topics from Pre-A1 to C1. Every topic includes simple Khmer explanations, examples, common mistakes and practice exercises.`}
        icon={SpellCheck}
      />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-md">
            <ProgressBar
              value={studiedPercent}
              tone="green"
              label={`Grammar studied · ${studiedCount} of ${GRAMMAR_TOPICS.length} topics`}
              showValue
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLevelFilter('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                levelFilter === 'all'
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-line bg-card text-muted hover:text-ink',
              )}
            >
              All levels
            </button>
            {LEVELS.map((level) => {
              const hasTopic = GRAMMAR_TOPICS.some((topic) => topic.level === level.id);
              if (!hasTopic) return null;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setLevelFilter(level.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                    levelFilter === level.id
                      ? 'border-brand-600 bg-brand-600 text-white'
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
        {/* Topic selector list */}
        <aside className="space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search grammar topics…"
              aria-label="Search grammar topics"
              className="h-10 w-full rounded-xl border border-line bg-card pl-10 pr-9 text-sm text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:bg-soft hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {filteredTopics.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching topics"
              description="Try a different keyword or level filter."
            />
          ) : (
            <ul className="space-y-2 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
              {filteredTopics.map((topic) => {
                const active = activeTopic?.id === topic.id;
                const studied = Boolean(studiedMap[topic.id]);
                const level = getLevel(topic.level);
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(topic.id)}
                      className={cn(
                        'flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                        active
                          ? 'border-brand-400 bg-brand-50 shadow-sm dark:border-brand-700 dark:bg-brand-950/60'
                          : 'border-line bg-card hover:border-brand-200 hover:bg-soft',
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {level && <Badge tone={active ? 'brand' : 'neutral'}>{level.cefr}</Badge>}
                          {studied && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-ink">{topic.title}</p>
                        <p className="font-khmer text-xs text-muted">{topic.titleKm}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Active topic detail */}
        {activeTopic ? (
          <div className="min-w-0 space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <Badge tone="brand">
                    {getLevel(activeTopic.level)?.cefr ?? activeTopic.level.toUpperCase()}
                  </Badge>
                  <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {activeTopic.title}
                  </h2>
                  <p className="mt-1 font-khmer text-base font-semibold text-muted sm:text-lg" lang="km">
                    {activeTopic.titleKm}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted">{activeTopic.summaryEn}</p>
                  <p className="mt-1.5 font-khmer text-sm leading-7 text-brand-700 dark:text-brand-300" lang="km">
                    {activeTopic.summaryKm}
                  </p>
                </div>
                <Button
                  variant={isSelectedStudied ? 'outline' : 'success'}
                  size="sm"
                  onClick={() => handleToggleStudied(activeTopic.id)}
                  className="shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {isSelectedStudied ? 'Studied' : 'Mark as studied'}
                </Button>
              </div>
            </Card>

            {/* Explanations */}
            <div className="grid gap-5 xl:grid-cols-2">
              <Card className="p-5 sm:p-6">
                <div className="mb-3 flex items-center gap-2.5">
                  <BookOpen className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <h3 className="text-base font-bold text-ink">English explanation</h3>
                </div>
                <div className="space-y-3">
                  {activeTopic.explanationEn.map((para, idx) => (
                    <p key={idx} className="text-sm leading-7 text-ink">
                      {para}
                    </p>
                  ))}
                </div>
              </Card>

              <Card className="border-brand-200 bg-brand-50/60 p-5 sm:p-6 dark:border-brand-900 dark:bg-brand-950/40">
                <div className="mb-3 flex items-center gap-2.5">
                  <Languages className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <h3 className="font-khmer text-base font-bold text-ink" lang="km">
                    ការពន្យល់ជាភាសាខ្មែរ
                  </h3>
                </div>
                <div className="space-y-3">
                  {activeTopic.explanationKm.map((para, idx) => (
                    <p key={idx} className="font-khmer text-sm leading-8 text-ink/90" lang="km">
                      {para}
                    </p>
                  ))}
                </div>
              </Card>
            </div>

            {/* Examples */}
            <Card className="p-5 sm:p-6">
              <h3 className="mb-4 text-lg font-bold text-ink">Examples</h3>
              <ul className="space-y-3">
                {activeTopic.examples.map((ex, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-soft/50 p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-6 text-ink">{ex.en}</p>
                      <p className="mt-1 font-khmer text-sm leading-7 text-muted" lang="km">
                        {ex.km}
                      </p>
                    </div>
                    <SpeakButton text={ex.en} label="Listen" iconOnly />
                  </li>
                ))}
              </ul>
            </Card>

            {/* Common mistakes */}
            {activeTopic.commonMistakes.length > 0 && (
              <Card className="p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-ink">Common mistakes</h3>
                </div>
                <div className="space-y-3">
                  {activeTopic.commonMistakes.map((mistake, idx) => (
                    <div key={idx} className="rounded-2xl border border-line bg-soft/40 p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900 dark:bg-rose-950/40">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                            Avoid
                          </p>
                          <p className="mt-1 text-sm font-semibold text-rose-900 line-through dark:text-rose-100">
                            {mistake.wrong}
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                            Correct
                          </p>
                          <p className="mt-1 text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                            {mistake.right}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs leading-5 text-muted">{mistake.whyEn}</p>
                      <p className="mt-1 font-khmer text-xs leading-6 text-muted" lang="km">
                        {mistake.whyKm}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Tips */}
            {activeTopic.tips.length > 0 && (
              <Card className="p-5 sm:p-6">
                <div className="mb-3 flex items-center gap-2.5">
                  <Lightbulb className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-ink">Quick tips</h3>
                </div>
                <ul className="space-y-2">
                  {activeTopic.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm leading-6 text-ink">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Exercises */}
            <GrammarPractice key={activeTopic.id} topic={activeTopic} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
