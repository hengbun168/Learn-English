import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-extrabold text-white shadow-sm',
        className,
      )}
      aria-hidden="true"
    >
      F
      <Sparkles className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-white p-0.5 text-brand-600 shadow-sm" />
    </span>
  );
}

export function Brand({
  href = '/',
  inverted = false,
  showTagline = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500', className)}>
      <BrandMark />
      <span className="flex min-w-0 flex-col leading-none">
        <span className={cn('text-[15px] font-extrabold tracking-tight', inverted ? 'text-white' : 'text-navy-900 dark:text-white')}>
          FONZY
        </span>
        <span className={cn('mt-1 text-[9.5px] font-bold uppercase tracking-[0.18em]', inverted ? 'text-brand-200' : 'text-brand-600 dark:text-brand-300')}>
          English Academy
        </span>
        {showTagline && (
          <span className={cn('mt-1.5 text-[11px] font-medium', inverted ? 'text-white/60' : 'text-muted')}>
            Learn English From Zero. Build Your Future.
          </span>
        )}
      </span>
    </Link>
  );
}
