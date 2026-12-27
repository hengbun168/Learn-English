import Link from 'next/link';
import { ArrowRight, Settings, ShieldCheck, TrendingUp, WifiOff, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HomeProgressPreview } from './HomeProgressPreview';
import { HOME_CONTAINER, HOME_EYEBROW, HOME_SECTION } from './SectionIntro';

const PRIVACY_POINTS: { icon: LucideIcon; tone: string; title: string; description: string }[] = [
  {
    icon: ShieldCheck,
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300',
    title: 'Stored in this browser only',
    description: 'Nothing is sent to a server — no account, no analytics and no cloud sync.',
  },
  {
    icon: WifiOff,
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300',
    title: 'No internet needed to keep learning',
    description: 'Once a page has loaded, your lessons and tools keep working offline.',
  },
  {
    icon: Settings,
    tone: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300',
    title: 'You are in control',
    description: 'Export a backup or reset your data at any time from Settings.',
  },
];

export function HomeProgressSection() {
  return (
    <section id="progress" className={cn('bg-surface', HOME_SECTION)}>
      <div className={cn(HOME_CONTAINER, 'grid items-start gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14')}>
        <div>
          <span className={HOME_EYEBROW}>
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            Progress preview
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Your progress, saved on this device.
          </h2>
          <p className="mt-3 text-base leading-7 text-muted sm:text-lg sm:leading-8">
            There is no account and no cloud sync. Lessons completed, quiz scores, certificates, flashcard
            reviews, streaks and translator history are stored only in your browser using LocalStorage —
            private to you and this device.
          </p>

          <ul className="mt-6 space-y-4">
            {PRIVACY_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.title} className="flex gap-3.5">
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl',
                      point.tone,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold leading-snug text-ink">{point.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{point.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Link
            href="/settings"
            className="group mt-6 inline-flex items-center gap-1.5 rounded-lg text-sm font-bold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
          >
            Backup &amp; restore in Settings
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <p className="mt-4 text-xs leading-5 text-muted">
            Because your data lives only in this browser, progress does not sync between browsers or devices,
            and clearing browser data will erase it.
          </p>
        </div>

        <HomeProgressPreview />
      </div>
    </section>
  );
}
