import type { ReactNode } from 'react';

import { OLD_ANCHORS } from '@/lib/site/home';
import { cn } from '@/lib/utils';

import { shell } from '../primitives';

/**
 * A homepage section. Unlike the shared Section it never starts hidden, so the
 * page reads without JavaScript. Empty anchors keep the previous homepage's
 * hash links landing on the section that replaced them.
 */
export function HomeSection({ id, labelledBy, className, children }: { id: keyof typeof OLD_ANCHORS; labelledBy?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('relative scroll-mt-20 py-20 sm:py-28', className)}>
      {OLD_ANCHORS[id].map((anchor) => (
        <span key={anchor} id={anchor} aria-hidden className="absolute top-0 scroll-mt-20" />
      ))}
      <div className={shell}>{children}</div>
    </section>
  );
}

export function HomeHeading({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn('da-display da-gradient-text-soft max-w-3xl pb-1 text-[2rem] leading-[1.08] font-semibold text-balance sm:text-5xl lg:text-[3.2rem]', className)}>
      {children}
    </h2>
  );
}
