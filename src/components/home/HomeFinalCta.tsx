import Link from 'next/link';
import { ArrowRight, BookOpen, Check, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER } from './SectionIntro';

const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.6) 1px, transparent 0)',
  backgroundSize: '26px 26px',
  WebkitMaskImage: 'radial-gradient(ellipse at center, black, transparent 78%)',
  maskImage: 'radial-gradient(ellipse at center, black, transparent 78%)',
} as const;

const CTA_POINTS = ['100% free', 'No login needed', 'Works offline', 'Progress stays in your browser'];

export function HomeFinalCta() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-25" style={DOT_PATTERN} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-16 -z-10 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
      />

      <div className={cn(HOME_CONTAINER, 'relative py-16 text-center sm:py-20 lg:py-24')}>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-brand-100 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Free forever · No account needed
        </span>

        <h2 className="mx-auto mt-5 max-w-3xl text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Start Learning English <span className="text-brand-300">From Zero Today.</span>
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-brand-100/80 sm:text-lg sm:leading-8">
          Open your first lesson, look up a word or review a flashcard — it takes a minute to begin, and
          everything you finish is saved right on this device.
        </p>
        <p className="mt-3 font-khmer text-sm font-medium leading-7 text-brand-200 sm:text-base" lang="km">
          ចាប់ផ្តើមរៀនភាសាអង់គ្លេសពីសូន្យ ថ្ងៃនេះ។
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-6 text-base font-semibold text-brand-700 shadow-lg shadow-navy-900/30 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 sm:w-auto"
          >
            Start Learning
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/learn"
            className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-white/5 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 sm:w-auto"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Explore Courses
          </Link>
        </div>

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-brand-100/80">
          {CTA_POINTS.map((point) => (
            <li key={point} className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
