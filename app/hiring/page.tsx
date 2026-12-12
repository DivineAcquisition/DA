import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CAREER_IMAGES } from '@/lib/careers/imagery';
import { listedPositions, resolvePositions } from '@/lib/careers/positions';
import {
  ARCHITECTURE_COPY,
  CLOSING,
  FAQS,
  OPPORTUNITIES_COPY,
  PHILOSOPHY,
  PROCESS_COPY,
  STANDARDS,
} from '@/lib/careers/content';
import { OrganizationArchitecture } from './components/architecture';
import { FaqList } from './components/faq';
import { roleListings } from '@/lib/careers/listings';
import { RolesExplorer } from './components/roles-explorer';
import { CareersHero, FeaturedRoleCard, PayNotes, RoleCard, SelectionSteps } from './components/sections';
import {
  CareersFooter,
  CareersHeader,
  CareersShell,
  Plate,
  Section,
  btnPrimary,
  btnSecondary,
  eyebrow,
  gutter,
  sectionTitle,
  shell,
} from './components/careers-ui';

/*
 * The careers homepage, served at hiring.divineacquisition.io/ and /hiring.
 * Rendered at build time from lib/careers/positions.ts plus the deployment's
 * CAREERS_POSITION_STATUS override, so a status change ships with a deploy.
 */

