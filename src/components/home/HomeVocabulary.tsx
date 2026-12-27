import { ArrowRight, Layers } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { VOCABULARY, VOCABULARY_CATEGORIES, getVocabWord } from '@/data/vocabulary';
import type { VocabularyWord } from '@/types';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_SECTION, SectionIntro } from './SectionIntro';

/** Four real words from different categories, used as flashcard previews. */
const SAMPLE_WORD_IDS = ['hello', 'knowledge', 'destination', 'investment'] as const;

const CATEGORY_COUNTS = VOCABULARY_CATEGORIES.map((category) => ({
  category,
  count: VOCABULARY.filter((word) => word.category === category).length,
}));

export function HomeVocabulary() {
  const wordCount = VOCABULARY.length;
  const categoryCount = VOCABULARY_CATEGORIES.length;
  const samples = SAMPLE_WORD_IDS.map((id) => getVocabWord(id)).filter(
    (word): word is VocabularyWord => Boolean(word),
  );

  return (
    <section id="vocabulary" className={cn('bg-surface', HOME_SECTION)}>
      <div className={HOME_CONTAINER}>
        <SectionIntro
          eyebrow="Vocabulary & flashcards"
          eyebrowIcon={Layers}
          title="Words for real life — and a smarter way to remember them."
          description={`Browse ${wordCount} practical words across ${categoryCount} categories, each with a Khmer meaning, pronunciation and a real example sentence. Review them as flashcards with spaced repetition so tricky words keep coming back at the right time.`}
        />

        {/* Category chips */}
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
            {categoryCount} categories in the library
          </p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Vocabulary categories">
            {CATEGORY_COUNTS.map(({ category, count }) => (
              <li
                key={category}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink shadow-sm"
              >
                {category}
                <span className="rounded-full bg-soft px-1.5 py-0.5 text-[10px] font-bold leading-none text-muted">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Flashcard previews */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {samples.map((word) => (
            <article
              key={word.id}
              className="flex h-full flex-col rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold leading-none text-brand-700 dark:bg-brand-950 dark:text-brand-200">
                  {word.category}
                </span>
                <span className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-semibold leading-none text-muted">
                  {word.partOfSpeech}
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-2xl font-extrabold tracking-tight text-ink">{word.word}</h3>
                <p className="mt-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
                  {word.pronunciation}
                </p>
                <p className="mt-2.5 font-khmer text-xl font-bold leading-snug text-ink">{word.khmer}</p>
              </div>

              <div className="mt-4 flex-1 rounded-2xl bg-surface p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Example</p>
                <p className="mt-1 text-sm font-medium leading-6 text-ink">{word.example}</p>
                <p className="mt-1.5 font-khmer text-xs leading-6 text-muted">{word.exampleKhmer}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LinkButton href="/vocabulary" size="lg" className="w-full sm:w-auto">
            Browse all {wordCount} words
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
          <LinkButton href="/flashcards" variant="outline" size="lg" className="w-full sm:w-auto">
            <Layers className="h-4 w-4" aria-hidden="true" />
            Practice with flashcards
          </LinkButton>
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          Spaced repetition · Favourites · Learned-word tracking · Works offline once the page has loaded
        </p>
      </div>
    </section>
  );
}
