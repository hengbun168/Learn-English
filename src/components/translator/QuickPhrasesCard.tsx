'use client';

import { Sparkles } from 'lucide-react';
import { COMMON_PHRASE_SUGGESTIONS } from '@/data/translations';
import { Card } from '@/components/ui/primitives';

export function QuickPhrasesCard({ onPick }: { onPick: (phrase: string) => void }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-ink">Quick phrases</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Pick an English example to fill the translator and see how the offline phrase book and dictionary
            handle it.
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Example English phrases">
        {COMMON_PHRASE_SUGGESTIONS.map((phrase) => (
          <li key={phrase}>
            <button
              type="button"
              onClick={() => onPick(phrase)}
              className="rounded-full border border-line bg-soft px-3.5 py-1.5 text-left text-sm font-medium text-ink transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:hover:border-brand-700 dark:hover:bg-brand-950 dark:hover:text-brand-200"
            >
              {phrase}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
