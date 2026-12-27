'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Copy,
  History,
  Languages,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { CustomDictionaryEntry, TranslationHistoryItem } from '@/types';
import {
  searchDictionary,
  translateText,
  type TranslationLang,
} from '@/lib/translation';
import { CORE_DICTIONARY, PHRASES } from '@/data/translations';
import { VOCABULARY } from '@/data/vocabulary';
import { cn, copyToClipboard, createId, formatDateTime } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { TranslatorStatus, getTranslationModeMeta } from '@/components/translator/TranslatorStatus';
import { QuickPhrasesCard } from '@/components/translator/QuickPhrasesCard';

type BottomTab = 'dictionary' | 'history' | 'favorites' | 'custom';

export default function TranslatorPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { success, error, info } = useToast();

  const [sourceLang, setSourceLang] = useState<TranslationLang>('en');
  const [sourceText, setSourceText] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('dictionary');
  const [dictQuery, setDictQuery] = useState('');

  // Custom entry form
  const [customEn, setCustomEn] = useState('');
  const [customKm, setCustomKm] = useState('');
  const [customNote, setCustomNote] = useState('');

  const customEntries = data.translator.customEntries;
  const targetLang: TranslationLang = sourceLang === 'en' ? 'km' : 'en';

  const result = useMemo(
    () => translateText(sourceText, sourceLang, customEntries),
    [sourceText, sourceLang, customEntries],
  );

  const dictResults = useMemo(
    () => searchDictionary(dictQuery, customEntries, 36),
    [dictQuery, customEntries],
  );

  const totalEntriesCount =
    VOCABULARY.length + CORE_DICTIONARY.length + PHRASES.length + customEntries.length;

  const historyItems = data.translator.history;
  const favoriteHistory = useMemo(
    () => historyItems.filter((item) => Boolean(item.favorite)),
    [historyItems],
  );

  const saveToHistory = (text: string, lang: TranslationLang) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const translated = translateText(trimmed, lang, customEntries);
    if (!translated.translatedText.trim()) return;

    const item: TranslationHistoryItem = {
      id: createId('tr'),
      sourceText: trimmed,
      translatedText: translated.translatedText,
      sourceLang: translated.sourceLang,
      targetLang: translated.targetLang,
      mode: translated.mode,
      createdAt: new Date().toISOString(),
      favorite: false,
    };

    updateData((current) => {
      const existing = current.translator.history.find(
        (entry) =>
          entry.sourceLang === item.sourceLang &&
          entry.sourceText.toLowerCase() === item.sourceText.toLowerCase(),
      );
      if (existing) {
        const refreshed = { ...existing, ...item, id: existing.id, favorite: existing.favorite };
        return {
          ...current,
          translator: {
            ...current.translator,
            history: [
              refreshed,
              ...current.translator.history.filter((entry) => entry.id !== existing.id),
            ].slice(0, 100),
          },
        };
      }
      return {
        ...current,
        translator: {
          ...current.translator,
          history: [item, ...current.translator.history].slice(0, 100),
        },
      };
    });
    success('Saved translation to local history.');
  };

  const handleSwap = () => {
    const previousOutput = result.translatedText;
    setSourceLang(targetLang);
    if (sourceText.trim() && previousOutput.trim()) {
      setSourceText(previousOutput);
    }
  };

  const handleCopy = async () => {
    if (!result.translatedText.trim()) return;
    const ok = await copyToClipboard(result.translatedText);
    if (ok) {
      setCopied(true);
      success('Translation copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      error('Could not copy to clipboard in this browser.');
    }
  };

  const handlePickPhrase = (phrase: string) => {
    setSourceLang('en');
    setSourceText(phrase);
  };

  const handleToggleFavorite = (id: string) => {
    updateData((current) => ({
      ...current,
      translator: {
        ...current.translator,
        history: current.translator.history.map((item) =>
          item.id === id ? { ...item, favorite: !item.favorite } : item,
        ),
      },
    }));
  };

  const handleDeleteHistory = (id: string) => {
    updateData((current) => ({
      ...current,
      translator: {
        ...current.translator,
        history: current.translator.history.filter((item) => item.id !== id),
      },
    }));
  };

  const handleClearHistory = () => {
    if (historyItems.length === 0) return;
    updateData((current) => ({
      ...current,
      translator: {
        ...current.translator,
        history: [],
      },
    }));
    info('Translation history cleared.');
  };

  const handleAddCustomEntry = (event: React.FormEvent) => {
    event.preventDefault();
    const en = customEn.trim();
    const km = customKm.trim();
    const note = customNote.trim();
    if (!en || !km) {
      error('Please enter both the English word/phrase and its Khmer meaning.');
      return;
    }
    const entry: CustomDictionaryEntry = {
      id: createId('dict'),
      en,
      km,
      ...(note ? { note } : {}),
      createdAt: new Date().toISOString(),
    };
    updateData((current) => ({
      ...current,
      translator: {
        ...current.translator,
        customEntries: [
          entry,
          ...current.translator.customEntries.filter(
            (existing) => existing.en.toLowerCase() !== en.toLowerCase(),
          ),
        ],
      },
    }));
    setCustomEn('');
    setCustomKm('');
    setCustomNote('');
    success(`Saved “${en}” to your offline dictionary.`);
  };

  const handleDeleteCustomEntry = (id: string) => {
    updateData((current) => ({
      ...current,
      translator: {
        ...current.translator,
        customEntries: current.translator.customEntries.filter((entry) => entry.id !== id),
      },
    }));
    info('Custom dictionary entry removed.');
  };

  const loadHistoryItem = (item: TranslationHistoryItem) => {
    setSourceLang(item.sourceLang);
    setSourceText(item.sourceText);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Offline tool"
          title="Khmer ↔ English Translator"
          description="Offline dictionary and phrase translator built into this browser."
          icon={Languages}
        />
        <LoadingState label="Loading offline dictionary…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Offline dictionary · Not AI"
        title="Khmer ↔ English Translator"
        description="Look up English and Khmer words or common phrases offline. Exact phrases are matched first, then individual words. Unknown words are never invented."
        icon={Languages}
        actions={
          <Badge tone="brand">
            {totalEntriesCount} entries loaded offline
          </Badge>
        }
      />

      <Notice tone="info">
        <p className="font-semibold">Offline dictionary translator — not a full AI translation service.</p>
        <p className="mt-0.5">
          All lookups run locally in your browser using the bundled English–Khmer dictionary, phrase book,
          vocabulary list and your own custom entries. No internet connection or API key is required.
        </p>
      </Notice>

      {/* Main Translator Card */}
      <Card className="overflow-hidden">
        {/* Language toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-soft/60 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'rounded-xl border border-line bg-card px-3.5 py-2 text-sm font-bold text-ink',
                sourceLang === 'km' && 'font-khmer',
              )}
            >
              {sourceLang === 'en' ? 'English' : 'ភាសាខ្មែរ (Khmer)'}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={handleSwap}
              aria-label="Swap languages"
              title="Swap languages"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span
              className={cn(
                'rounded-xl border border-line bg-card px-3.5 py-2 text-sm font-bold text-brand-700 dark:text-brand-300',
                targetLang === 'km' && 'font-khmer',
              )}
            >
              {targetLang === 'en' ? 'English' : 'ភាសាខ្មែរ (Khmer)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSourceLang('en')}
              aria-pressed={sourceLang === 'en'}
              className={sourceLang === 'en' ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : undefined}
            >
              EN → KM
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSourceLang('km')}
              aria-pressed={sourceLang === 'km'}
              className={sourceLang === 'km' ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : undefined}
            >
              KM → EN
            </Button>
          </div>
        </div>

        {/* Input / Output split */}
        <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Source */}
          <div className="flex flex-col p-4 sm:p-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="translator-input" className="text-xs font-bold uppercase tracking-wide text-muted">
                {sourceLang === 'en' ? 'English text' : 'Khmer text'}
              </label>
              <span className="text-xs text-muted">{sourceText.length} chars</span>
            </div>
            <textarea
              id="translator-input"
              value={sourceText}
              onChange={(event) => setSourceText(event.target.value)}
              rows={5}
              placeholder={
                sourceLang === 'en'
                  ? 'Type an English word, phrase or sentence… e.g. How are you?'
                  : 'វាយពាក្យ ឬឃ្លាខ្មែរ… ឧ. សួស្តី'
              }
              className={cn(
                'w-full flex-1 resize-y rounded-2xl border border-line bg-surface p-4 text-base leading-7 text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900',
                sourceLang === 'km' && 'font-khmer text-lg leading-9',
              )}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {sourceText.trim() && (
                  <SpeakButton text={sourceText} lang={sourceLang} label="Listen" />
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSourceText('')}
                  disabled={!sourceText}
                >
                  <X className="h-4 w-4" aria-hidden="true" /> Clear
                </Button>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => saveToHistory(sourceText, sourceLang)}
                disabled={!sourceText.trim() || !result.translatedText.trim()}
              >
                <History className="h-4 w-4" aria-hidden="true" /> Save to history
              </Button>
            </div>
          </div>

          {/* Output */}
          <div className="flex flex-col bg-brand-50/30 p-4 sm:p-6 dark:bg-brand-950/20">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                {targetLang === 'en' ? 'English output' : 'Khmer output'}
              </span>
              {result.translatedText.trim() && (
                <SpeakButton text={result.translatedText} lang={targetLang} label="Listen" variant="outline" />
              )}
            </div>
            <div
              aria-live="polite"
              className={cn(
                'min-h-[148px] flex-1 whitespace-pre-wrap break-words rounded-2xl border border-brand-200/80 bg-card p-4 text-base leading-7 text-ink dark:border-brand-900',
                targetLang === 'km' && 'font-khmer text-xl leading-10',
                !result.translatedText && 'text-muted',
              )}
              lang={targetLang}
            >
              {result.translatedText || 'Your offline translation will appear here as you type.'}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  disabled={!result.translatedText.trim()}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" /> Copy translation
                    </>
                  )}
                </Button>
              </div>
              {sourceText.trim() && result.unknownWords.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const first = result.unknownWords[0];
                    if (sourceLang === 'en') setCustomEn(first);
                    else setCustomKm(first);
                    setActiveTab('custom');
                  }}
                  className="text-xs font-bold text-brand-700 underline-offset-2 hover:underline dark:text-brand-300"
                >
                  + Add missing word
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Status / Honest Match Breakdown */}
        {sourceText.trim() && (
          <div className="border-t border-line bg-card px-4 py-4 sm:px-6">
            <TranslatorStatus result={result} />
          </div>
        )}
      </Card>

      <QuickPhrasesCard onPick={handlePickPhrase} />

      {/* Dictionary / History / Favorites / Custom Entries */}
      <Tabs
        items={[
          { id: 'dictionary', label: 'Dictionary Search', icon: BookOpen },
          { id: 'history', label: 'History', icon: History, count: historyItems.length },
          { id: 'favorites', label: 'Favorites', icon: Star, count: favoriteHistory.length },
          { id: 'custom', label: 'Custom Entries', icon: Plus, count: customEntries.length },
        ]}
        active={activeTab}
        onChange={(id) => setActiveTab(id as BottomTab)}
        ariaLabel="Translator tools"
      />

      {activeTab === 'dictionary' && (
        <Card className="p-5 sm:p-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={dictQuery}
              onChange={(event) => setDictQuery(event.target.value)}
              placeholder="Search English or Khmer words, phrases or examples…"
              aria-label="Search offline dictionary"
              className="h-11 w-full rounded-xl border border-line bg-card pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            {dictQuery && (
              <button
                type="button"
                onClick={() => setDictQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-soft hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {!dictQuery.trim() ? (
            <EmptyState
              className="mt-5"
              icon={Search}
              title="Search the offline dictionary"
              description={`Type an English or Khmer word to search across ${totalEntriesCount} dictionary entries, vocabulary words, phrases and custom entries.`}
            />
          ) : dictResults.length === 0 ? (
            <EmptyState
              className="mt-5"
              icon={BookOpen}
              title="No matching entries found"
              description={`Nothing in the offline dictionary matched “${dictQuery.trim()}”. You can add it yourself under Custom Entries.`}
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCustomEn(dictQuery.trim());
                    setActiveTab('custom');
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add custom entry
                </Button>
              }
            />
          ) : (
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {dictResults.map((entry, idx) => (
                <li
                  key={`${entry.source}-${entry.en}-${idx}`}
                  className="flex flex-col rounded-2xl border border-line bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-extrabold text-ink">{entry.en}</p>
                        {entry.pos && <Badge tone="neutral">{entry.pos}</Badge>}
                        <Badge tone={entry.source === 'custom' ? 'green' : entry.source === 'phrase' ? 'violet' : 'brand'}>
                          {entry.source}
                        </Badge>
                      </div>
                      <p className="mt-1 font-khmer text-lg font-bold text-brand-700 dark:text-brand-300" lang="km">
                        {entry.km}
                      </p>
                    </div>
                    <SpeakButton text={entry.en} label={`Listen to ${entry.en}`} iconOnly />
                  </div>
                  {entry.note && <p className="mt-2 text-xs text-muted">{entry.note}</p>}
                  {entry.example && (
                    <div className="mt-3 rounded-xl bg-card p-3 text-xs leading-5">
                      <p className="font-medium text-ink">{entry.example}</p>
                      {entry.exampleKm && (
                        <p className="mt-1 font-khmer text-muted" lang="km">
                          {entry.exampleKm}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="mt-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSourceLang('en');
                        setSourceText(entry.en);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300"
                    >
                      Use in translator
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {(activeTab === 'history' || activeTab === 'favorites') && (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-ink">
                {activeTab === 'history' ? 'Translation history' : 'Favorite translations'}
              </h2>
              <p className="text-sm text-muted">
                Saved only in this browser. Click any item to load it back into the translator.
              </p>
            </div>
            {activeTab === 'history' && historyItems.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleClearHistory}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear history
              </Button>
            )}
          </div>

          {(activeTab === 'history' ? historyItems : favoriteHistory).length === 0 ? (
            <EmptyState
              icon={activeTab === 'history' ? History : Star}
              title={activeTab === 'history' ? 'No saved translations yet' : 'No favorite translations yet'}
              description={
                activeTab === 'history'
                  ? 'Translate text above and click “Save to history” to keep a record here.'
                  : 'Star any saved translation in History to keep it here for quick review.'
              }
            />
          ) : (
            <ul className="space-y-3">
              {(activeTab === 'history' ? historyItems : favoriteHistory).map((item) => {
                const meta = getTranslationModeMeta(item.mode);
                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => loadHistoryItem(item)}
                      className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">
                          {item.sourceLang.toUpperCase()} → {item.targetLang.toUpperCase()}
                        </Badge>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="text-xs text-muted">{formatDateTime(item.createdAt)}</span>
                      </div>
                      <p className={cn('mt-2 font-semibold text-ink', item.sourceLang === 'km' && 'font-khmer')}>
                        {item.sourceText}
                      </p>
                      <p
                        className={cn(
                          'mt-1 text-sm text-brand-700 dark:text-brand-300',
                          item.targetLang === 'km' && 'font-khmer text-base',
                        )}
                      >
                        {item.translatedText}
                      </p>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label={item.favorite ? 'Remove favorite' : 'Add to favorites'}
                      >
                        <Star
                          className={cn('h-4 w-4', item.favorite ? 'fill-amber-400 text-amber-500' : 'text-muted')}
                          aria-hidden="true"
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteHistory(item.id)}
                        aria-label="Delete history item"
                      >
                        <Trash2 className="h-4 w-4 text-muted" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {activeTab === 'custom' && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink">Custom dictionary entries</h2>
          <p className="mt-1 text-sm text-muted">
            Add words, names or technical terms that are missing from the built-in dictionary. Custom entries
            always take priority in this browser.
          </p>

          <form onSubmit={handleAddCustomEntry} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
            <input
              type="text"
              value={customEn}
              onChange={(event) => setCustomEn(event.target.value)}
              placeholder="English word or phrase"
              aria-label="English word or phrase"
              className="h-11 rounded-xl border border-line bg-card px-3.5 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            <input
              type="text"
              value={customKm}
              onChange={(event) => setCustomKm(event.target.value)}
              placeholder="Khmer meaning (អត្ថន័យខ្មែរ)"
              aria-label="Khmer meaning"
              className="h-11 rounded-xl border border-line bg-card px-3.5 font-khmer text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            <input
              type="text"
              value={customNote}
              onChange={(event) => setCustomNote(event.target.value)}
              placeholder="Optional note"
              aria-label="Optional note"
              className="h-11 rounded-xl border border-line bg-card px-3.5 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-900"
            />
            <Button type="submit" variant="primary" size="md">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add entry
            </Button>
          </form>

          {customEntries.length === 0 ? (
            <EmptyState
              className="mt-5"
              icon={Languages}
              title="No custom entries yet"
              description="Add your own English–Khmer pairs above and they will immediately work in the translator and dictionary search."
            />
          ) : (
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {customEntries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-bold text-ink">{entry.en}</span>
                      <span className="text-muted">→</span>
                      <span className="font-khmer font-semibold text-brand-700 dark:text-brand-300" lang="km">
                        {entry.km}
                      </span>
                    </div>
                    {entry.note && <p className="mt-0.5 text-xs text-muted">{entry.note}</p>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteCustomEntry(entry.id)}
                    aria-label={`Remove ${entry.en}`}
                  >
                    <Trash2 className="h-4 w-4 text-muted" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
