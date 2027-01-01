import type { ReactNode } from 'react';
import { interDisplay } from '@/app/workspace/(staff)/components/fonts';
import { PageHeading, PageSection } from '@/app/site/components/page-parts';
import { SiteFooter } from '@/app/site/components/site-footer';
import { CAREERS_FOOTER } from '@/lib/careers/content';
import { STATUS_META, type RecruitmentStatus } from '@/lib/careers/positions';
import { cn } from '@/lib/utils';
import { CareersMotion } from './motion';
import '@/components/agentic/agentic.css';
import '@/app/site/site.css';
import '../careers.css';

/*
 * The careers site is drawn with the company site's page kit
 * (app/site/components/page-parts.tsx). This file adds only what careers
 * needs on top: the page shell, a two-column section and the status badge.
 */

export { CareersHeader } from './careers-nav';

export function CareersShell({ children }: { children: ReactNode }) {
  return (
    <div className={cn('careers da-site min-h-screen overflow-x-clip bg-c-page text-c-ink antialiased', interDisplay.variable)}>
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-c-elevated px-4 py-2 text-sm text-c-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <CareersMotion>{children}</CareersMotion>
    </div>
  );
}

export function CareersFooter() {
  return <SiteFooter links={CAREERS_FOOTER} email={false} />;
}

/** A section with its heading on the left and its content on the right. */
export function Split({ id, headline, lead, anchors, children }: { id: string; headline: string; lead?: string; anchors?: readonly string[]; children: ReactNode }) {
  return (
    <PageSection id={id} labelledBy={`${id}-title`} anchors={anchors} className="border-t border-[#9a88fc]/10 py-16 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <PageHeading id={`${id}-title`} className="sm:text-4xl lg:text-[2.6rem]">
            {headline}
          </PageHeading>
          {lead ? <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-[#b9b3d2] sm:text-lg">{lead}</p> : null}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </PageSection>
  );
}

/** Short statements as ruled rows, or unruled inside a disclosure, which already has its rules. */
export function PlainList({ items, plain = false }: { items: readonly string[]; plain?: boolean }) {
  return (
    <ul className={plain ? 'space-y-2.5' : undefined}>
      {items.map((item) => (
        <li
          key={item}
          className={cn('text-base leading-relaxed text-pretty', plain ? 'max-w-xl text-[#b9b3d2]' : 'border-t border-[#9a88fc]/20 py-3 text-[#d5d0e6] last:border-b')}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

const TONE = {
  live: { box: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', dot: 'live-pulse bg-emerald-400' },
  network: { box: 'border-[#9a88fc]/35 bg-[#1c1828] text-[#c3b6fe]', dot: 'bg-[#9a88fc]' },
  quiet: { box: 'border-white/15 bg-white/5 text-white/70', dot: 'bg-white/40' },
} as const;

/** A position's recruitment status. Only an open vacancy gets the live green indicator. */
export function StatusBadge({ status, className }: { status: RecruitmentStatus; className?: string }) {
  const meta = STATUS_META[status];
  const tone = TONE[meta.tone];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] leading-none font-medium whitespace-nowrap', tone.box, className)}>
      <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
      {meta.label}
    </span>
  );
}
