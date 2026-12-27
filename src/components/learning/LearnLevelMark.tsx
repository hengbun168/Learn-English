import { cn } from '@/lib/utils';

/** Numbered level tile shared by the dashboard, learning path and level detail pages. */
export function LearnLevelMark({
  number,
  active = false,
  className,
}: {
  number: number;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl leading-none text-white shadow-card',
        active ? 'bg-brand-600' : 'bg-navy-900 dark:bg-navy-700',
        className,
      )}
    >
      <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-brand-200">Level</span>
      <span className="mt-1 text-lg font-extrabold">{number}</span>
    </span>
  );
}
