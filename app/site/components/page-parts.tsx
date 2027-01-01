import type { ReactNode } from 'react';
import Image from 'next/image';

import { INVITATION, SITE_CTA } from '@/lib/site/chrome';
import { cn } from '@/lib/utils';

import { ButtonLink, shell } from './primitives';
import { SiteFooter } from './site-footer';
import { SiteNav } from './site-nav';

/*
 * The company site's page kit, shared by the homepage and every page under it:
 * quiet sections that are never hidden before a script runs, one heading
 * style, numbered rows, a plate, and the closing invitation.
 */

export const quietLink =
  'inline-flex min-h-11 items-center rounded text-[15px] text-[#c3b6fe]! underline! decoration-[#9a88fc]/60! underline-offset-4 outline-none transition-colors hover:text-white! focus-visible:ring-2 focus-visible:ring-[#9a88fc]';

export const bodyText = 'text-base leading-relaxed text-pretty text-[#b9b3d2] sm:text-lg';

export function PageSection({
  id,
  labelledBy,
  className,
  anchors = [],
  children,
}: {
  id?: string;
  labelledBy?: string;
  className?: string;
  /** Older ids that should still land here. */
  anchors?: readonly string[];
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('relative scroll-mt-20 py-20 sm:py-28', className)}>
      {anchors.map((anchor) => (
        <span key={anchor} id={anchor} aria-hidden className="absolute top-0 scroll-mt-20" />
      ))}
      <div className={shell}>{children}</div>
    </section>
  );
}

export function PageHeading({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn('da-display da-gradient-text-soft max-w-3xl pb-1 text-[2rem] leading-[1.08] font-semibold text-balance sm:text-5xl lg:text-[3.2rem]', className)}>
      {children}
    </h2>
  );
}

/** The opening of a page: its h1, one paragraph and, usually, the call to action. */
export function PageIntro({ headline, lead, placement, action, children }: { headline: string; lead?: string; placement?: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden pt-32 pb-14 sm:pt-40 sm:pb-20">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[760px]">
        <div className="da-grid absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_30%,#000_30%,transparent_80%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(46%_62%_at_50%_0%,rgba(90,35,252,0.34)_0%,rgba(90,35,252,0.08)_52%,transparent_80%)]" />
      </div>
      <div className={`${shell} relative text-center`}>
        <h1 className="da-display da-gradient-text mx-auto max-w-4xl pb-1 text-[clamp(2rem,10vw,2.6rem)] leading-[1.05] font-semibold text-balance sm:text-6xl lg:text-[3.85rem]">{headline}</h1>
        {lead ? <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-balance text-[#b9b3d2] sm:text-xl">{lead}</p> : null}
        {action ??
          (placement ? (
            <ButtonLink href={SITE_CTA.href} cta="discuss" placement={placement} className="mt-8 w-full sm:w-auto">
              {SITE_CTA.label}
            </ButtonLink>
          ) : null)}
        {children}
      </div>
    </header>
  );
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export type Row = { name: string; body: ReactNode; note?: ReactNode; id?: string };

/** Steps or principles as ruled rows with a Roman numeral. */
export function NumberedRows({ rows, heading: Heading = 'h3', className }: { rows: readonly Row[]; heading?: 'h2' | 'h3'; className?: string }) {
  return (
    <ol className={className}>
      {rows.map((row, index) => (
        <li key={row.name} id={row.id} className="grid scroll-mt-28 grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 border-t border-[#9a88fc]/20 py-6 last:border-b sm:py-7">
          <span aria-hidden className="da-serif text-3xl leading-none text-[#9a88fc] italic">
            {NUMERALS[index]}
          </span>
          <div>
            <Heading className="da-display text-xl font-semibold tracking-tight text-white sm:text-2xl">{row.name}</Heading>
            <div className="mt-2 max-w-xl text-base leading-relaxed text-pretty text-[#b9b3d2]">{row.body}</div>
            {row.note ? <p className="mt-2 text-[15px] leading-relaxed text-[#c3b6fe]">{row.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export type PlateArt = { src: string; width: number; height: number; alt: string };

/** One of the site's own engravings on its violet glow. */
export function Plate({ art, caption, sizes = '(min-width: 1024px) 520px, 420px', className }: { art: PlateArt; caption?: string; sizes?: string; className?: string }) {
  return (
    <figure className={cn('relative mx-auto w-full max-w-[420px] lg:max-w-none', className)}>
      <div aria-hidden className="pointer-events-none absolute inset-[12%] rounded-full bg-[#5a23fc]/25 blur-[90px]" />
      <Image src={art.src} width={art.width} height={art.height} alt={art.alt} sizes={sizes} className="relative h-auto w-full select-none" />
      {caption ? <figcaption className="relative mx-auto max-w-sm text-center text-sm leading-relaxed text-pretty text-[#aaa4c4]">{caption}</figcaption> : null}
    </figure>
  );
}

export function Invitation() {
  return (
    <PageSection id={INVITATION.id} labelledBy="engage-title" className="overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="da-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(46%_70%_at_50%_100%,rgba(90,35,252,0.6)_0%,rgba(90,35,252,0.12)_50%,transparent_78%)]" />
      </div>
      <div className="relative flex flex-col items-center text-center">
        <PageHeading id="engage-title" className="mx-auto sm:text-6xl lg:text-6xl">
          {INVITATION.headline}
        </PageHeading>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-[#c9c3e0] sm:text-lg">{INVITATION.body}</p>
        <ButtonLink href={SITE_CTA.href} cta="discuss" placement="closing" className="mt-9 w-full sm:w-auto">
          {SITE_CTA.label}
        </ButtonLink>
        <p className="mt-4 text-sm text-pretty text-[#c9c3e0]">{SITE_CTA.note}</p>
      </div>
    </PageSection>
  );
}

/** A page under the homepage: header, content, invitation, footer. */
export function SitePage({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main>
        {children}
        <Invitation />
      </main>
      <SiteFooter />
    </>
  );
}
