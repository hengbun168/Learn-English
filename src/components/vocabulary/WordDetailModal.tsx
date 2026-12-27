'use client';

import Link from 'next/link';
import { CalendarClock, CheckCircle2, Flag, Star } from 'lucide-react';
import type { VocabularyState, VocabularyWord } from '@/types';
import { cn, formatDateTime } from '@/lib/utils';
import { isCardDue, RELEARN_MINUTES } from '@/lib/srs';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SpeakButton } from '@/components/ui/SpeakButton';

interface WordDetailModalProps {
  /** Word to display; `null` keeps the dialog closed. */
  word: VocabularyWord | null;
  vocabulary: VocabularyState;
  onClose: () => void;
  onToggleFavorite: (wordId: string) => void;
  onSetLearned: (wordId: string, learned: boolean) => void;
  onSetDifficult: (wordId: string, difficult: boolean) => void;
  onToggleList: (listId: string, wordId: string) => void;
}

const TOGGLE_BASE =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card';
const TOGGLE_IDLE =
  'border border-line bg-card text-ink hover:bg-soft focus-visible:ring-brand-500';

function hasOwn(record: Record<string, string>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

/** Marked values are ISO timestamps, or an empty string when an imported backup had no date. */
function markLabel(record: Record<string, string>, wordId: string): string | null {
  if (!hasOwn(record, wordId)) return null;
  const value = record[wordId];
  return value ? formatDateTime(value) : 'Marked';
}

function scheduleIntervalLabel(intervalDays: number): string {
  if (intervalDays <= 0) return `${RELEARN_MINUTES} min`;
  return `${intervalDays} day${intervalDays === 1 ? '' : 's'}`;
}

export function WordDetailModal({
  word,
  vocabulary,
  onClose,
  onToggleFavorite,
  onSetLearned,
  onSetDifficult,
  onToggleList,
}: WordDetailModalProps) {
  const wordId = word?.id ?? '';
  const isFavorite = word ? vocabulary.favorites.includes(word.id) : false;
  const isLearned = word ? hasOwn(vocabulary.learned, word.id) : false;
  const isDifficult = word ? hasOwn(vocabulary.difficult, word.id) : false;
  const schedule = word ? vocabulary.cardProgress[word.id] : undefined;
  const learnedLabel = word ? markLabel(vocabulary.learned, word.id) : null;
  const difficultLabel = word ? markLabel(vocabulary.difficult, word.id) : null;
  const dueNow = schedule ? isCardDue(schedule) : false;

  return (
    <Modal
      open={word !== null}
      onClose={onClose}
      title="Word details"
      description="Meaning, example, your marks and study lists."
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      {word && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="break-words text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{word.word}</h3>
              <p className="mt-1 text-base text-muted">{word.pronunciation}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge tone="violet">{word.partOfSpeech}</Badge>
                <Badge tone="neutral">{word.category}</Badge>
                {isLearned && (
                  <Badge tone="green">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Learned
                  </Badge>
                )}
                {isDifficult && (
                  <Badge tone="amber">
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    Difficult
                  </Badge>
                )}
                {isFavorite && (
                  <Badge tone="rose">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Favorite
                  </Badge>
                )}
              </div>
            </div>
            <SpeakButton text={word.word} label="Hear word" variant="secondary" size="md" />
          </div>

          <div className="rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 dark:border-brand-900 dark:bg-brand-950/60">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">Khmer meaning</p>
            <p className="font-khmer text-2xl font-bold leading-relaxed text-ink sm:text-[1.75rem]">{word.khmer}</p>
          </div>

          <div className="rounded-2xl border border-line bg-soft/60 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Example</p>
                <p className="mt-1.5 text-base font-medium leading-7 text-ink">{word.example}</p>
              </div>
              <SpeakButton text={word.example} label="Hear example" iconOnly variant="outline" title="Hear the example sentence" />
            </div>
            <p className="mt-2.5 border-t border-line pt-2.5 font-khmer text-base leading-7 text-muted">{word.exampleKhmer}</p>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Your marks</h4>
            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(word.id)}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                className={cn(
                  TOGGLE_BASE,
                  isFavorite
                    ? 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500'
                    : cn(TOGGLE_IDLE, 'hover:border-rose-300 hover:bg-rose-50 dark:hover:border-rose-800 dark:hover:bg-rose-950'),
                )}
              >
                <Star className={cn('h-4 w-4', isFavorite && 'fill-current')} aria-hidden="true" />
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
              <button
                type="button"
                aria-pressed={isLearned}
                onClick={() => onSetLearned(word.id, !isLearned)}
                title={isLearned ? 'Remove learned mark' : 'Mark as learned'}
                className={cn(
                  TOGGLE_BASE,
                  isLearned
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500'
                    : cn(TOGGLE_IDLE, 'hover:border-emerald-300 hover:bg-emerald-50 dark:hover:border-emerald-800 dark:hover:bg-emerald-950'),
                )}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isLearned ? 'Learned' : 'Mark as learned'}
              </button>
              <button
                type="button"
                aria-pressed={isDifficult}
                onClick={() => onSetDifficult(word.id, !isDifficult)}
                title={isDifficult ? 'Remove difficult mark' : 'Mark as difficult'}
                className={cn(
                  TOGGLE_BASE,
                  isDifficult
                    ? 'bg-amber-400 text-amber-950 hover:bg-amber-500 focus-visible:ring-amber-500'
                    : cn(TOGGLE_IDLE, 'hover:border-amber-300 hover:bg-amber-50 dark:hover:border-amber-800 dark:hover:bg-amber-950'),
                )}
              >
                <Flag className={cn('h-4 w-4', isDifficult && 'fill-current')} aria-hidden="true" />
                {isDifficult ? 'Difficult' : 'Mark as difficult'}
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted">Status</h4>
              <dl className="mt-2.5 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted">Learned</dt>
                  <dd className="text-right font-semibold text-ink">{learnedLabel ?? 'Not yet'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted">Difficult</dt>
                  <dd className="text-right font-semibold text-ink">{difficultLabel ?? 'Not marked'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted">Favorite</dt>
                  <dd className="text-right font-semibold text-ink">{isFavorite ? 'Yes' : 'No'}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Review schedule
              </h4>
              {schedule ? (
                <dl className="mt-2.5 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">Box</dt>
                    <dd className="font-semibold text-ink">{schedule.box} of 8</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">Next review</dt>
                    <dd className="text-right font-semibold text-ink">
                      <span className="block">{formatDateTime(schedule.dueAt)}</span>
                      {dueNow && (
                        <Badge tone="brand" className="mt-1">
                          Due now
                        </Badge>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">Last reviewed</dt>
                    <dd className="text-right font-semibold text-ink">
                      {schedule.lastReviewedAt ? formatDateTime(schedule.lastReviewedAt) : 'Never'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">Reviews</dt>
                    <dd className="text-right font-semibold text-ink">
                      {schedule.reps} · {scheduleIntervalLabel(schedule.intervalDays)} interval
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="mt-2.5">
                  <p className="text-sm leading-6 text-muted">
                    Not scheduled yet. Rate this word in Flashcards to add it to the spaced-repetition schedule.
                  </p>
                  <Link
                    href="/flashcards"
                    onClick={onClose}
                    className="mt-2 inline-flex text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
                  >
                    Go to flashcards
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">My lists</h4>
            {vocabulary.customLists.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line bg-soft/40 px-4 py-3 text-sm leading-6 text-muted">
                No custom lists yet. Create a list on the Vocabulary page, then tick it here to add “{word.word}”.
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {vocabulary.customLists.map((list) => {
                  const inList = list.wordIds.includes(wordId);
                  return (
                    <li key={list.id}>
                      <label
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors',
                          inList
                            ? 'border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-100'
                            : 'border-line bg-card text-ink hover:bg-soft',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={inList}
                          onChange={() => onToggleList(list.id, word.id)}
                          className="h-4 w-4 shrink-0 rounded border-line accent-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                        />
                        <span className="min-w-0 flex-1 truncate">{list.name}</span>
                        <span className="shrink-0 text-xs font-medium text-muted">
                          {list.wordIds.length} word{list.wordIds.length === 1 ? '' : 's'}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
