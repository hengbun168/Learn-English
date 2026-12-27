'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  Flame,
  Headphones,
  Home,
  Languages,
  Layers,
  LayoutDashboard,
  Library,
  Menu,
  Mic,
  PenLine,
  Route,
  Settings,
  SpellCheck,
  Target,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { AppLanguage } from '@/types';
import { LEVELS } from '@/data/curriculum';
import { getCurrentLevelId, getDailyGoals, getStreak } from '@/lib/progress';
import { cn, getDateKey } from '@/lib/utils';
import { Brand } from '@/components/Brand';
import { ProgressBar } from '@/components/ui/primitives';
import { useAcademy } from '@/components/providers/AcademyProvider';

interface NavItem {
  href: string;
  icon: LucideIcon;
  en: string;
  km: string;
}

interface NavGroup {
  en: string;
  km: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    en: 'Overview',
    km: 'ទិដ្ឋភាពទូទៅ',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, en: 'Dashboard', km: 'ផ្ទាំងគ្រប់គ្រង' },
      { href: '/learn', icon: Route, en: 'Learning Paths', km: 'ផ្លូវរៀន' },
      { href: '/lessons', icon: BookOpen, en: 'Lessons', km: 'មេរៀន' },
    ],
  },
  {
    en: 'Learn',
    km: 'រៀន',
    items: [
      { href: '/translator', icon: Languages, en: 'Translator', km: 'កម្មវិធីបកប្រែ' },
      { href: '/vocabulary', icon: Library, en: 'Vocabulary', km: 'ពាក្យវាក្យសព្ទ' },
      { href: '/flashcards', icon: Layers, en: 'Flashcards', km: 'កាតពាក្យ' },
      { href: '/grammar', icon: SpellCheck, en: 'Grammar', km: 'វេយ្យាករណ៍' },
      { href: '/speaking', icon: Mic, en: 'Speaking', km: 'ការនិយាយ' },
      { href: '/listening', icon: Headphones, en: 'Listening', km: 'ការស្តាប់' },
      { href: '/reading', icon: BookOpenCheck, en: 'Reading', km: 'ការអាន' },
      { href: '/writing', icon: PenLine, en: 'Writing', km: 'ការសរសេរ' },
    ],
  },
  {
    en: 'Practice',
    km: 'អនុវត្ត',
    items: [{ href: '/quizzes', icon: ClipboardCheck, en: 'Quizzes', km: 'កម្រងសំណួរ' }],
  },
  {
    en: 'Track',
    km: 'តាមដាន',
    items: [
      { href: '/progress', icon: TrendingUp, en: 'Progress', km: 'វឌ្ឍនភាព' },
      { href: '/settings', icon: Settings, en: 'Settings', km: 'ការកំណត់' },
    ],
  },
];

const UI = {
  en: {
    home: 'Home',
    menu: 'Open navigation menu',
    close: 'Close navigation',
    streak: 'day streak',
    todayGoal: 'Today’s goal',
    goalLine: (min: number, goal: number, words: number, wordsGoal: number) =>
      `${min} of ${goal} min studied · ${words} of ${wordsGoal} words reviewed`,
    goalDone: 'Goal complete! Keep going if you like.',
    dashboard: 'Dashboard',
    flashcards: 'Review flashcards',
  },
  km: {
    home: 'ទំព័រដើម',
    menu: 'បើកម៉ឺនុយ',
    close: 'បិទម៉ឺនុយ',
    streak: 'ថ្ងៃជាប់គ្នា',
    todayGoal: 'គោលដៅថ្ងៃនេះ',
    goalLine: (min: number, goal: number, words: number, wordsGoal: number) =>
      `បានរៀន ${min}/${goal} នាទី · បានពិនិត្យ ${words}/${wordsGoal} ពាក្យ`,
    goalDone: 'សម្រេចគោលដៅថ្ងៃនេះហើយ! បន្តទៀតក៏បាន។',
    dashboard: 'ផ្ទាំងគ្រប់គ្រង',
    flashcards: 'ពិនិត្យកាតពាក្យ',
  },
} as const;

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function findPageLabel(pathname: string, language: AppLanguage): string {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isActive(pathname, item.href)) return language === 'km' ? item.km : item.en;
    }
  }
  return language === 'km' ? UI.km.dashboard : UI.en.dashboard;
}

