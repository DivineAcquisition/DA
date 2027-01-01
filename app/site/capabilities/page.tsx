import type { Metadata } from 'next';
import { Check } from 'lucide-react';

import { SITE } from '@/lib/site/content';
import { ARCHITECTURE_SECTION, CAPABILITIES_PATH, CAPABILITIES_SECTION, CORPORATE, DISCUSS_PATH } from '@/lib/site/corporate';
import { cn } from '@/lib/utils';

import { ArchitectureExplorer, CapabilityVisual } from '../components/corporate';
import { CAPABILITIES } from '../components/corporate/data';
import { LabSection } from '../components/home-sections';
import { anchorOf, PageIntro } from '../components/page-intro';
import { ButtonLink, Section, SectionHeading } from '../components/primitives';
import { SitePage } from '../components/sections';

const description =
  'Custom AI applications, agentic systems, intelligent infrastructure and business intelligence: four disciplines Divine Acquisition engineers together, around the organization they serve.';

export const metadata: Metadata = {
  title: { absolute: 'Capabilities | Divine Acquisition™' },
  description,
  alternates: { canonical: `${SITE.origin}${CAPABILITIES_PATH}` },
  openGraph: { title: 'Capabilities | Divine Acquisition™', description, url: `${SITE.origin}${CAPABILITIES_PATH}` },
};

export default function CapabilitiesPage() {
  return (
    <SitePage>
      <PageIntro eyebrow={CAPABILITIES_SECTION.eyebrow} headline={CAPABILITIES_SECTION.headline} lead={CAPABILITIES_SECTION.lead}>
        <ButtonLink href={DISCUSS_PATH} cta="discuss" placement="capabilities-intro">
          {CORPORATE.primaryCta}
        </ButtonLink>
      </PageIntro>

      {CAPABILITIES.map((capability, index) => (
        <section
          key={capability.key}
          id={anchorOf(capability.href)}
          aria-labelledby={`${capability.key}-title`}
          className="relative scroll-mt-28 border-t border-[#9a88fc]/10 py-20 sm:py-24"
        >
          <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div className={cn(index % 2 === 1 && 'lg:order-2')}>
              <p className="da-mono text-[11px] tracking-[0.16em] text-[#9a88fc] uppercase">{`0${index + 1} · Capability`}</p>
              <h2 id={`${capability.key}-title`} className="da-display da-gradient-text-soft mt-4 text-[2rem] leading-[1.08] font-semibold sm:text-[2.8rem]">
                {capability.name}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#aaa4c4] sm:text-lg">{capability.summary}</p>
              <ul className="mt-7 space-y-3">
                {capability.points.map((point) => (
                  <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-white/80">
                    <Check className="mt-1 size-4 shrink-0 text-[#9a88fc]" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className={cn(index % 2 === 1 && 'lg:order-1')}>
              <CapabilityVisual kind={capability.key} />
            </div>
          </div>
        </section>
      ))}

      <Section id="how-they-work-together" className="border-t border-[#9a88fc]/10">
        <SectionHeading eyebrow="How they work together" headline={ARCHITECTURE_SECTION.headline} lead={ARCHITECTURE_SECTION.body[1]} />
        <div className="mt-12">
          <ArchitectureExplorer />
        </div>
      </Section>

      <LabSection />
    </SitePage>
  );
}
