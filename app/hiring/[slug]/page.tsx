import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ButtonLink } from '@/app/site/components/primitives';
import { bodyText, Disclosure, PageHeading, PageIntro, PageSection, quietLink } from '@/app/site/components/page-parts';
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
import { PRIVACY_URL } from '@/lib/site/content';
import ApplicationForm from '../components/ApplicationForm';
import { CareersFooter, CareersHeader, CareersShell, PlainList, Split, StatusBadge } from '../components/careers-ui';
import { RoleList, SelectionSteps, submitLabel } from '../components/sections';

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

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-[#9a88fc]/20 py-5 last:border-b sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="text-base text-[#c3b6fe]">{label}</dt>
      <dd className="text-base leading-relaxed text-white">{children}</dd>
    </div>
  );
}

function PositionPage({ position }: { position: Position }) {
  const meta = STATUS_META[position.status];
  const action = submitLabel(position);
  const jsonLd = jobPostingJsonLd(position);
  const others = positionRows(position.slug);
  const compensation = position.compensation;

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

        <Split id="responsibilities" headline="The work.">
          <PlainList items={position.responsibilities} />
        </Split>

        <Split id="competencies" headline="What you bring.">
          <PlainList items={position.competencies} />
          {position.competencyNote ? <p className={`${note} mt-5`}>{position.competencyNote}</p> : null}
          <div className="mt-8">
            <Disclosure id="preferred" label="Also valuable">
              <PlainList items={position.preferred} plain />
            </Disclosure>
            <Disclosure id="performance" label="What good work looks like">
              <PlainList items={position.performance} plain />
            </Disclosure>
            {position.authority?.length ? (
              <Disclosure id="authority" label="Scope of authority">
                <PlainList items={position.authority} plain />
              </Disclosure>
            ) : null}
          </div>
        </Split>

        <Split id="engagement" headline="Engagement and compensation.">
          <dl>
            <Fact label="Team">
              {position.department}, {position.specialization}
            </Fact>
            <Fact label="Seniority">{position.seniority}</Fact>
            <Fact label="Location">{position.engagement.location}</Fact>
            <Fact label="Arrangement">{position.engagement.arrangement}</Fact>
            <Fact label="Compensation">
              {compensation.kind === 'range' ? (
                <>
                  {formatCompensation(compensation)}, {compensation.basis}
                  <span className={`${note} mt-2 block`}>
                    This is the good-faith range we expect to pay for this position. The figure offered depends on experience and the agreed arrangement.
                    {compensation.note ? ` ${compensation.note}` : ''}
                  </span>
                </>
              ) : (
                <>
                  {formatCompensation(compensation)}
                  <span className={`${note} mt-2 block`}>{compensation.note}</span>
                </>
              )}
            </Fact>
          </dl>
          <ul className="mt-6 space-y-3">
            {position.engagement.details.map((detail) => (
              <li key={detail} className={note}>
                {detail}
              </li>
            ))}
          </ul>
        </Split>

        <Split id="process" headline="How we hire." lead="The same six steps for every position, with an evaluation designed for this one. We do not promise a fixed timeline; we tell you where you stand.">
          <SelectionSteps position={position} />
        </Split>

        <PageSection id="apply" labelledBy="apply-title" className="border-t border-[#9a88fc]/10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <PageHeading id="apply-title" className="mx-auto lg:text-[2.8rem]">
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
              <div className="mt-10 rounded-2xl border border-c-line bg-c-card">
                <ApplicationForm
                  position={{ slug: position.slug, title: position.title, fields: position.fields, questions: position.questions, status: position.status }}
                  kind={meta.accepts}
                  privacyUrl={PRIVACY_URL}
                />
              </div>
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
          <Split id="others" headline="Other positions.">
            <RoleList roles={others} />
          </Split>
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
        <Split
          id="others"
          headline="What we recruit for now."
          lead={`Divine Acquisition now recruits for ${positions.length === 3 ? 'three' : positions.length} positions in AI engineering and consultative commercial development. You are welcome to read them and submit for the one that fits.`}
        >
          <RoleList roles={positions} />
        </Split>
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
