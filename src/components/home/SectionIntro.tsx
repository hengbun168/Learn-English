import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Shared layout tokens so every home section lines up on the same grid. */
export const HOME_CONTAINER = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
export const HOME_SECTION = 'py-16 sm:py-20 lg:py-24';

/** Small blue pill used above section headings on the marketing page. */
export const HOME_EYEBROW =
  'inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:border-brand-900 dark:bg-brand-950 dark:text-brand-200';

export function SectionIntro({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  action,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  eyebrowIcon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <span className={HOME_EYEBROW}>
            {EyebrowIcon && <EyebrowIcon className="h-3.5 w-3.5" aria-hidden="true" />}
            {eyebrow}
          </span>
        )}
        <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base leading-7 text-muted sm:text-lg sm:leading-8">{description}</p>
        )}
      </div>
      {action && (
        <div className={cn('flex shrink-0 flex-wrap items-center gap-3', align === 'center' && 'justify-center')}>
          {action}
        </div>
      )}
    </div>
  );
}
