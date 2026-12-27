import Link from 'next/link';
import { Compass, Home } from 'lucide-react';
import { Brand } from '@/components/Brand';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-12 text-center">
      <Brand href="/" className="mb-10" />
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-brand-600">404 · Page not found</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">This page took a different path.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">
        The page you are looking for does not exist or may have moved. Head back home or continue from your dashboard.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700">
          <Home className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
        <Link href="/dashboard" className="inline-flex h-11 items-center rounded-xl border border-line bg-card px-5 text-sm font-semibold text-ink transition hover:bg-soft">
          Open dashboard
        </Link>
      </div>
    </div>
  );
}
