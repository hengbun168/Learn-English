import Link from 'next/link';
import { ArrowRight, ChevronDown, CircleHelp, ShieldCheck } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/faq';
import { cn } from '@/lib/utils';
import { HOME_CONTAINER, HOME_EYEBROW, HOME_SECTION } from './SectionIntro';

export function HomeFaq() {
  return (
    <section id="faq" className={cn('scroll-mt-24 border-y border-line bg-card', HOME_SECTION)}>
      <div className={cn(HOME_CONTAINER, 'grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14')}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className={HOME_EYEBROW}>
            <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
            FAQ
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Questions, answered honestly.
          </h2>
          <p className="mt-3 text-base leading-7 text-muted sm:text-lg sm:leading-8">
            How the offline dictionary works, where your data is stored, what certificates really mean and why
            everything is free.
          </p>

          <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm font-extrabold text-ink">The short version</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">
              No account. No server. No AI. Your learning data stays in this browser — free to use, with nothing
              to upsell.
            </p>
            <Link
              href="/settings"
              className="group mt-3 inline-flex items-center gap-1.5 rounded-lg text-sm font-bold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Backup &amp; settings
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, index) => (
            <details
              key={item.question}
              open={index === 0}
              className="group rounded-2xl border border-line bg-surface transition-colors open:border-brand-200 open:bg-card open:shadow-card dark:open:border-brand-800"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-sm font-bold leading-6 text-ink transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:text-base dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card text-muted shadow-sm transition-all duration-200 group-open:rotate-180 group-open:bg-brand-50 group-open:text-brand-600 dark:bg-navy-800 dark:group-open:bg-brand-950 dark:group-open:text-brand-300"
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <div className="px-5 pb-5 text-sm leading-7 text-muted sm:pr-14">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
