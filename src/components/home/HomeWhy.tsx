import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  ListChecks,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Trophy,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_SECTION, SectionIntro } from './SectionIntro';

interface ValueProp {
  icon: LucideIcon;
  tone: string;
  title: string;
  description: string;
}

const VALUE_PROPS: ValueProp[] = [
  {
    icon: MessageSquare,
    tone: 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300',
    title: 'Clear explanations in Khmer',
    description:
      'Grammar rules, lesson notes and examples come with Khmer support, so difficult ideas make sense instead of getting lost in translation.',
  },
  {
    icon: ListChecks,
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300',
    title: 'Learn by doing',
    description:
      'Every lesson moves from explanation to examples to practice and a quiz, so you use English right away instead of only reading about it.',
  },
  {
    icon: ShieldCheck,
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300',
    title: 'Your data stays on this device',
    description:
      'Lesson progress, quiz history, flashcards and notes live in this browser’s LocalStorage only. No account, no server, no tracking.',
  },
  {
    icon: WifiOff,
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300',
    title: 'No paid APIs, no AI tricks',
    description:
      'The dictionary, quizzes, writing checks and flashcards run inside the app itself. Nothing depends on a paid AI service or a network connection.',
  },
  {
    icon: TrendingUp,
    tone: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300',
    title: 'Progress you can actually see',
    description:
      'Streaks, daily goals, level assessments and certificates show what you have finished and what to study next.',
  },
  {
    icon: GraduationCap,
    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300',
    title: 'Made for Khmer speakers',
    description:
      'From the alphabet to C2 nuance, the lessons and examples are written for Khmer speakers in Cambodia and around the world.',
  },
];

const STEPS: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: ListChecks,
    title: 'Choose your level',
    description:
      'Begin at Pre-A1 if you are starting from zero, or take a level assessment to find your place. All seven levels are open.',
  },
  {
    icon: BookOpen,
    title: 'Learn and practise',
    description:
      'Work through short lessons with Khmer support, review vocabulary with flashcards and train listening, reading, writing and speaking.',
  },
  {
    icon: Trophy,
    title: 'Pass quizzes and track progress',
    description:
      'Score 70% or more on a level assessment to earn a local certificate. Your streak, daily goals and history are saved in this browser.',
  },
];

export function HomeWhy() {
  return (
    <section id="why-fonzy" className={cn('bg-surface', HOME_SECTION)}>
      <div className={HOME_CONTAINER}>
        <SectionIntro
          eyebrow="Why FONZY"
          eyebrowIcon={ShieldCheck}
          title="Built for Khmer learners, not adapted from somewhere else."
          description="Every part of the academy is designed around one goal: helping you understand English clearly, practise it honestly and see your progress."
        />

        <div className="mt-10 grid items-start gap-10 lg:mt-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
          <ul className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
            {VALUE_PROPS.map((prop) => {
              const Icon = prop.icon;
              return (
                <li key={prop.title} className="flex gap-4">
                  <span
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
                      prop.tone,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold leading-snug text-ink">{prop.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{prop.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:border-brand-900 dark:bg-brand-950 dark:text-brand-200">
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              How it works
            </span>
            <h3 className="mt-4 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              Three simple steps, at your own pace.
            </h3>

            <ol className="mt-6 space-y-6">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === STEPS.length - 1;
                return (
                  <li key={step.title} className="relative flex gap-4">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-6 left-5 top-11 w-px -translate-x-1/2 bg-line"
                      />
                    )}
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-brand-600 dark:text-brand-300">
                          Step {index + 1}
                        </span>
                      </div>
                      <h4 className="mt-0.5 text-base font-extrabold leading-snug text-ink">{step.title}</h4>
                      <p className="mt-1.5 text-sm leading-6 text-muted">{step.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-ink">Ready when you are — no sign-up needed.</p>
              <LinkButton href="/dashboard" size="sm" className="shrink-0">
                Open dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
