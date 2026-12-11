import type { Metadata } from 'next';

import { SITE } from '@/lib/site/content';
import { APPROACH_PATH, APPROACH_SECTION, CORPORATE, DISCUSS_PATH } from '@/lib/site/corporate';

import { ApproachFramework } from '../components/corporate';
import { APPROACH_STAGES, PRINCIPLES } from '../components/corporate/data';
import { PageIntro } from '../components/page-intro';
import { ButtonLink, Section, SectionHeading, shell } from '../components/primitives';
import { SitePage } from '../components/sections';

const description =
  'The Applied Intelligence Framework: Discover, Architect, Validate, Engineer, Implement and Evolve. One connected process that begins with the organization, not the technology.';

export const metadata: Metadata = {
  title: { absolute: 'Our Approach | Divine Acquisition™' },
  description,
  alternates: { canonical: `${SITE.origin}${APPROACH_PATH}` },
  openGraph: { title: 'Our Approach | Divine Acquisition™', description, url: `${SITE.origin}${APPROACH_PATH}` },
};

const PRINCIPLE_NOTES: Record<(typeof PRINCIPLES)[number], string> = {
  'Disciplined scoping': 'Every engagement is bounded in writing: what is in scope, what is not, and what has to be true for the work to proceed.',
  'Human oversight': 'People remain accountable for consequential decisions. Systems are designed with explicit approval points and escalation paths.',
  Security: 'Permissions, data handling and audit logging are part of the architecture from the first review, not a later hardening pass.',
  'Measurable acceptance criteria': 'Each system is accepted against criteria agreed before engineering begins, so “done” is defined in advance.',
};

export default function ApproachPage() {
  return (
    <SitePage>
      <PageIntro eyebrow={APPROACH_SECTION.eyebrow} headline={APPROACH_SECTION.headline} lead={APPROACH_SECTION.body[0]}>
        <ButtonLink href={DISCUSS_PATH} cta="discuss" placement="approach-intro">
          {CORPORATE.primaryCta}
        </ButtonLink>
      </PageIntro>

      <div className={`${shell} pb-12`}>
        <ApproachFramework />
      </div>

      <section aria-label="The six stages" className="border-t border-[#9a88fc]/10">
        <ol className={`${shell} divide-y divide-[#9a88fc]/10`}>
          {APPROACH_STAGES.map((stage) => (
            <li key={stage.name} id={stage.name.toLowerCase()} className="grid scroll-mt-28 gap-6 py-12 sm:py-14 lg:grid-cols-[0.35fr_1fr_0.8fr] lg:gap-12">
              <div>
                <p className="da-serif text-4xl text-[#9a88fc]/80 italic">{stage.index}</p>
              </div>
              <div>
                <h2 className="da-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{stage.name}</h2>
                <p className="mt-4 text-base leading-relaxed text-[#aaa4c4] sm:text-lg">{stage.body}</p>
              </div>
              <dl className="da-panel grid gap-4 rounded-2xl p-5 text-sm">
                <div>
                  <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Outcome of this stage</dt>
                  <dd className="mt-1.5 text-white">{stage.artifact}</dd>
                </div>
                <div>
                  <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">{stage.principle}</dt>
                  <dd className="mt-1.5 leading-relaxed text-[#aaa4c4]">{stage.principleNote}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <Section id="principles" className="border-t border-[#9a88fc]/10">
        <SectionHeading eyebrow="Throughout every stage" headline="Discipline is designed in." lead={APPROACH_SECTION.body[1]} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((principle) => (
            <li key={principle} className="da-panel rounded-2xl p-6">
              <h3 className="da-display text-lg font-semibold tracking-tight text-white">{principle}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#aaa4c4]">{PRINCIPLE_NOTES[principle]}</p>
            </li>
          ))}
        </ul>
      </Section>
    </SitePage>
  );
}
