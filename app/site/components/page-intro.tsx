import type { ReactNode } from 'react';

import { Eyebrow, shell } from './primitives';

/** The opening of a dedicated page: eyebrow, h1, lead and optional actions. */
export function PageIntro({
  eyebrow,
  headline,
  lead,
  children,
}: {
  eyebrow: string;
  headline: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden pt-10 pb-12 sm:pt-14 sm:pb-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-0 [mask-image:radial-gradient(60%_70%_at_30%_20%,#000_20%,transparent_75%)]" />
      </div>
      <div className={`${shell} relative`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="da-display da-gradient-text mt-5 max-w-4xl text-[2.5rem] leading-[1.04] font-semibold text-balance sm:text-6xl lg:text-[4.2rem]">
          {headline}
        </h1>
        {lead ? <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#aaa4c4] sm:text-xl">{lead}</p> : null}
        {children ? <div className="mt-9 flex flex-col gap-3 sm:flex-row">{children}</div> : null}
      </div>
    </header>
  );
}

/** `/capabilities#agentic-systems` → `agentic-systems`. */
export function anchorOf(href: string) {
  return href.split('#')[1] ?? '';
}
