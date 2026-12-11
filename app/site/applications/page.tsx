import type { Metadata } from 'next';

import { SITE } from '@/lib/site/content';
import { APPLICATIONS_PATH, AUDIENCE, CORPORATE, DISCUSS_PATH, FUNCTIONS_SECTION } from '@/lib/site/corporate';

import { FunctionExplorer } from '../components/corporate';
import { FUNCTIONS } from '../components/corporate/data';
import { anchorOf, PageIntro } from '../components/page-intro';
import { ButtonLink, Section, SectionHeading, shell } from '../components/primitives';
import { SitePage } from '../components/sections';

const description =
  'Where intelligent systems apply across an organization: revenue operations, business operations, workforce intelligence, customer experience and organizational intelligence.';

export const metadata: Metadata = {
  title: { absolute: 'Applications | Divine Acquisition™' },
  description,
  alternates: { canonical: `${SITE.origin}${APPLICATIONS_PATH}` },
  openGraph: { title: 'Applications | Divine Acquisition™', description, url: `${SITE.origin}${APPLICATIONS_PATH}` },
};

const TITLES: Record<string, string> = {
  revenue: 'Revenue Operations',
  operations: 'Business Operations',
  workforce: 'Workforce Intelligence',
  customer: 'Customer Experience',
  organizational: 'Organizational Intelligence',
};

export default function ApplicationsPage() {
  return (
    <SitePage>
      <PageIntro eyebrow={FUNCTIONS_SECTION.eyebrow} headline={FUNCTIONS_SECTION.headline} lead={FUNCTIONS_SECTION.lead}>
        <ButtonLink href={DISCUSS_PATH} cta="discuss" placement="applications-intro">
          {CORPORATE.primaryCta}
        </ButtonLink>
      </PageIntro>

      <div className={`${shell} pb-8`}>
        <FunctionExplorer />
      </div>

      {FUNCTIONS.map((fn, index) => (
        <section
          key={fn.key}
          id={anchorOf(fn.href)}
          aria-labelledby={`${fn.key}-title`}
          className="scroll-mt-28 border-t border-[#9a88fc]/10 py-16 sm:py-20"
        >
          <div className={`${shell} grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16`}>
            <div>
              <p className="da-mono text-[11px] tracking-[0.16em] text-[#9a88fc] uppercase">{`0${index + 1} · Function`}</p>
              <h2 id={`${fn.key}-title`} className="da-display da-gradient-text-soft mt-4 text-[2rem] leading-[1.08] font-semibold sm:text-[2.6rem]">
                {TITLES[fn.key] ?? fn.label}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#aaa4c4] sm:text-lg">{fn.summary}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="da-panel rounded-2xl p-6">
                <h3 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Problems leaders recognize</h3>
                <ul className="mt-4 space-y-3">
                  {fn.problems.map((problem) => (
                    <li key={problem} className="text-[15px] leading-relaxed text-white/80">
                      {problem}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="da-panel-violet rounded-2xl p-6">
                <h3 className="da-mono text-[11px] tracking-[0.16em] text-[#c3b6fe] uppercase">What can be engineered</h3>
                <ul className="mt-4 space-y-3">
                  {fn.applications.map((application) => (
                    <li key={application} className="text-[15px] leading-relaxed text-white">
                      {application}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ))}

      <Section id="who-we-serve" className="border-t border-[#9a88fc]/10">
        <SectionHeading
          eyebrow="Industry-agnostic by design"
          headline="Relevance is found in the process, not the sector."
          lead="We work with established, operationally complex organizations. The opportunities above appear wherever information, software, people and decisions have to be coordinated."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="da-panel rounded-2xl p-6">
            <h3 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Organizations we tend to work with</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {AUDIENCE.industries.map((industry) => (
                <li key={industry} className="rounded-full border border-[#9a88fc]/20 px-3 py-1.5 text-sm text-white/75">
                  {industry}
                </li>
              ))}
            </ul>
          </div>
          <div className="da-panel rounded-2xl p-6">
            <h3 className="da-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">The leaders we work alongside</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {AUDIENCE.roles.map((role) => (
                <li key={role} className="rounded-full border border-[#9a88fc]/20 px-3 py-1.5 text-sm text-white/75">
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </SitePage>
  );
}
