'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Layers,
  RotateCcw,
  Shuffle,
  Star,
  Target,
} from 'lucide-react';
import type { FlashcardRating, VocabularyCategory, VocabularyWord } from '@/types';
import { VOCABULARY, VOCABULARY_CATEGORIES } from '@/data/vocabulary';
import {
  applyFlashcardReview,
  countDueCards,
  isCardDue,
  RELEARN_MINUTES,
  scheduleCard,
  toggleFavorite,
} from '@/lib/srs';
import { getDailyGoals } from '@/lib/progress';
import { cn, formatDateTime, shuffle } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, EmptyState, LoadingState, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button, LinkButton } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';

type DeckMode = 'all' | 'due' | 'favorites' | 'difficult' | 'new';

const RATINGS: { rating: FlashcardRating; label: string; tone: string }[] = [
  { rating: 'again', label: 'Again', tone: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200' },
  { rating: 'hard', label: 'Hard', tone: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  { rating: 'good', label: 'Good', tone: 'border-brand-300 bg-brand-50 text-brand-800 hover:bg-brand-100 dark:border-brand-900 dark:bg-brand-950 dark:text-brand-200' },
  { rating: 'easy', label: 'Easy', tone: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' },
];

function previewInterval(word: VocabularyWord, current: ReturnType<typeof scheduleCard> | undefined, rating: FlashcardRating): string {
  const next = scheduleCard(current, rating);
  if (next.intervalDays <= 0) return `${RELEARN_MINUTES}m`;
  return `${next.intervalDays}d`;
}

export default function FlashcardsPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success, info } = useToast();

  const [deckMode, setDeckMode] = useState<DeckMode>('all');
  const [category, setCategory] = useState<VocabularyCategory | 'All'>('All');
  const [orderIds, setOrderIds] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const vocabulary = data.vocabulary;
  const dueCount = countDueCards(vocabulary);
  const goals = getDailyGoals(data);

  const baseDeck = useMemo(() => {
    const now = new Date();
    return VOCABULARY.filter((word) => {
      if (category !== 'All' && word.category !== category) return false;
      if (deckMode === 'due') return isCardDue(vocabulary.cardProgress[word.id], now);
      if (deckMode === 'favorites') return vocabulary.favorites.includes(word.id);
      if (deckMode === 'difficult') return Boolean(vocabulary.difficult[word.id]);
      if (deckMode === 'new') return !vocabulary.cardProgress[word.id];
      return true;
    });
  }, [deckMode, category, vocabulary]);

  const deck = useMemo(() => {
    if (!orderIds) return baseDeck;
    const byId = new Map(baseDeck.map((word) => [word.id, word]));
    const ordered = orderIds.map((id) => byId.get(id)).filter((word): word is VocabularyWord => Boolean(word));
    const missing = baseDeck.filter((word) => !orderIds.includes(word.id));
    return [...ordered, ...missing];
  }, [baseDeck, orderIds]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] ?? null;

  const handleNext = useCallback(() => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((current) => (current + 1) % deck.length);
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((current) => (current - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const handleShuffle = () => {
    setOrderIds(shuffle(baseDeck.map((word) => word.id)));
    setIndex(0);
    setFlipped(false);
    info('Deck shuffled.');
  };

  const handleRate = useCallback(
    (rating: FlashcardRating) => {
      if (!currentCard) return;
      updateData((current) => ({
        ...current,
        vocabulary: applyFlashcardReview(current.vocabulary, currentCard.id, rating),
      }));
      const labels: Record<FlashcardRating, string> = {
        again: `Marked “${currentCard.word}” to see again in ${RELEARN_MINUTES} minutes.`,
        hard: `Marked “${currentCard.word}” as difficult.`,
        good: `Marked “${currentCard.word}” as learned.`,
        easy: `Great! “${currentCard.word}” scheduled further ahead.`,
      };
      success(labels[rating]);
      setFlipped(false);
      if (deck.length > 1) {
        setIndex((current) => (current + 1) % deck.length);
      }
    },
    [currentCard, deck.length, success, updateData],
  );

  // Keyboard shortcuts: Space/Enter flip, arrows navigate, 1-4 rate when flipped.
  useEffect(() => {
    if (!currentCard) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        setFlipped((value) => !value);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (flipped && ['1', '2', '3', '4'].includes(event.key)) {
        const ratingMap: Record<string, FlashcardRating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
        handleRate(ratingMap[event.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, handleNext, handlePrev, handleRate]);

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Spaced repetition"
          title="Flashcards"
          description="Review vocabulary with interactive flashcards and local spaced-repetition scheduling."
          icon={Layers}
        />
        <LoadingState label="Loading flashcards…" />
      </div>
    );
  }

  const schedule = currentCard ? vocabulary.cardProgress[currentCard.id] : undefined;
  const isFav = currentCard ? vocabulary.favorites.includes(currentCard.id) : false;
  const isDiff = currentCard ? Boolean(vocabulary.difficult[currentCard.id]) : false;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow="Spaced repetition"
        title="Flashcards"
        description="Flip each card to reveal its Khmer meaning and example. Rate how well you remembered it to schedule the next review automatically in this browser."
        icon={Layers}
        actions={
          <LinkButton href="/vocabulary" variant="outline" size="sm">
            Browse word bank
          </LinkButton>
        }
      />

      {/* Daily goal + Due summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            <Target className="h-4 w-4" aria-hidden="true" /> Daily vocabulary goal
          </div>
          <ProgressBar
            className="mt-3"
            value={goals.vocabPercent}
            tone="green"
            label={`${goals.vocabDone} of ${goals.vocabGoal} words reviewed today`}
            showValue
          />
        </Card>
        <Card className="flex items-center justify-between gap-3 p-4 sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Due for review now</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{dueCount}</p>
            <p className="text-xs text-muted">{vocabulary.reviewLog.length} total reviews logged locally</p>
          </div>
          <Button
            variant={dueCount > 0 ? 'primary' : 'outline'}
            size="sm"
            onClick={() => {
              setDeckMode('due');
              setOrderIds(null);
              setIndex(0);
              setFlipped(false);
            }}
          >
            Review due
          </Button>
        </Card>
      </div>

      {/* Deck controls */}
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${VOCABULARY.length})`],
                ['due', `Due (${dueCount})`],
                ['new', 'New'],
                ['favorites', `Favorites (${vocabulary.favorites.length})`],
                ['difficult', `Difficult (${Object.keys(vocabulary.difficult).length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={deckMode === id}
                onClick={() => {
                  setDeckMode(id);
                  setOrderIds(null);
                  setIndex(0);
                  setFlipped(false);
                }}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  deckMode === id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-card text-muted hover:text-ink',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as VocabularyCategory | 'All');
                setOrderIds(null);
                setIndex(0);
                setFlipped(false);
              }}
              aria-label="Filter by category"
              className="h-9 rounded-xl border border-line bg-card px-3 text-xs font-semibold text-ink outline-none focus:border-brand-500"
            >
              <option value="All">All categories</option>
              {VOCABULARY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={handleShuffle} disabled={deck.length < 2}>
              <Shuffle className="h-4 w-4" aria-hidden="true" /> Shuffle
            </Button>
          </div>
        </div>
      </Card>

      {/* Flashcard Stage */}
      {!currentCard ? (
        <EmptyState
          icon={Layers}
          title="No cards in this deck"
          description={
            deckMode === 'due'
              ? 'You are all caught up on due reviews right now! Switch to All or New cards to keep studying.'
              : 'No vocabulary words matched this deck and category filter.'
          }
          action={
            <Button
              variant="primary"
              onClick={() => {
                setDeckMode('all');
                setCategory('All');
                setIndex(0);
              }}
            >
              Study all cards
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-muted">
            <span>
              Card {safeIndex + 1} of {deck.length}
            </span>
            <span>
              {schedule ? `Box ${schedule.box} of 8 · ${schedule.reps} reviews` : 'New card'}
            </span>
          </div>

          {/* Interactive Card */}
          <div
            className="min-h-[320px] sm:min-h-[350px]"
            style={{ perspective: '1200px' }}
          >
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Show English front side' : 'Flip card to reveal Khmer meaning'}
              onClick={() => setFlipped((value) => !value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setFlipped((value) => !value);
                }
              }}
              className="relative h-full min-h-[320px] w-full cursor-pointer transition-transform duration-500 sm:min-h-[350px]"
              style={{
                transformStyle: 'preserve-3d',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* Front: English */}
              <div
                className="flex min-h-[320px] flex-col justify-between rounded-3xl border border-line bg-card p-6 shadow-lift sm:min-h-[350px] sm:p-8"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{currentCard.category}</Badge>
                    <Badge tone="neutral">{currentCard.partOfSpeech}</Badge>
                    {isDiff && (
                      <Badge tone="amber">
                        <Flag className="h-3 w-3" aria-hidden="true" /> Difficult
                      </Badge>
                    )}
                  </div>
                  <div onClick={(event) => event.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        updateData((current) => ({
                          ...current,
                          vocabulary: toggleFavorite(current.vocabulary, currentCard.id),
                        }))
                      }
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star
                        className={cn('h-5 w-5', isFav ? 'fill-amber-400 text-amber-500' : 'text-muted')}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </div>

                <div className="my-8 text-center">
                  <p className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                    {currentCard.word}
                  </p>
                  <p className="mt-3 text-base font-medium text-brand-600 dark:text-brand-300">
                    {currentCard.pronunciation}
                  </p>
                  <div className="mt-5 flex justify-center" onClick={(event) => event.stopPropagation()}>
                    <SpeakButton text={currentCard.word} label="Listen" size="md" />
                  </div>
                </div>

                <p className="text-center text-xs font-semibold uppercase tracking-wide text-muted">
                  Tap card or press Space to see Khmer meaning
                </p>
              </div>

              {/* Back: Khmer + Example */}
              <div
                className="absolute inset-0 flex min-h-[320px] flex-col justify-between rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 via-card to-card p-6 shadow-lift sm:min-h-[350px] sm:p-8 dark:border-brand-900 dark:from-brand-950/70"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                    {currentCard.word}
                  </span>
                  <div onClick={(event) => event.stopPropagation()}>
                    <SpeakButton text={currentCard.example} label="Hear example" size="sm" />
                  </div>
                </div>

                <div className="my-4 text-center">
                  <p className="font-khmer text-3xl font-extrabold leading-relaxed text-ink sm:text-4xl" lang="km">
                    {currentCard.khmer}
                  </p>
                  <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-line bg-card/90 p-4 text-left">
                    <p className="text-sm font-semibold leading-6 text-ink">{currentCard.example}</p>
                    <p className="mt-1.5 font-khmer text-sm leading-6 text-muted" lang="km">
                      {currentCard.exampleKhmer}
                    </p>
                  </div>
                </div>

                <p className="text-center text-xs font-semibold text-muted">
                  {schedule ? `Next review was ${formatDateTime(schedule.dueAt)}` : 'Choose a rating below to schedule this card'}
                </p>
              </div>
            </div>
          </div>

          {/* Flip / Navigation / SRS Ratings */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="outline" onClick={handlePrev} disabled={deck.length < 2}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
              </Button>
              <Button variant="secondary" onClick={() => setFlipped((value) => !value)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> {flipped ? 'Show English' : 'Flip card'}
              </Button>
              <Button variant="outline" onClick={handleNext} disabled={deck.length < 2}>
                Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <Card className="p-4">
              <p className="mb-3 text-center text-xs font-bold uppercase tracking-wide text-muted">
                How well did you know this word? (Shortcuts: 1–4 when flipped)
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RATINGS.map((item, idx) => (
                  <button
                    key={item.rating}
                    type="button"
                    onClick={() => handleRate(item.rating)}
                    className={cn(
                      'flex flex-col items-center rounded-xl border px-3 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                      item.tone,
                    )}
                  >
                    <span>
                      {idx + 1}. {item.label}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium opacity-80">
                      Next: {previewInterval(currentCard, schedule, item.rating)}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
