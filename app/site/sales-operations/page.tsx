import type { Metadata } from 'next';
import { Check } from 'lucide-react';

import { pageMetadata } from '@/lib/site/chrome';
import { DIAGNOSTIC_PATH, SALES_OPS, SALES_OPS_PATH } from '@/lib/site/content';

import { bodyText, labelText, NumberedRows, PageHeading, PageIntro, PageSection, SitePage } from '../components/page-parts';
import { ButtonLink } from '../components/primitives';

export const metadata: Metadata = {
  ...pageMetadata({ title: `${SALES_OPS.name} | Divine Acquisition™`, description: SALES_OPS.positioningBody, path: SALES_OPS_PATH }),
  // Kept for existing links; no longer part of the corporate positioning.
  robots: { index: false, follow: true },
};

function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-base leading-snug text-white/90">
          <Check className="mt-0.5 size-4 shrink-0 text-[#9a88fc]" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** An earlier offer in full: what we build, who it serves, and the scope. */
export default function SalesOperationsPage() {
  return (
    <SitePage>
      <PageIntro
        label="Service"
        headline={SALES_OPS.name}
        accent="Build Out"
        lead={SALES_OPS.positioningBody}
        action={
          <ButtonLink href={DIAGNOSTIC_PATH} className="mt-8 w-full sm:w-auto">
            {SALES_OPS.cta}
          </ButtonLink>
        }
      />

      <PageSection id={SALES_OPS.id} labelledBy="builds-title" className="pt-4 sm:pt-4">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <PageHeading id="builds-title" label="What we build" className="lg:text-[2.35rem]">
              {SALES_OPS.headline}
            </PageHeading>
            <div className={`${bodyText} mt-6 space-y-4`}>
              {SALES_OPS.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <NumberedRows rows={SALES_OPS.builds} />
        </div>
      </PageSection>

      <PageSection id="who-it-serves" className="border-t border-[#9a88fc]/10">
        <h2 className="sr-only">Who it serves</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          {SALES_OPS.markets.map((market) => (
            <article id={market.id} key={market.id} className="da-panel scroll-mt-28 rounded-[24px] p-6 sm:p-8">
              <p className={labelText}>{market.label}</p>
              <h3 className="da-display mt-3 text-2xl leading-snug font-semibold tracking-tight text-balance text-white">{market.headline}</h3>
              <div className="mt-4 mb-7 space-y-3 text-base leading-relaxed text-pretty text-[#b9b3d2]">
                {market.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <CheckList items={market.priorities} />
            </article>
          ))}
        </div>
      </PageSection>

      <PageSection id="scope" labelledBy="scope-title" className="border-t border-[#9a88fc]/10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <PageHeading id="scope-title" label="Included">{SALES_OPS.scopeTitle}</PageHeading>
            <p className={`${bodyText} mt-5`}>{SALES_OPS.scopeIntro}</p>
            <p className="mt-4 text-sm leading-relaxed text-[#aaa4c4]">{SALES_OPS.scopeNote}</p>
          </div>
          <CheckList items={SALES_OPS.scope} />
        </div>
      </PageSection>
    </SitePage>
  );
}