function SidebarContent({ language, onNavigate }: { language: AppLanguage; onNavigate?: () => void }) {
  const pathname = usePathname() || '/';
  const { data, hydrated } = useAcademy();
  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = LEVELS.find((level) => level.id === currentLevelId) ?? LEVELS[0];
  const ui = UI[language];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Brand href="/" />
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.en} className="mb-5">
            <p className={cn('mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted', language === 'km' && 'font-khmer tracking-normal')}>
              {language === 'km' ? group.km : group.en}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                        active
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
                          : 'text-muted hover:bg-soft hover:text-ink',
                        language === 'km' && 'font-khmer',
                      )}
                    >
                      <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-brand-600 dark:text-brand-300' : 'text-muted')} aria-hidden="true" />
                      <span className="min-w-0 truncate">{language === 'km' ? item.km : item.en}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 space-y-3 border-t border-line p-4">
        <div className="rounded-2xl bg-soft p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wide text-muted">Current level</span>
            <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-brand-700 shadow-sm dark:text-brand-300">{currentLevel.cefr}</span>
          </div>
          <p className="mt-1 truncate text-sm font-bold text-ink">{currentLevel.name}</p>
          <ProgressBar
            className="mt-2.5"
            value={hydrated ? (getDailyGoals(data).minutesPercent ?? 0) : 0}
            tone="green"
            label={ui.todayGoal}
            showValue={false}
          />
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-soft hover:text-ink"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span className={language === 'km' ? 'font-khmer' : undefined}>{ui.home}</span>
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { data, hydrated } = useAcademy();
  const pathname = usePathname() || '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dismissedGoal, setDismissedGoal] = useState<string | null>(null);
  const language = data.settings.language;
  const ui = UI[language];

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const currentLevelId = getCurrentLevelId(data.quizzes);
  const currentLevel = LEVELS.find((level) => level.id === currentLevelId) ?? LEVELS[0];
  const streak = hydrated ? getStreak(data.activity) : 0;
  const goals = getDailyGoals(data);
  const todayKey = getDateKey();
  const showGoalBanner =
    hydrated && data.settings.notifications.dailyReminder && dismissedGoal !== todayKey && goals.minutesPercent < 100;
  const pageLabel = findPageLabel(pathname, language);

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-card lg:block">
        <SidebarContent language={language} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={ui.close}
            className="absolute inset-0 h-full w-full bg-navy-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[86vw] flex-col bg-card shadow-lift animate-fade-in"
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={ui.close}
              className="absolute right-3 top-3.5 z-10 rounded-xl p-2 text-muted transition hover:bg-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarContent language={language} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-card/85 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label={ui.menu}
                className="rounded-xl p-2 text-muted transition hover:bg-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0 lg:hidden">
                <Brand href="/" />
              </div>
              <p className={cn('hidden truncate text-sm font-bold text-ink lg:block', language === 'km' && 'font-khmer')}>{pageLabel}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                title={`${streak} ${ui.streak}`}
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                {streak}
                <span className="hidden sm:inline">{ui.streak}</span>
              </span>
              <Link
                href="/learn"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-brand-950 dark:text-brand-200"
                title={`${currentLevel.cefr} · ${currentLevel.name}`}
              >
                <span>{currentLevel.cefr}</span>
                <span className="hidden md:inline">{currentLevel.name}</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {showGoalBanner && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3.5 text-brand-900 sm:flex-row sm:items-center sm:justify-between dark:border-brand-900 dark:bg-brand-950 dark:text-brand-100">
              <div className="flex items-start gap-3">
                <Target className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className={cn('text-sm font-bold', language === 'km' && 'font-khmer')}>{ui.todayGoal}</p>
                  <p className={cn('text-sm opacity-90', language === 'km' && 'font-khmer')}>
                    {ui.goalLine(goals.minutesDone, goals.minutesGoal, goals.vocabDone, goals.vocabGoal)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/flashcards"
                  className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-brand-700 shadow-sm transition hover:bg-brand-50 dark:bg-navy-900 dark:text-brand-200"
                >
                  {ui.flashcards}
                </Link>
                <button
                  type="button"
                  onClick={() => setDismissedGoal(todayKey)}
                  className="rounded-xl p-2 transition hover:bg-brand-100 dark:hover:bg-brand-900"
                  aria-label="Dismiss goal reminder for today"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
