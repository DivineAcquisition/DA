import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, PageHeading, PageIntro, PageSection, Plate, quietLink } from '@/app/site/components/page-parts';
import { ARCHITECTURE_COPY, CAREERS_ART, CLOSING, FAQS, HERO, OPPORTUNITIES_COPY, PHILOSOPHY, PROCESS_COPY, STANDARDS } from '@/lib/careers/content';
import { SDR_PROGRAM } from '@/lib/careers/legacy';
import { roleListings } from '@/lib/careers/listings';
import { POSITIONS, listedPositions, resolvePositions, type RecruitmentStatus } from '@/lib/careers/positions';
import { PAGE_ART } from '@/lib/site/corporate';
import { OrganizationArchitecture } from './components/architecture';
import { Block, CareersFooter, CareersHeader, CareersShell, CellGrid, QuestionPanel, outline } from './components/careers-ui';
import { FeaturedRoleCard, RoleCards, SelectionSteps } from './components/sections';

/*
 * The careers homepage, served at hiring.divineacquisition.io/ and /hiring.
 * Rendered at build time from lib/careers/positions.ts plus the deployment's
 * CAREERS_POSITION_STATUS override, so a status change ships with a deploy.
 */

export default function HiringPage() {
  const roles = roleListings(listedPositions(resolvePositions(process.env)));
  const count = (status: RecruitmentStatus) => roles.filter((role) => role.status === status).length;
  const facts = [
    { label: roles.length === 1 ? 'Role' : 'Roles', value: roles.length },
    { label: 'Hiring now', value: count('open') },
    { label: 'In the Talent Network', value: count('talent_network') },
    { label: 'Location', value: 'Remote' },
  ];

  return (
    <CareersShell>
      <CareersHeader home />
      <main id="main">
        <PageIntro
          headline={HERO.headline}
          accent="exceptional minds."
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
          <Plate art={CAREERS_ART.dialogue} caption={CAREERS_ART.dialogue.caption} sizes="(min-width: 1024px) 760px, 92vw" eager className="mt-10 max-w-[760px] lg:max-w-[760px]" />
          <dl className={`${outline} relative mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-px overflow-hidden bg-[#9a88fc]/20 sm:grid-cols-4`}>
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse bg-c-card px-4 py-5">
                <dt className="mt-1.5 da-mono text-[13px] text-[#b9b3d2]">{fact.label}</dt>
                <dd className="da-display text-2xl font-semibold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </PageIntro>

        <Block id="opportunities" label="Roles" anchors={['positions']} headline={OPPORTUNITIES_COPY.headline} lead={OPPORTUNITIES_COPY.lead}>
          <div className="grid gap-4">
            {roles.filter((role) => role.featured).map((role) => (
              <FeaturedRoleCard key={role.key} role={role} />
            ))}
            <RoleCards roles={roles.filter((role) => !role.featured)} className="lg:grid-cols-3" />
            <CellGrid
              columns="md:grid-cols-2"
              items={[
                { name: 'Pay for SDR Placement', body: SDR_PROGRAM.payNote },
                { name: 'Pay for engineering and consulting', body: OPPORTUNITIES_COPY.payNote },
              ]}
            />
          </div>
        </Block>

        <PageSection id="philosophy" labelledBy="philosophy-title" className="border-t border-[#9a88fc]/10 py-16 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <PageHeading id="philosophy-title" label="Who we look for" className="sm:text-4xl lg:text-[2.35rem]">
                {PHILOSOPHY.headline}
              </PageHeading>
              <p className={`${bodyText} mt-5 max-w-xl`}>{PHILOSOPHY.lead}</p>
              <a href={PHILOSOPHY.link.href} className={`${quietLink} mt-4`}>
                {PHILOSOPHY.link.label}
              </a>
            </div>
            <CellGrid columns="sm:grid-cols-2" items={PHILOSOPHY.theses} />
          </div>
        </PageSection>

        <Block id="architecture" label="How the roles fit" headline={ARCHITECTURE_COPY.headline} lead={ARCHITECTURE_COPY.lead}>
          <OrganizationArchitecture roles={POSITIONS.map(({ slug, title }) => ({ slug, title }))} />
        </Block>

        <Block id="standards" label="Standards" headline={STANDARDS.headline} lead={STANDARDS.lead}>
          <CellGrid columns="sm:grid-cols-2 lg:grid-cols-3 sm:max-lg:[&>li:last-child]:col-span-2" items={STANDARDS.items} />
        </Block>

        <Block id="process" label="Selection process" headline={PROCESS_COPY.headline} lead={PROCESS_COPY.lead}>
          <SelectionSteps columns="sm:grid-cols-2 lg:grid-cols-3" />
        </Block>

        <PageSection id="faq" labelledBy="faq-title" className="border-t border-[#9a88fc]/10 py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <PageHeading id="faq-title" label="FAQ" className="sm:text-4xl lg:text-[2.35rem]">
                What candidates ask us.
              </PageHeading>
              <Plate art={PAGE_ART.measure} className="mt-10 hidden max-w-[340px] lg:block lg:max-w-[340px]" />
            </div>
            <QuestionPanel items={FAQS} />
          </div>
        </PageSection>

        <PageSection labelledBy="closing-title" className="overflow-hidden border-t border-[#9a88fc]/10 pt-24 pb-28 sm:pt-32 sm:pb-36">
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
