import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { Brand } from '@/components/Brand';
import { HOME_CONTAINER } from './SectionIntro';

const LEARN_LINKS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Learning Paths', href: '/learn' },
  { label: 'Lessons', href: '/lessons' },
  { label: 'Grammar', href: '/grammar' },
  { label: 'Quizzes', href: '/quizzes' },
];

const TOOL_LINKS = [
  { label: 'Translator', href: '/translator' },
  { label: 'Vocabulary', href: '/vocabulary' },
  { label: 'Flashcards', href: '/flashcards' },
  { label: 'Progress', href: '/progress' },
  { label: 'Settings', href: '/settings' },
];

const SKILL_LINKS = [
  { label: 'Speaking', href: '/speaking' },
  { label: 'Listening', href: '/listening' },
  { label: 'Reading', href: '/reading' },
  { label: 'Writing', href: '/writing' },
];

export function HomeFooter() {
  return (
    <footer className="border-t border-line bg-navy-900 text-brand-100">
      <div className={`${HOME_CONTAINER} py-12 sm:py-16`}>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Brand href="/" inverted showTagline />
            <p className="mt-4 max-w-sm text-sm leading-6 text-brand-100/75">
              A free, self-contained English learning platform designed for Khmer-speaking students — from
              Pre-A1 foundations to C2 proficiency.
            </p>
            <p className="mt-2 font-khmer text-sm text-brand-200/90" lang="km">
              រៀនភាសាអង់គ្លេសពីសូន្យ កសាងអនាគតរបស់អ្នក។
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              No AI · No accounts · LocalStorage only
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Learn</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {LEARN_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-brand-100/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Tools</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {TOOL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-brand-100/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Four Skills</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SKILL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-brand-100/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-brand-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fonzy English Academy. Built for Khmer-speaking learners.</p>
          <p>
            Progress is stored locally in this browser only and does not sync across devices. Use{' '}
            <Link href="/settings" className="font-semibold text-brand-200 underline underline-offset-2 hover:text-white">
              Settings
            </Link>{' '}
            to export a backup.
          </p>
        </div>
      </div>
    </footer>
  );
}
