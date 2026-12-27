'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  FolderPlus,
  Layers,
  Library,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { CustomWordList, VocabularyCategory, VocabularyWord } from '@/types';
import { VOCABULARY, VOCABULARY_CATEGORIES } from '@/data/vocabulary';
import { setWordDifficult, setWordLearned, toggleFavorite } from '@/lib/srs';
import { cn, createId } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, EmptyState, LoadingState, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button, LinkButton } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { WordDetailModal } from '@/components/vocabulary/WordDetailModal';

type StatusFilter = 'all' | 'favorites' | 'learned' | 'difficult' | 'review';

export default function VocabularyPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success, error, info } = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<VocabularyCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [newListName, setNewListName] = useState('');

  const vocabulary = data.vocabulary;
  const customLists = vocabulary.customLists;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeList = activeListId ? customLists.find((list) => list.id === activeListId) : undefined;

    return VOCABULARY.filter((word) => {
      if (category !== 'All' && word.category !== category) return false;
      if (activeList && !activeList.wordIds.includes(word.id)) return false;

      if (statusFilter === 'favorites' && !vocabulary.favorites.includes(word.id)) return false;
      if (statusFilter === 'learned' && !vocabulary.learned[word.id]) return false;
      if (statusFilter === 'difficult' && !vocabulary.difficult[word.id]) return false;
      if (statusFilter === 'review' && !vocabulary.cardProgress[word.id]) return false;

      if (q) {
        const hay = `${word.word} ${word.khmer} ${word.pronunciation} ${word.example} ${word.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, category, statusFilter, activeListId, customLists, vocabulary]);

  const handleToggleFavorite = (wordId: string) => {
    updateData((current) => ({ ...current, vocabulary: toggleFavorite(current.vocabulary, wordId) }));
  };

  const handleSetLearned = (wordId: string, learned: boolean) => {
    updateData((current) => ({ ...current, vocabulary: setWordLearned(current.vocabulary, wordId, learned) }));
  };

  const handleSetDifficult = (wordId: string, difficult: boolean) => {
    updateData((current) => ({ ...current, vocabulary: setWordDifficult(current.vocabulary, wordId, difficult) }));
  };

  const handleToggleWordInList = (listId: string, wordId: string) => {
    updateData((current) => ({
      ...current,
      vocabulary: {
        ...current.vocabulary,
        customLists: current.vocabulary.customLists.map((list) => {
          if (list.id !== listId) return list;
          const has = list.wordIds.includes(wordId);
          return {
            ...list,
            wordIds: has ? list.wordIds.filter((id) => id !== wordId) : [...list.wordIds, wordId],
          };
        }),
      },
    }));
  };

  const handleCreateList = (event: React.FormEvent) => {
    event.preventDefault();
    const name = newListName.trim();
    if (!name) {
      error('Enter a name for your word list.');
      return;
    }
    const list: CustomWordList = {
      id: createId('list'),
      name,
      wordIds: [],
      createdAt: new Date().toISOString(),
    };
    updateData((current) => ({
      ...current,
      vocabulary: {
        ...current.vocabulary,
        customLists: [...current.vocabulary.customLists, list],
      },
    }));
    setNewListName('');
    success(`Created list “${name}”. Click any word to add it to this list.`);
  };

  const handleDeleteList = (listId: string) => {
    if (activeListId === listId) setActiveListId(null);
    updateData((current) => ({
      ...current,
      vocabulary: {
        ...current.vocabulary,
        customLists: current.vocabulary.customLists.filter((list) => list.id !== listId),
      },
    }));
    info('Word list removed.');
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Word bank"
          title="Vocabulary"
          description="Practical English words with Khmer meanings, pronunciation, examples and audio."
          icon={Library}
        />
        <LoadingState label="Loading vocabulary…" />
      </div>
    );
  }

  const learnedCount = Object.keys(vocabulary.learned).length;
  const favCount = vocabulary.favorites.length;
  const difficultCount = Object.keys(vocabulary.difficult).length;
  const learnedPercent = VOCABULARY.length > 0 ? Math.round((learnedCount / VOCABULARY.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Word bank"
        title="Vocabulary"
        description="Explore English words across 11 everyday and professional categories. Save favorites, mark words learned or difficult, build custom lists and hear pronunciation."
        icon={Library}
        actions={
          <LinkButton href="/flashcards" variant="primary" size="sm">
            <Layers className="h-4 w-4" aria-hidden="true" /> Practice flashcards
          </LinkButton>
        }
      />

      {/* Progress overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4 sm:col-span-2">
          <ProgressBar
            value={learnedPercent}
            tone="green"
            label={`Learned · ${learnedCount} of ${VOCABULARY.length} words`}
            showValue
          />
          <p className="mt-2 text-xs text-muted">
            Saved in this browser. Click any word card to see its example, Khmer translation and review schedule.
          </p>
        </Card>
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Favorites</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{favCount}</p>
          </div>
          <Star className="h-6 w-6 text-amber-500" aria-hidden="true" />
        </Card>
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Difficult</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{difficultCount}</p>
          </div>
          <Flag className="h-6 w-6 text-rose-500" aria-hidden="true" />
        </Card>
      </div>

      {/* Filters + Search */}
      <Card className="space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search English word, Khmer meaning or example…"
            aria-label="Search vocabulary"
            className="h-11 w-full rounded-xl border border-line bg-card pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-soft hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Status chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold uppercase tracking-wide text-muted">Status</span>
          {(
            [
              ['all', 'All'],
              ['favorites', 'Favorites'],
              ['learned', 'Learned'],
              ['difficult', 'Difficult'],
              ['review', 'In flashcards'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={statusFilter === id && !activeListId}
              onClick={() => {
                setActiveListId(null);
                setStatusFilter(id);
              }}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                statusFilter === id && !activeListId
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-line bg-card text-muted hover:border-brand-300 hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button
            type="button"
            aria-pressed={category === 'All'}
            onClick={() => setCategory('All')}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
              category === 'All'
                ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
                : 'border-line bg-card text-muted hover:text-ink',
            )}
          >
            All categories ({VOCABULARY.length})
          </button>
          {VOCABULARY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                category === cat
                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
                  : 'border-line bg-card text-muted hover:text-ink',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Custom Lists */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">My custom word lists</h2>
            <p className="text-xs text-muted">Create lists for work, exams or daily review.</p>
          </div>
          <form onSubmit={handleCreateList} className="flex gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(event) => setNewListName(event.target.value)}
              placeholder="New list name…"
              aria-label="New word list name"
              maxLength={40}
              className="h-9 rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            <Button type="submit" variant="secondary" size="sm">
              <FolderPlus className="h-4 w-4" aria-hidden="true" /> Create
            </Button>
          </form>
        </div>

        {customLists.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {customLists.map((list) => {
              const active = activeListId === list.id;
              return (
                <div
                  key={list.id}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border pl-3 pr-1 py-1 text-xs font-semibold transition',
                    active
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-line bg-soft text-ink',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveListId(active ? null : list.id)}
                    className="pr-1"
                  >
                    {list.name} ({list.wordIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteList(list.id)}
                    aria-label={`Delete list ${list.name}`}
                    className={cn(
                      'rounded-full p-1 transition',
                      active ? 'hover:bg-white/20' : 'text-muted hover:bg-card hover:text-rose-600',
                    )}
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between gap-2 text-sm text-muted">
        <p aria-live="polite">
          Showing <span className="font-bold text-ink">{filtered.length}</span> of {VOCABULARY.length} words
        </p>
        {(query || category !== 'All' || statusFilter !== 'all' || activeListId) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setStatusFilter('all');
              setActiveListId(null);
            }}
          >
            Reset filters
          </Button>
        )}
      </div>

      {/* Word grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No words match these filters"
          description="Try clearing your search or choosing a different category or status filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((word) => {
            const isFav = vocabulary.favorites.includes(word.id);
            const isLearned = Boolean(vocabulary.learned[word.id]);
            const isDiff = Boolean(vocabulary.difficult[word.id]);
            return (
              <Card
                key={word.id}
                className={cn(
                  'flex flex-col p-5 transition hover:border-brand-300',
                  isLearned && 'border-emerald-200 dark:border-emerald-900',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedWord(word)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="brand">{word.category}</Badge>
                      <Badge tone="neutral">{word.partOfSpeech}</Badge>
                    </div>
                    <h3 className="mt-2.5 text-xl font-extrabold text-ink">{word.word}</h3>
                    <p className="text-sm text-muted">{word.pronunciation}</p>
                    <p className="mt-2 font-khmer text-lg font-bold text-brand-700 dark:text-brand-300" lang="km">
                      {word.khmer}
                    </p>
                  </button>
                  <SpeakButton text={word.word} label={`Hear ${word.word}`} iconOnly />
                </div>

                <p className="mt-3 flex-1 rounded-xl bg-soft/70 p-3 text-xs leading-5 text-ink">
                  {word.example}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleToggleFavorite(word.id)}
                      aria-label={isFav ? `Remove ${word.word} from favorites` : `Favorite ${word.word}`}
                      aria-pressed={isFav}
                    >
                      <Star
                        className={cn('h-4 w-4', isFav ? 'fill-amber-400 text-amber-500' : 'text-muted')}
                        aria-hidden="true"
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleSetLearned(word.id, !isLearned)}
                      aria-label={isLearned ? `Unmark ${word.word} as learned` : `Mark ${word.word} as learned`}
                      aria-pressed={isLearned}
                    >
                      <CheckCircle2
                        className={cn('h-4 w-4', isLearned ? 'text-emerald-600' : 'text-muted')}
                        aria-hidden="true"
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleSetDifficult(word.id, !isDiff)}
                      aria-label={isDiff ? `Unmark ${word.word} as difficult` : `Mark ${word.word} as difficult`}
                      aria-pressed={isDiff}
                    >
                      <Flag
                        className={cn('h-4 w-4', isDiff ? 'fill-amber-500 text-amber-600' : 'text-muted')}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setSelectedWord(word)}>
                    Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <WordDetailModal
        word={selectedWord}
        vocabulary={vocabulary}
        onClose={() => setSelectedWord(null)}
        onToggleFavorite={handleToggleFavorite}
        onSetLearned={handleSetLearned}
        onSetDifficult={handleSetDifficult}
        onToggleList={handleToggleWordInList}
      />
    </div>
  );
}
