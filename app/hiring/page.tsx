import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, Disclosure, NumberedRows, PageHeading, PageIntro, PageSection, Plate, Questions, quietLink } from '@/app/site/components/page-parts';
import { ARCHITECTURE } from '@/lib/careers/architecture';
import { ARCHITECTURE_COPY, CAREERS_ART, CLOSING, FAQS, HERO, OPPORTUNITIES_COPY, PHILOSOPHY, PROCESS_COPY, STANDARDS } from '@/lib/careers/content';
import { roleListings } from '@/lib/careers/listings';
import { POSITIONS, listedPositions, resolvePositions } from '@/lib/careers/positions';
import { PAGE_ART } from '@/lib/site/corporate';
import { CareersFooter, CareersHeader, CareersShell, Split } from './components/careers-ui';
import { RoleList, SelectionSteps, statusLine } from './components/sections';

/*
 * The careers homepage, served at hiring.divineacquisition.io/ and /hiring.
 * Rendered at build time from lib/careers/positions.ts plus the deployment's
 * CAREERS_POSITION_STATUS override, so a status change ships with a deploy.
 */

const titleOf = (slug: string) => POSITIONS.find((position) => position.slug === slug)?.title ?? slug;

export default function HiringPage() {
  const roles = roleListings(listedPositions(resolvePositions(process.env)));

  return (
    <CareersShell>
      <CareersHeader home />
      <main id="main">
        <PageIntro
          headline={HERO.headline}
          lead={HERO.lead}
          action={
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href={HERO.primary.href} className="w-full sm:w-auto">
                {HERO.primary.label}
              </ButtonLink>
              <ButtonLink href={HERO.secondary.href} variant="ghost" className="w-full sm:w-auto">
                {HERO.secondary.label}
              </ButtonLink>
            </div>
          }
        >
          <p className="mt-4 text-sm text-[#aaa4c4]">{statusLine(roles)}</p>
          <Plate art={CAREERS_ART.dialogue} caption={CAREERS_ART.dialogue.caption} sizes="(min-width: 1024px) 760px, 92vw" eager className="mt-10 max-w-[760px] lg:max-w-[760px]" />
        </PageIntro>

        <PageSection id="opportunities" anchors={['positions']} labelledBy="opportunities-title" className="pt-8 sm:pt-10">
          <PageHeading id="opportunities-title">{OPPORTUNITIES_COPY.headline}</PageHeading>
          <p className={`${bodyText} mt-5 max-w-2xl`}>{OPPORTUNITIES_COPY.lead}</p>
          <div className="mt-10">
            <RoleList roles={roles} />
          </div>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[#aaa4c4]">{OPPORTUNITIES_COPY.payNote}</p>
        </PageSection>

        <Split id="philosophy" headline={PHILOSOPHY.headline} lead={PHILOSOPHY.lead}>
          <NumberedRows rows={PHILOSOPHY.theses} />
          <a href={PHILOSOPHY.link.href} className={`${quietLink} mt-3`}>
            {PHILOSOPHY.link.label}
          </a>
          <div className="mt-8">
            <Disclosure id="architecture" label={ARCHITECTURE_COPY.label}>
              <ol>
                {ARCHITECTURE.map((stage) => (
                  <li key={stage.key} className="border-t border-[#9a88fc]/15 py-5 first:border-t-0 first:pt-1">
                    <h3 className="text-lg font-medium text-white">{stage.label}</h3>
                    <p className="da-serif mt-1 text-lg text-[#dcd3ff] italic">{stage.question}</p>
                    <ul className="mt-3 space-y-2 text-base leading-relaxed text-[#b9b3d2]">
                      {stage.duties.map((duty) => (
                        <li key={duty.role}>
                          <span className="text-white">
                            {titleOf(duty.role)}
                            {duty.lead ? ' (leads)' : ''}:
                          </span>{' '}
                          {duty.duty}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </Disclosure>
            <Disclosure id="standards" label={STANDARDS.label}>
              <ul>
                {STANDARDS.items.map((item) => (
                  <li key={item.name} className="border-t border-[#9a88fc]/15 py-4 text-base leading-relaxed text-[#b9b3d2] first:border-t-0 first:pt-1">
                    <span className="text-white">{item.name}</span> {item.body}
                  </li>
                ))}
              </ul>
            </Disclosure>
          </div>
        </Split>

        <PageSection id="process" labelledBy="process-title" className="border-t border-[#9a88fc]/10">
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <PageHeading id="process-title">{PROCESS_COPY.headline}</PageHeading>
              <p className={`${bodyText} mt-5 max-w-xl`}>{PROCESS_COPY.lead}</p>
              <SelectionSteps className="mt-9" />
            </div>
            <Plate art={PAGE_ART.measure} className="hidden lg:sticky lg:top-28 lg:block" />
          </div>
        </PageSection>

        <Split id="faq" headline="What candidates ask us.">
          <Questions items={FAQS} />
        </Split>

        <PageSection labelledBy="closing-title" className="overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-36">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
            <div className="da-grid absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(46%_70%_at_50%_100%,rgba(90,35,252,0.6)_0%,rgba(90,35,252,0.12)_50%,transparent_78%)]" />
          </div>
          <div className="relative flex flex-col items-center text-center">
            <PageHeading id="closing-title" className="mx-auto">
              {CLOSING.headline}
            </PageHeading>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-[#c9c3e0] sm:text-lg">{CLOSING.lead}</p>
            <ButtonLink href="#opportunities" className="mt-9 w-full sm:w-auto">
              {HERO.primary.label}
            </ButtonLink>
          </div>
        </PageSection>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}
