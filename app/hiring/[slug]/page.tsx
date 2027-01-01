import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, PageHeading, PageIntro, PageSection, labelText, quietLink } from '@/app/site/components/page-parts';
import { CAREERS_ORIGIN } from '@/lib/careers/content';
import { jobPostingJsonLd, serializeJsonLd } from '@/lib/careers/jobposting';
import { roleListings } from '@/lib/careers/listings';
import { LEGACY_ROLES, findLegacyRole, type LegacyRole } from '@/lib/careers/legacy';
import {
  POSITIONS,
  STATUS_META,
  findPosition,
  formatCompensation,
  listedPositions,
  resolvePositions,
  type Position,
} from '@/lib/careers/positions';
import { cn } from '@/lib/utils';
import { PRIVACY_URL } from '@/lib/site/content';
import ApplicationForm from '../components/ApplicationForm';
import { Block, CareersFooter, CareersHeader, CareersShell, GlowFrame, MarkedList, StatusBadge, outline, surface } from '../components/careers-ui';
import { RoleCards, SelectionSteps, submitLabel } from '../components/sections';

/*
 * A position's page. The three current positions render in full from
 * lib/careers/positions.ts. Slugs the site used to advertise still resolve, so
 * old links and records keep working, and say plainly that the role is closed.
 * (/hiring/sdr-placement is its own route and never reaches this one.)
 */

type Props = { params: Promise<{ slug: string }> };

