'use client';

import { ArrowRight } from 'lucide-react';
import { UNKNOWN_WORDS_MESSAGE, modeDescription } from '@/lib/translation';
import type { TranslationMode, TranslationResult } from '@/lib/translation';
import { cn } from '@/lib/utils';
import { Badge, Notice } from '@/components/ui/primitives';
import type { BadgeTone } from '@/components/ui/primitives';

export interface TranslationModeMeta {
  label: string;
  tone: BadgeTone;
}

/** Short badge label and tone for each honest translation mode reported by the engine. */
export function getTranslationModeMeta(mode: TranslationMode): TranslationModeMeta {
  switch (mode) {
    case 'exact-phrase':
      return { label: 'Exact phrase match', tone: 'green' };
    case 'dictionary':
      return { label: 'Dictionary match', tone: 'brand' };
    case 'word-by-word':
      return { label: 'Word-by-word', tone: 'amber' };
    case 'partial':
      return { label: 'Partial translation', tone: 'rose' };
  }
}

/**
 * Honest result status: mode badge, mode description, unknown-word warning,
 * word-by-word notice, and matched-term chips. Never claims more than the engine did.
 */
export function TranslatorStatus({ result }: { result: TranslationResult }) {
  if (!result.sourceText.trim()) return null;

  const meta = getTranslationModeMeta(result.mode);
  const description = modeDescription(result.mode);
  const hasUnknownWords = result.unknownWords.length > 0;
  const isWordByWord = result.mode === 'word-by-word';
  const showRowDescription = !isWordByWord && !(result.mode === 'partial' && hasUnknownWords);
  const showMatchedTerms =
    (result.mode === 'exact-phrase' || result.mode === 'dictionary') && result.matchedTerms.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <Badge tone={meta.tone}>{meta.label}</Badge>
        {showRowDescription && <p className="text-sm leading-6 text-muted">{description}</p>}
      </div>

      {hasUnknownWords && (
        <Notice tone="danger">
          <p className="font-bold">{UNKNOWN_WORDS_MESSAGE}</p>
          <p className="mt-1">
            These words were kept unchanged in the output and flagged, so this is only a partial translation:
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Unknown words kept unchanged in the output">
            {result.unknownWords.map((word) => (
              <li
                key={word}
                className={cn(
                  'rounded-lg border border-rose-300 bg-card/80 px-2 py-0.5 text-sm font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100',
                  result.sourceLang === 'km' && 'font-khmer',
                )}
              >
                {word}
              </li>
            ))}
          </ul>
          <p className="mt-2">
            No translation was invented for them. Add missing words under Custom dictionary entries or rephrase
            using words the offline dictionary already has.
          </p>
        </Notice>
      )}

      {isWordByWord && (
        <Notice tone="warn">
          <p className="font-semibold">Word-by-word output — not a complete sentence translation.</p>
          <p className="mt-1">{description}</p>
        </Notice>
      )}

      {showMatchedTerms && (
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            Matched {result.matchedTerms.length === 1 ? 'term' : 'terms'}
          </p>
          <ul className="flex flex-wrap gap-2">
            {result.matchedTerms.map((term, index) => (
              <li
                key={`${term.source}-${term.target}-${index}`}
                className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-xl border border-line bg-soft px-2.5 py-1.5 text-sm"
              >
                <span className={cn('font-semibold text-ink', result.sourceLang === 'km' && 'font-khmer')}>
                  {term.source}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                <span className={cn('text-ink', result.targetLang === 'km' && 'font-khmer')}>{term.target}</span>
                <span className="rounded-full bg-card px-1.5 py-0.5 text-[11px] font-semibold text-muted">
                  {term.kind === 'phrase' ? 'phrase' : 'word'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
