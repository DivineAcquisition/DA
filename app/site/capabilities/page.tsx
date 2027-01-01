import type { ReactNode } from 'react';
import { Check, Plus } from 'lucide-react';

import { pageMetadata } from '@/lib/site/chrome';
import { CAPABILITIES_PAGE, CAPABILITIES_PATH } from '@/lib/site/corporate';

import { ArchitectureExplorer, IntelligenceLab, IntelligenceMap } from '../components/corporate';
import { CAPABILITIES } from '../components/corporate/data';
import { bodyText, PageHeading, PageIntro, PageSection, SitePage } from '../components/page-parts';

export const metadata = pageMetadata({ title: CAPABILITIES_PAGE.title, description: CAPABILITIES_PAGE.description, path: CAPABILITIES_PATH });

/** A detailed diagram, closed until someone wants it. */
function Technical({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <details id={id} className="group scroll-mt-28 border-t border-[#9a88fc]/20 last:border-b">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 rounded py-5 text-lg font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] [&::-webkit-details-marker]:hidden">
        {label}
        <Plus className="size-5 shrink-0 text-[#9a88fc] transition-transform group-open:rotate-45" aria-hidden />
      </summary>
      <div className="pt-3 pb-10">{children}</div>
    </details>
  );
}

export default function CapabilitiesPage() {
  const { lab, technical } = CAPABILITIES_PAGE;
  return (
    <SitePage>
      <PageIntro headline={CAPABILITIES_PAGE.headline} lead={CAPABILITIES_PAGE.lead} placement="capabilities-intro" />

      <PageSection className="pt-4 sm:pt-4">
        <div className="grid gap-5 md:grid-cols-2">
          {CAPABILITIES.map((capability) => (
            <article key={capability.key} id={capability.href.split('#')[1]} className="da-panel scroll-mt-28 rounded-[24px] p-6 sm:p-8">
              <h2 className="da-display text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]">{capability.name}</h2>
              <p className="mt-4 text-base leading-relaxed text-pretty text-[#b9b3d2]">{capability.summary}</p>
              <ul className="mt-6 space-y-3">
                {capability.points.map((point) => (
                  <li key={point} className="flex gap-3 text-base leading-relaxed text-white/90">
                    <Check className="mt-1 size-4 shrink-0 text-[#9a88fc]" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </PageSection>

      <PageSection id={lab.id} labelledBy="lab-title" className="border-t border-[#9a88fc]/10">
        <PageHeading id="lab-title">{lab.headline}</PageHeading>
        <p className={`${bodyText} mt-5 max-w-2xl`}>{lab.lead}</p>
        <IntelligenceLab className="mt-10" />
        <div className="mt-16">
          <h3 className="da-display mb-5 text-2xl font-semibold tracking-tight text-white">{technical.headline}</h3>
          <Technical {...technical.layers}>
            <ArchitectureExplorer />
          </Technical>
          <Technical {...technical.map}>
            <IntelligenceMap />
          </Technical>
        </div>
      </PageSection>
    </SitePage>
  );
}
