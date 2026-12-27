import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  History,
  Info,
  Languages,
  Repeat,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { Notice } from '@/components/ui/primitives';
import {
  UNKNOWN_WORDS_MESSAGE,
  modeDescription,
  translateText,
  type TranslationMode,
} from '@/lib/translation';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_EYEBROW, HOME_SECTION } from './SectionIntro';

const SOURCE_SAMPLE = 'Hello! How are you?';
const KHMER_SAMPLE = 'សួស្តី';

/** Real output from the offline dictionary engine — deterministic and server-safe. */
const englishSample = translateText(SOURCE_SAMPLE, 'en');
const khmerSample = translateText(KHMER_SAMPLE, 'km');

const MODE_LABELS: Record<TranslationMode, string> = {
  'exact-phrase': 'Exact phrase match',
  dictionary: 'Dictionary match',
  'word-by-word': 'Phrase + word match',
  partial: 'Partial match',
};

const TRANSLATOR_FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Search,
    title: 'Exact phrase → word matching',
    description: 'Whole phrases are checked first, then each remaining word is looked up in the dictionary.',
  },
  {
    icon: Bookmark,
    title: 'Custom entries',
    description: 'Add your own English–Khmer words and phrases for names, places or technical terms.',
  },
  {
    icon: History,
    title: 'History & favourites',
    description: 'Every lookup is saved on this device so you can revisit and star useful results.',
  },
  {
    icon: Repeat,
    title: 'Khmer → English too',
    description: 'Translate in both directions with the same offline dictionary and phrase book.',
  },
];

export function HomeTranslator() {
  return (
    <section id="translator" className={cn('border-y border-line bg-card', HOME_SECTION)}>
      <div className={cn(HOME_CONTAINER, 'grid items-center gap-10 lg:grid-cols-2 lg:gap-14')}>
        {/* Copy */}
        <div>
          <span className={HOME_EYEBROW}>
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            Offline dictionary translator — not AI
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            A translator that shows its work.
          </h2>
          <p className="mt-3 text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Type a sentence and FONZY matches exact phrases first, then individual words from the built-in
            English–Khmer dictionary. No AI, no machine translation and no hidden servers.
          </p>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {TRANSLATOR_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li key={feature.title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold leading-snug text-ink">{feature.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{feature.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Notice tone="warn" className="mt-6">
            <p className="font-bold">{UNKNOWN_WORDS_MESSAGE}</p>
            <p className="mt-1 text-amber-900/85 dark:text-amber-100/80">
              When that happens, unknown words stay in their original language and the result is marked as
              partial. It never guesses or invents a translation — it is a study aid, not a replacement for a
              human translator.
            </p>
          </Notice>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <LinkButton href="/translator" size="lg">
              Open Translator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
            <span className="text-xs font-medium text-muted">Works offline once the page has loaded.</span>
          </div>
        </div>

        {/* Live sample from the offline engine */}
        <div className="relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-100 via-brand-50 to-transparent dark:from-brand-950/70 dark:via-navy-900/50 dark:to-transparent"
          />
          <div className="rounded-3xl border border-line bg-card p-4 shadow-lift sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-bold text-ink">
                <span>English</span>
                <Repeat className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="font-khmer" lang="km">
                  ខ្មែរ
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Works offline · not AI
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-surface px-4 py-3.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">English input</p>
              <p className="mt-1.5 text-base font-semibold text-ink sm:text-lg">{englishSample.sourceText}</p>
            </div>

            <div className="mt-3 rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-card px-4 py-3.5 dark:border-brand-900 dark:from-brand-950/60 dark:to-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-300">
                  Khmer output
                </p>
                <span className="rounded-full bg-card px-2.5 py-1 text-[10px] font-bold text-brand-700 shadow-sm dark:text-brand-300">
                  {MODE_LABELS[englishSample.mode]}
                </span>
              </div>
              <p className="mt-2 font-khmer text-xl font-bold leading-[1.9] text-ink sm:text-2xl" lang="km">
                {englishSample.translatedText}
              </p>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                Matched in the offline dictionary
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {englishSample.matchedTerms.map((term) => (
                  <li
                    key={`${term.source}-${term.target}`}
                    className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs"
                  >
                    <span className="font-bold text-ink">{term.source}</span>
                    <ArrowRight className="h-3 w-3 text-muted" aria-hidden="true" />
                    <span className="font-khmer font-semibold text-brand-700 dark:text-brand-300" lang="km">
                      {term.target}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-surface px-3.5 py-3 text-xs leading-5 text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
              <p>{modeDescription(englishSample.mode)}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-4 text-xs text-muted">
              <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-semibold">Khmer → English:</span>
              <span className="font-khmer font-bold text-ink" lang="km">
                {KHMER_SAMPLE}
              </span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
              <span className="font-bold text-ink">{khmerSample.translatedText}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
