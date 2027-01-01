import type { ReactNode } from 'react';
import { garamond, geistMono } from '@/app/fonts/brand';
import { interDisplay } from '@/app/workspace/(staff)/components/fonts';
import { PageHeading, PageSection, Questions } from '@/app/site/components/page-parts';
import { SiteFooter } from '@/app/site/components/site-footer';
import { BorderBeam } from '@/components/ui/border-beam';
import { CAREERS_FOOTER } from '@/lib/careers/content';
import { STATUS_META, type RecruitmentStatus } from '@/lib/careers/positions';
import { cn } from '@/lib/utils';
import { CareersMotion } from './motion';
import '@/components/agentic/agentic.css';
import '@/app/site/site.css';
import '../careers.css';

/*
 * The careers site is drawn with the company site's page kit
 * (app/site/components/page-parts.tsx), with its content in outlined boxes:
 * people scan these pages and compare roles. This file adds the page shell,
 * the boxes (Card, CellGrid, GlowFrame, StepCards, QuestionPanel) and the
 * status badge.
 */

export { CareersHeader } from './careers-nav';

export function CareersShell({ children }: { children: ReactNode }) {
  return (
    <div className={cn('careers da-site min-h-screen overflow-x-clip bg-c-page text-c-ink antialiased', interDisplay.variable, geistMono.variable, garamond.variable)}>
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

/** A homepage-level section: heading, one paragraph, then its boxes. */
export function Block({ id, label, headline, lead, anchors, children }: { id: string; label?: string; headline: string; lead?: string; anchors?: readonly string[]; children: ReactNode }) {
  return (
    <PageSection id={id} labelledBy={`${id}-title`} anchors={anchors} className="border-t border-[#9a88fc]/10 py-16 sm:py-24">
      <PageHeading id={`${id}-title`} label={label} className="sm:text-4xl lg:text-[2.8rem]">
        {headline}
      </PageHeading>
      {lead ? <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-[#b9b3d2] sm:text-lg">{lead}</p> : null}
      <div className="mt-10">{children}</div>
    </PageSection>
  );
}

/** The outline every box shares. */
export const outline = 'rounded-2xl border border-[#9a88fc]/25';
export const surface = `${outline} bg-[linear-gradient(180deg,#171421_0%,#110f19_100%)] shadow-[inset_0_1px_0_rgba(195,182,254,0.08),0_24px_60px_-36px_rgba(0,0,0,0.9)]`;
/** A box that opens something when it is chosen. */
export const surfaceLink = `${surface} group relative transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-[#9a88fc]/60 hover:shadow-[0_0_60px_-24px_rgba(90,35,252,0.9)] motion-reduce:hover:translate-y-0`;

/** Cells sharing one outline, divided by hairlines. */
export function CellGrid({ items, columns, className }: { items: ReadonlyArray<{ name: ReactNode; body: ReactNode }>; columns: string; className?: string }) {
  return (
    <ul className={cn(outline, 'grid gap-px overflow-hidden bg-[#9a88fc]/20', columns, className)}>
      {items.map((item, index) => (
        <li key={index} className="bg-c-card p-5 sm:p-6">
          <h3 className="text-[17px] font-medium tracking-tight text-white">{item.name}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-pretty text-[#b9b3d2]">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** An ordered process as cards. */
export function StepCards({ steps, columns, label }: { steps: ReadonlyArray<{ name: string; body: string; icon?: ReactNode }>; columns: string; label: string }) {
  return (
    <ol aria-label={label} className={cn('grid gap-4', columns)}>
      {steps.map((step, index) => (
        <li key={step.name} className={cn(surface, 'p-5 sm:p-6')}>
          <div className="flex items-center justify-between">
            <span aria-hidden className="da-serif text-3xl leading-none text-[#9a88fc] italic">
              {NUMERALS[index]}
            </span>
            {step.icon ? <span className="flex size-11 items-center justify-center rounded-xl border border-[#9a88fc]/25 bg-c-elevated text-[#c3b6fe] [&>svg]:size-5">{step.icon}</span> : null}
          </div>
          <h3 className="mt-5 text-lg font-medium tracking-tight text-white">{step.name}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-pretty text-[#b9b3d2]">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** The frame for the one thing on a page that matters most: a violet glow and a light travelling its edge. */
export function GlowFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-[#9a88fc]/40 bg-c-card shadow-[0_0_80px_-26px_rgba(126,92,252,0.8)]', className)}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#9a88fc]/15 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
        <BorderBeam duration={9} size={120} borderWidth={1} colorFrom="#9A88FC" colorTo="#C3B6FE" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

export function QuestionPanel({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return <Questions items={items} className={cn(surface, 'px-5 sm:px-7 [&>details:first-child]:border-t-0 [&>details:last-child]:border-b-0')} />;
}

/** Short statements with a violet mark. */
export function MarkedList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn('grid gap-3', className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-base leading-relaxed text-pretty text-[#d5d0e6]">
          <span aria-hidden className="mt-[0.65rem] size-1.5 shrink-0 rotate-45 bg-[#9a88fc]" />
          <span>{item}</span>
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
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 da-mono text-[12px] leading-none font-medium whitespace-nowrap', tone.box, className)}>
      <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
      {meta.label}
    </span>
  );
}