export default function HiringPage() {
  const positions = listedPositions(resolvePositions(process.env));

  return (
    <CareersShell>
      <CareersHeader home />
      <main id="main">
        <CareersHero positions={positions} />

        {/* Philosophy */}
        <Section id="philosophy" index="01" eyebrow={PHILOSOPHY.eyebrow} headline={PHILOSOPHY.headline}>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="max-w-2xl text-lg leading-relaxed text-white/80">{PHILOSOPHY.lead}</p>
              <dl className="mt-10 grid gap-px overflow-hidden rounded-xl border border-c-line bg-c-line sm:grid-cols-2">
                {PHILOSOPHY.theses.map((thesis) => (
                  <div key={thesis.name} className="bg-c-card p-5 sm:p-6">
                    <dt className="flex items-baseline gap-3">
                      <span className="c-mono text-[12px] text-c-violet">{thesis.numeral}.</span>
                      <span className="text-[17px] font-medium tracking-tight text-c-ink">{thesis.name}</span>
                    </dt>
                    <dd className="mt-2 text-[15px] leading-relaxed text-c-muted">{thesis.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Plate image={CAREER_IMAGES.academy} figure="Fig. II" className="mx-auto w-full max-w-[380px]" sizes="(min-width: 1024px) 380px, 80vw" />
          </div>

          <div className="mt-20">
            <p className={cn(eyebrow, 'flex items-center gap-3')}>
              <span aria-hidden className="h-px w-8 bg-c-tint-line" />
              {PHILOSOPHY.principlesLabel}
            </p>
            <ol className="mt-6 grid gap-4 md:grid-cols-4" aria-label={PHILOSOPHY.principlesLabel}>
              {PHILOSOPHY.principles.map((principle, index) => (
                <li key={principle.name} className="relative rounded-xl border border-c-line bg-c-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-careers text-3xl font-medium tracking-tight text-c-violet">{principle.numeral}</span>
                    {index < PHILOSOPHY.principles.length - 1 ? (
                      <ArrowRight aria-hidden className="hidden size-4 text-c-tint-line md:block" />
                    ) : null}
                  </div>
                  <p className="mt-6 text-xl font-medium tracking-tight text-c-ink">{principle.name}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-c-muted">{principle.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        {/* Organizational architecture */}
        <Section id="architecture" index="02" eyebrow={ARCHITECTURE_COPY.eyebrow} headline={ARCHITECTURE_COPY.headline} lead={ARCHITECTURE_COPY.lead}>
          <OrganizationArchitecture roles={positions.map(({ slug, number, title }) => ({ slug, number, title }))} />
        </Section>

        {/* Opportunities */}
        <Section id="opportunities" index="03" eyebrow={OPPORTUNITIES_COPY.eyebrow} headline={OPPORTUNITIES_COPY.headline} lead={OPPORTUNITIES_COPY.lead}>
          <RolesExplorer
            items={roleListings(positions).map((role) => ({
              key: role.key,
              number: role.number,
              department: role.department,
              status: role.status,
              statusLabel: role.statusLabel,
              levelRank: role.levelRank,
              featured: role.featured,
              card: role.featured ? <FeaturedRoleCard role={role} /> : <RoleCard role={role} />,
            }))}
          />
          <PayNotes />
        </Section>

        {/* Engineering standards */}
        <Section id="standards" index="04" eyebrow={STANDARDS.eyebrow} headline={STANDARDS.headline} lead={STANDARDS.lead}>
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <ol className="grid gap-px overflow-hidden rounded-xl border border-c-line bg-c-line sm:grid-cols-2">
              {STANDARDS.items.map((item, index) => (
                <li key={item.name} className={cn('bg-c-card p-5 sm:p-6', index === STANDARDS.items.length - 1 && 'sm:col-span-2')}>
                  <span className="c-mono text-[11px] text-c-violet">{String(index + 1).padStart(2, '0')}</span>
                  <p className="mt-2 text-[16px] font-medium tracking-tight text-c-ink">{item.name}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-c-muted">{item.body}</p>
                </li>
              ))}
            </ol>
            <div className="grid content-start gap-10">
              <Plate image={CAREER_IMAGES.machines} figure="Fig. III" sizes="(min-width: 1024px) 400px, 90vw" />
              <Plate image={CAREER_IMAGES.polyhedra} figure="Fig. IV" sizes="(min-width: 1024px) 400px, 90vw" />
            </div>
          </div>
        </Section>

        {/* Selection process */}
        <Section id="process" index="05" eyebrow={PROCESS_COPY.eyebrow} headline={PROCESS_COPY.headline} lead={PROCESS_COPY.lead}>
          <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <SelectionSteps />
            <Plate image={CAREER_IMAGES.staircase} figure="Fig. V" className="mx-auto w-full max-w-[360px]" sizes="(min-width: 1024px) 360px, 80vw" />
          </div>
        </Section>

        {/* FAQ */}
        <Section id="faq" index="06" eyebrow="Questions" headline="What candidates ask us.">
          <div className="max-w-3xl">
            <FaqList items={[...FAQS]} />
          </div>
        </Section>

        {/* Closing */}
        <section aria-labelledby="closing-title" className={cn(gutter, 'relative overflow-hidden border-t border-c-line py-24 sm:py-32')}>
          <div aria-hidden className="c-glow pointer-events-none absolute inset-0 opacity-70" />
          <div className={cn(shell, 'relative grid items-center gap-12 lg:grid-cols-[1.3fr_0.7fr]')}>
            <div>
              <h2 id="closing-title" className={cn(sectionTitle, 'text-balance')}>
                {CLOSING.headline}
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-c-muted">{CLOSING.lead}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#opportunities" className={btnPrimary}>
                  View the positions
                  <ArrowRight className="size-4" aria-hidden />
                </a>
                <Link href="https://divineacquisition.io" className={btnSecondary}>
                  About Divine Acquisition
                </Link>
              </div>
            </div>
            <figure className="mx-auto w-full max-w-[300px]">
              <Image
                src={CAREER_IMAGES.marcus.src}
                alt={CAREER_IMAGES.marcus.alt}
                width={CAREER_IMAGES.marcus.width}
                height={CAREER_IMAGES.marcus.height}
                sizes="300px"
                className="c-plate-fade h-auto w-full opacity-90"
              />
              <figcaption className="mt-3 text-[12px] leading-relaxed text-c-muted">{CAREER_IMAGES.marcus.caption}</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}
