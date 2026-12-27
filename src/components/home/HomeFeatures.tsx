import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Languages,
  Layers,
  SpellCheck,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { ALL_LESSONS, LEVELS } from '@/data/curriculum';
import { GRAMMAR_TOPICS } from '@/data/grammar';
import { VOCABULARY } from '@/data/vocabulary';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_SECTION, SectionIntro } from './SectionIntro';

type FeatureTone = 'brand' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

interface Feature {
  icon: LucideIcon;
  tone: FeatureTone;
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
  extraLinks?: { label: string; href: string }[];
}

const TONE_CLASSES: Record<FeatureTone, string> = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300',
};

const SKILL_LINKS = [
  { label: 'Listening', href: '/listening' },
  { label: 'Reading', href: '/reading' },
  { label: 'Writing', href: '/writing' },
  { label: 'Speaking', href: '/speaking' },
];

function buildFeatures(): Feature[] {
  const lessonCount = ALL_LESSONS.length;
  const levelCount = LEVELS.length;
  const wordCount = VOCABULARY.length;
  const grammarCount = GRAMMAR_TOPICS.length;

  return [
    {
      icon: BookOpen,
      tone: 'brand',
      title: 'Structured lessons with Khmer support',
      description: `${lessonCount} step-by-step lessons across ${levelCount} CEFR levels. Each lesson starts with a clear explanation in English with Khmer support, then moves to examples, practice and a quiz.`,
      href: '/lessons',
      linkLabel: 'Browse lessons',
    },
    {
      icon: Languages,
      tone: 'sky',
      title: 'Offline English–Khmer dictionary translator',
      description:
        'Exact phrases are matched first, then individual words from the built-in dictionary — not AI, and no internet needed. Unknown words stay visible, and you can add your own custom entries.',
      href: '/translator',
      linkLabel: 'Open translator',
    },
    {
      icon: Layers,
      tone: 'violet',
      title: 'Vocabulary & spaced-repetition flashcards',
      description: `${wordCount} practical words with Khmer meanings, pronunciation and example sentences. A box-based spaced-repetition schedule brings tricky words back more often.`,
      href: '/flashcards',
      linkLabel: 'Review flashcards',
    },
    {
      icon: SpellCheck,
      tone: 'emerald',
      title: 'Grammar in real context',
      description: `${grammarCount} topics explained in English and Khmer, with real example sentences, common mistakes to avoid and practice questions for every rule.`,
      href: '/grammar',
      linkLabel: 'Study grammar',
    },
    {
      icon: Headphones,
      tone: 'amber',
      title: 'Listening, reading, writing & speaking',
      description:
        'Train all four skills with dialogue lessons, reading passages, guided writing tasks and speaking phrases, with browser speech support whenever your device has a voice.',
      extraLinks: SKILL_LINKS,
    },
    {
      icon: Trophy,
      tone: 'rose',
      title: 'Quizzes & local certificates',
      description:
        'Check what you remember with a 10-question assessment for every level plus special challenges. Score 70% or more to earn a printable certificate stored locally — a personal record, not an official qualification.',
      href: '/quizzes',
      linkLabel: 'Take a quiz',
    },
  ];
}

export function HomeFeatures() {
  const features = buildFeatures();

  return (
    <section id="features" className={cn('bg-surface', HOME_SECTION)}>
      <div className={HOME_CONTAINER}>
        <SectionIntro
          eyebrow="Everything in one place"
          eyebrowIcon={BookOpen}
          title="Everything you need to move from zero to confident English."
          description="Six connected tools that work together: learn the rule, look up the word, review it on a flashcard, practise all four skills, then prove what you know."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex h-full flex-col rounded-3xl border border-line bg-card p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift sm:p-7 dark:hover:border-brand-800"
              >
                <span
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
                    TONE_CLASSES[feature.tone],
                  )}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>

                <h3 className="mt-5 text-lg font-extrabold leading-snug tracking-tight text-ink">{feature.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-6 text-muted">{feature.description}</p>

                {feature.href && feature.linkLabel ? (
                  <Link
                    href={feature.href}
                    className="group mt-5 inline-flex items-center gap-1.5 self-start rounded-lg text-sm font-bold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
                  >
                    {feature.linkLabel}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ) : (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Practice skills">
                    {feature.extraLinks?.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-flex items-center gap-1 rounded-full border border-line bg-soft px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:border-brand-700 dark:hover:bg-brand-950 dark:hover:text-brand-200"
                        >
                          {link.label}
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
