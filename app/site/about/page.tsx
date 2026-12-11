import type { Metadata } from 'next';
import { Minus } from 'lucide-react';

import { FOUNDER_PATH, PHILOSOPHY_PATH, SITE } from '@/lib/site/content';
import { ABOUT_PAGE, ABOUT_PATH, AUDIENCE, CORPORATE, DISCUSS_PATH, PERSPECTIVE } from '@/lib/site/corporate';

import { EditorialFigure } from '../components/editorial';
import { PageIntro } from '../components/page-intro';
import { ArrowLink, ButtonLink, Section, SectionHeading } from '../components/primitives';
import { SitePage } from '../components/sections';

const description =
  'Divine Acquisition™ designs, engineers and implements purpose-built AI applications, agentic systems and intelligent infrastructure for established organizations.';

export const metadata: Metadata = {
  title: { absolute: 'About | Divine Acquisition™' },
  description,
  alternates: { canonical: `${SITE.origin}${ABOUT_PATH}` },
  openGraph: { title: 'About | Divine Acquisition™', description, url: `${SITE.origin}${ABOUT_PATH}` },
};

export default function AboutPage() {
  const [opening, ...rest] = ABOUT_PAGE.body;
  return (
    <SitePage>
      <PageIntro eyebrow="About Divine Acquisition" headline={ABOUT_PAGE.headline} lead={opening}>
        <ButtonLink href={DISCUSS_PATH} cta="discuss" placement="about-intro">
          {CORPORATE.primaryCta}
        </ButtonLink>
      </PageIntro>

      <Section id="what-we-are" className="border-t border-[#9a88fc]/10">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
          <div>
            <div className="space-y-5 text-base leading-relaxed text-[#aaa4c4] sm:text-lg">
              {rest.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="da-panel mt-10 rounded-2xl p-6 sm:p-7">
              <h2 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">What we are not</h2>
              <ul className="mt-4 space-y-2.5">
                {ABOUT_PAGE.notList.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[15px] text-white/75">
                    <Minus className="size-4 shrink-0 text-[#9a88fc]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <EditorialFigure image="aristotle" sizes="(min-width: 1024px) 460px, 100vw" />
        </div>
      </Section>

      <Section id="how-we-think" className="border-t border-[#9a88fc]/10">
        <SectionHeading eyebrow={PERSPECTIVE.eyebrow} headline={PERSPECTIVE.headline} lead={PERSPECTIVE.body[1]} />
        <ol className="mt-12 grid gap-3 md:grid-cols-3">
          {PERSPECTIVE.relation.map((step, index) => (
            <li key={step.name} className="da-panel rounded-2xl p-6">
              <span className="da-serif text-2xl text-[#9a88fc]/80 italic">{['I', 'II', 'III'][index]}</span>
              <h3 className="da-display mt-4 text-xl font-semibold tracking-tight text-white">{step.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#aaa4c4]">{step.detail}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="da-panel rounded-2xl p-6">
            <h3 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Who we work with</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">{AUDIENCE.industries.join(' · ')}</p>
          </div>
          <div className="da-panel rounded-2xl p-6">
            <h3 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Who we work alongside</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">{AUDIENCE.roles.join(' · ')}</p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-6">
          <ArrowLink href={PHILOSOPHY_PATH}>Our philosophy</ArrowLink>
          <ArrowLink href={FOUNDER_PATH}>From our founder</ArrowLink>
        </div>
      </Section>
    </SitePage>
  );
}