function current(slug: string): Position | undefined {
  const position = findPosition(resolvePositions(process.env), slug);
  return position && STATUS_META[position.status].listed ? position : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const position = current(slug);
  if (position) {
    const url = `${CAREERS_ORIGIN}/hiring/${position.slug}`;
    const title = `${position.seo.title} · ${STATUS_META[position.status].label}`;
    return {
      title,
      description: position.seo.description,
      alternates: { canonical: url },
      openGraph: {
        title: `${position.title} at Divine Acquisition`,
        description: position.seo.description,
        url,
        type: 'website',
        images: [{ url: '/careers/og.png', width: 1200, height: 630, alt: `${position.title} at Divine Acquisition` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${position.title} at Divine Acquisition`,
        description: position.seo.description,
        images: ['/careers/og.png'],
      },
      // Paused and closed positions stay readable but stop being indexed.
      robots: STATUS_META[position.status].accepts ? undefined : { index: false, follow: true },
    };
  }
  const legacy = findLegacyRole(slug);
  if (legacy) {
    return {
      title: `${legacy.title} · Closed`,
      description: `The ${legacy.title} position is closed. See the positions Divine Acquisition recruits for today.`,
      robots: { index: false, follow: true },
    };
  }
  return { title: 'Position not found', robots: { index: false, follow: true } };
}

export default async function RolePage({ params }: Props) {
  const { slug } = await params;
  const position = current(slug);
  if (position) return <PositionPage position={position} />;
  const legacy = findLegacyRole(slug);
  if (legacy) return <ClosedRolePage role={legacy} />;
  notFound();
}

/* ---------------------------------------------------------------------------
 * The position page
 * ------------------------------------------------------------------------- */

const backLink = 'inline-flex min-h-11 items-center rounded text-[15px] text-[#c3b6fe]! outline-none transition-colors hover:text-white! focus-visible:ring-2 focus-visible:ring-[#9a88fc]';
const note = 'max-w-xl text-[15px] leading-relaxed text-pretty text-[#b9b3d2]';

/** The listed positions as the homepage shows them, without the placement program. */
function positionRows(except?: string) {
  return roleListings(listedPositions(resolvePositions(process.env))).filter((role) => !role.featured && role.key !== except);
}

/** One outlined part of the role. */
function Panel({ id, title, className, children }: { id: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn(surface, 'scroll-mt-28 p-6 sm:p-7', className)}>
      <h2 id={`${id}-title`} className="da-display text-2xl font-semibold text-white">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PositionPage({ position }: { position: Position }) {
  const meta = STATUS_META[position.status];
  const action = submitLabel(position);
  const jsonLd = jobPostingJsonLd(position);
  const others = positionRows(position.slug);
  const compensation = position.compensation;
  const facts = [
    { label: 'Department', value: position.department },
    { label: 'Specialization', value: position.specialization },
    { label: 'Seniority', value: position.seniority },
    { label: 'Location', value: position.engagement.location },
    { label: 'Arrangement', value: position.engagement.arrangement },
    { label: 'Compensation', value: formatCompensation(compensation) },
  ];

  return (
    <CareersShell>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} /> : null}
      <CareersHeader action={action ? { href: '#apply', label: action } : undefined} />
      <main id="main">
        <PageIntro
          above={
            <div className="mb-5 flex items-center justify-center gap-4">
              <Link href="/hiring#opportunities" className={backLink}>
                All roles
              </Link>
              <StatusBadge status={position.status} />
            </div>
          }
          headline={position.title}
          lead={position.mission}
          action={
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {action ? (
                <ButtonLink href="#apply" className="w-full sm:w-auto">
                  {action}
                </ButtonLink>
              ) : null}
              <ButtonLink href="#process" variant="ghost" className="w-full sm:w-auto">
                How We Hire
              </ButtonLink>
            </div>
          }
        >
          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-balance text-[#c9c3e0]">{meta.description}</p>
        </PageIntro>

        <PageSection className="border-t border-[#9a88fc]/10 py-12 sm:py-16">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-6">
            <aside aria-label="Role summary" className="lg:order-last">
              <div className="overflow-hidden rounded-2xl border border-[#9a88fc]/40 bg-c-card shadow-[0_0_70px_-30px_rgba(126,92,252,0.8)] lg:sticky lg:top-24">
                <div className="bg-gradient-to-b from-[#9a88fc]/15 to-transparent p-6">
                  <p className="text-lg font-medium tracking-tight text-white">{position.title}</p>
                  <StatusBadge status={position.status} className="mt-3" />
                  <dl className="mt-5 grid gap-3.5 border-t border-[#9a88fc]/20 pt-5 max-lg:sm:grid-cols-2">
                    {facts.map((fact) => (
                      <div key={fact.label}>
                        <dt className="da-mono text-[13px] text-[#c3b6fe]">{fact.label}</dt>
                        <dd className="mt-0.5 text-[15px] leading-snug text-white">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {action ? (
                    <ButtonLink href="#apply" className="mt-6 w-full">
                      {action}
                    </ButtonLink>
                  ) : null}
                </div>
              </div>
            </aside>

            <div className="grid gap-4">
              <Panel id="responsibilities" title="Responsibilities">
                <ol className={cn(outline, 'grid gap-px overflow-hidden bg-[#9a88fc]/20')}>
                  {position.responsibilities.map((item, index) => (
                    <li key={item} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2 bg-c-card px-4 py-3.5 text-base leading-relaxed text-white sm:px-5">
                      <span aria-hidden className="da-mono text-[15px] text-[#9a88fc]">
                        {index + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </Panel>

              <Panel id="competencies" title="Required competencies">
                <MarkedList items={position.competencies} className="sm:grid-cols-2 sm:gap-x-8" />
                {position.competencyNote ? <p className={`${note} mt-5 rounded-xl border border-[#9a88fc]/25 bg-c-page/60 px-4 py-3`}>{position.competencyNote}</p> : null}
              </Panel>

              <div className="grid gap-4 md:grid-cols-2">
                <Panel id="preferred" title="Also valuable">
                  <MarkedList items={position.preferred} />
                </Panel>
                <Panel id="performance" title="What good work looks like">
                  <MarkedList items={position.performance} />
                </Panel>
              </div>

              {position.authority?.length ? (
                <Panel id="authority" title="Scope of authority">
                  <MarkedList items={position.authority} />
                </Panel>
              ) : null}

              <Panel id="engagement" title="Engagement and compensation">
                <div className="rounded-xl border border-[#9a88fc]/35 bg-[radial-gradient(120%_90%_at_50%_0%,rgba(90,35,252,0.2),transparent_70%)] p-5">
                  <p className={labelText}>Compensation</p>
                  {compensation.kind === 'range' ? (
                    <>
                      <p className="mt-1 text-xl font-medium tracking-tight text-white">
                        {formatCompensation(compensation)}, {compensation.basis}
                      </p>
                      <p className={`${note} mt-2`}>
                        This is the good-faith range we expect to pay for this position. The figure offered depends on experience and the agreed arrangement.
                        {compensation.note ? ` ${compensation.note}` : ''}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-xl font-medium tracking-tight text-white">{formatCompensation(compensation)}</p>
                      <p className={`${note} mt-2`}>{compensation.note}</p>
                    </>
                  )}
                </div>
                <MarkedList items={position.engagement.details} className="mt-6" />
              </Panel>
            </div>
          </div>
        </PageSection>

        <Block id="process" label="Selection process" headline="How we hire." lead="The same six steps for every position, with an evaluation designed for this one. We do not promise a fixed timeline; we tell you where you stand.">
          <SelectionSteps position={position} columns="sm:grid-cols-2 lg:grid-cols-3" />
        </Block>

        <PageSection id="apply" labelledBy="apply-title" className="border-t border-[#9a88fc]/10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <PageHeading id="apply-title" label={meta.accepts === 'application' ? 'Application' : meta.accepts ? 'Talent Network' : meta.label} className="mx-auto lg:text-[2.35rem]">
                {meta.accepts === 'expression_of_interest'
                  ? 'Register your interest.'
                  : meta.accepts === 'application'
                    ? 'Apply for this role.'
                    : 'This position is not accepting submissions.'}
              </PageHeading>
              <p className={`${bodyText} mx-auto mt-5 max-w-2xl`}>
                {meta.accepts === 'expression_of_interest'
                  ? 'We are not actively hiring for this position today. Your expression of interest is recorded against it and read by a person, and we contact people in the network first if the position is authorized for recruitment.'
                  : meta.accepts === 'application'
                    ? 'Four questions written for this position, and the links that show your work. A person reads every application.'
                    : meta.description}
              </p>
            </div>
            {meta.accepts ? (
              <GlowFrame className="mt-10">
                <ApplicationForm
                  position={{ slug: position.slug, title: position.title, fields: position.fields, questions: position.questions, status: position.status }}
                  kind={meta.accepts}
                  privacyUrl={PRIVACY_URL}
                />
              </GlowFrame>
            ) : (
              <p className="mt-6 text-center">
                <Link href="/hiring#opportunities" className={quietLink}>
                  See the other roles
                </Link>
              </p>
            )}
          </div>
        </PageSection>

        {others.length > 0 ? (
          <Block id="others" label="Roles" headline="Other positions.">
            <RoleCards roles={others} className="md:grid-cols-2" />
          </Block>
        ) : null}
      </main>
      <CareersFooter />
    </CareersShell>
  );
}

/* ---------------------------------------------------------------------------
 * A role the site no longer advertises
 * ------------------------------------------------------------------------- */

function ClosedRolePage({ role }: { role: LegacyRole }) {
  const positions = positionRows();
  return (
    <CareersShell>
      <CareersHeader />
      <main id="main">
        <PageIntro
          above={<StatusBadge status="closed" className="mb-6" />}
          headline={role.title}
          lead="This position is closed and is no longer accepting applications. If you applied for it, your application remains on record with our team."
        />
        <Block
          id="others"
          headline="What we recruit for now."
          lead={`Divine Acquisition now recruits for ${positions.length === 3 ? 'three' : positions.length} positions in AI engineering and consultative commercial development. You are welcome to read them and submit for the one that fits.`}
        >
          <RoleCards roles={positions} className="lg:grid-cols-3" />
        </Block>
      </main>
      <CareersFooter />
    </CareersShell>
  );
}

/** Every slug this route answers: the current positions and the retired ones (sdr-placement has its own route). */
export function generateStaticParams() {
  return [...POSITIONS.map((position) => position.slug), ...LEGACY_ROLES.map((role) => role.slug).filter((slug) => slug !== 'sdr-placement')].map((slug) => ({
    slug,
  }));
}
