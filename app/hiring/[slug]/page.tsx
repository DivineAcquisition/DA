import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CAREERS_ORIGIN } from '@/lib/careers/content';
import { jobPostingJsonLd, serializeJsonLd } from '@/lib/careers/jobposting';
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
import { PositionCard, SelectionSteps, submitLabel } from '../components/sections';
import {
  CareersFooter,
  CareersHeader,
  CareersShell,
  GlowFrame,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  eyebrow,
  gutter,
  heroTitle,
  shell,
} from '../components/careers-ui';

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

function Block({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-c-line pt-10">
      <p className={eyebrow}>{label}</p>
      <h2 id={`${id}-title`} className="mt-3 text-2xl font-medium tracking-tight text-c-ink sm:text-[1.75rem]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-xl border border-c-line bg-c-line">
      {items.map((item, index) => (
        <li key={item} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 bg-c-card px-4 py-3.5 sm:px-5">
          <span className="c-mono pt-0.5 text-[12px] text-c-violet">{String(index + 1).padStart(2, '0')}</span>
          <span className="text-[15px] leading-relaxed text-c-ink/90">{item}</span>
        </li>
      ))}
    </ol>
  );
}

function MarkedList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-c-muted">
          <span aria-hidden className="mt-[0.6rem] size-1.5 shrink-0 rotate-45 bg-[#9a88fc]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PositionPage({ position }: { position: Position }) {
  const meta = STATUS_META[position.status];
  const action = submitLabel(position);
  const jsonLd = jobPostingJsonLd(position);
  const others = listedPositions(resolvePositions(process.env)).filter((item) => item.slug !== position.slug);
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
        {/* Header */}
        <section aria-labelledby="role-title" className={cn(gutter, 'relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-14')}>
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="c-grid absolute inset-0" />
            <div className="c-glow absolute inset-x-0 top-0 h-[700px] opacity-80" />
          </div>
          <div className={cn(shell, 'relative')}>
            <Link href="/hiring#opportunities" className="inline-flex items-center gap-2 text-sm text-c-muted transition-colors hover:text-c-ink">
              <ArrowLeft className="size-4" aria-hidden />
              All positions
            </Link>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <span className="c-mono text-[13px] text-c-violet">Position {position.number}</span>
              <span aria-hidden className="h-px w-6 bg-c-tint-line" />
              <StatusBadge status={position.status} />
            </div>
            <h1 id="role-title" className={cn(heroTitle, 'mt-5 max-w-4xl text-balance')}>
              <span className="c-gradient-text">{position.title}</span>
            </h1>
            <p className="c-mono mt-4 text-[12px] uppercase tracking-[0.18em] text-c-muted">
              {position.department} · {position.specialization} · {position.seniority}
            </p>
            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/80 sm:text-xl">{position.mission}</p>
            <p className="mt-5 max-w-3xl rounded-lg border border-c-tint-line bg-c-tint/60 px-4 py-3 text-[14px] leading-relaxed text-c-ink/90">
              <span className="font-medium text-c-violet">{meta.label}.</span> {meta.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {action ? (
                <a href="#apply" className={btnPrimary}>
                  {action}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              ) : null}
              <a href="#process" className={btnSecondary}>
                Selection process
              </a>
            </div>
          </div>
        </section>

        <div className={cn(gutter, 'pb-20')}>
          <div className={cn(shell, 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16')}>
            <div className="grid gap-14">
              <Block id="responsibilities" label="The work" title="Responsibilities">
                <NumberedList items={position.responsibilities} />
              </Block>

              <Block id="competencies" label="What you bring" title="Required competencies">
                <MarkedList items={position.competencies} />
                {position.competencyNote ? (
                  <p className="mt-5 rounded-lg border border-c-line bg-c-soft px-4 py-3 text-[14px] leading-relaxed text-c-muted">{position.competencyNote}</p>
                ) : null}
              </Block>

              <Block id="preferred" label="Also valuable" title="Preferred experience">
                <MarkedList items={position.preferred} />
              </Block>

              <Block id="performance" label="Measured by" title="Performance expectations">
                <MarkedList items={position.performance} />
              </Block>

              {position.authority?.length ? (
                <Block id="authority" label="Boundaries" title="Scope of authority">
                  <MarkedList items={position.authority} />
                </Block>
              ) : null}

              <Block id="engagement" label="Arrangement" title="Engagement and compensation">
                <dl className="grid gap-px overflow-hidden rounded-xl border border-c-line bg-c-line sm:grid-cols-2">
                  <div className="bg-c-card p-5">
                    <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">Location</dt>
                    <dd className="mt-1.5 text-[15px] text-c-ink">{position.engagement.location}</dd>
                  </div>
                  <div className="bg-c-card p-5">
                    <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">Arrangement</dt>
                    <dd className="mt-1.5 text-[15px] text-c-ink">{position.engagement.arrangement}</dd>
                  </div>
                </dl>
                <div className="mt-6">
                  <MarkedList items={position.engagement.details} />
                </div>
                <div className="mt-8 rounded-xl border border-c-line bg-c-card p-5 sm:p-6">
                  <p className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-violet">Compensation disclosure</p>
                  {compensation.kind === 'range' ? (
                    <>
                      <p className="mt-2 text-xl font-medium tracking-tight text-c-ink">
                        {formatCompensation(compensation)} <span className="text-base font-normal text-c-muted">· {compensation.basis}</span>
                      </p>
                      <p className="mt-2 text-[14px] leading-relaxed text-c-muted">
                        This is the good-faith range we expect to pay for this position. The figure offered depends on experience and the agreed arrangement.
                        {compensation.note ? ` ${compensation.note}` : ''}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-2 text-lg font-medium tracking-tight text-c-ink">{formatCompensation(compensation)}</p>
                      <p className="mt-2 text-[14px] leading-relaxed text-c-muted">{compensation.note}</p>
                    </>
                  )}
                </div>
              </Block>

              <section id="process" aria-labelledby="process-title" className="scroll-mt-24 border-t border-c-line pt-10">
                <p className={eyebrow}>How we decide</p>
                <h2 id="process-title" className="mt-3 text-2xl font-medium tracking-tight text-c-ink sm:text-[1.75rem]">
                  Selection process
                </h2>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-c-muted">
                  The same six steps for every position, with an evaluation designed for this one. We do not promise a fixed timeline; we tell you where you stand.
                </p>
                <SelectionSteps position={position} className="mt-8" />
              </section>
            </div>

            {/* Summary */}
            <aside aria-label="Position summary" className="lg:pt-10">
              <div className="lg:sticky lg:top-24">
                <div className="rounded-xl border border-c-line bg-c-card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="c-mono text-[12px] text-c-violet">{position.number}</span>
                    <StatusBadge status={position.status} />
                  </div>
                  <p className="mt-4 text-lg font-medium tracking-tight text-c-ink">{position.title}</p>
                  <dl className="mt-4 grid gap-3 border-t border-c-line pt-4 text-[13px]">
                    {facts.map((fact) => (
                      <div key={fact.label}>
                        <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">{fact.label}</dt>
                        <dd className="mt-0.5 leading-snug text-c-ink">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {action ? (
                    <a href="#apply" className={cn(btnPrimary, 'mt-5 w-full')}>
                      {action}
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Apply */}
        <section id="apply" aria-labelledby="apply-title" className={cn(gutter, 'scroll-mt-20 border-t border-c-line py-20 sm:py-24')}>
          <div className={cn(shell, 'max-w-4xl')}>
            <p className={eyebrow}>{meta.accepts === 'expression_of_interest' ? 'Talent Network' : meta.accepts === 'application' ? 'Application' : 'Submissions'}</p>
            <h2 id="apply-title" className="mt-3 text-[1.85rem] font-medium leading-tight tracking-tight text-c-ink sm:text-[2.25rem]">
              {meta.accepts === 'expression_of_interest'
                ? `Register your interest in the ${position.title} position`
                : meta.accepts === 'application'
                  ? `Apply for the ${position.title} position`
                  : 'This position is not accepting submissions'}
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-c-muted">
              {meta.accepts === 'expression_of_interest'
                ? 'We are not actively hiring for this position today. Your expression of interest is recorded against it and read by a person, and we contact people in the network first if the position is authorized for recruitment.'
                : meta.accepts === 'application'
                  ? 'Four questions written for this position, and the links that show your work. A person reads every application.'
                  : meta.description}
            </p>
            {meta.accepts ? (
              <GlowFrame className="mt-10 !p-0">
                <ApplicationForm
                  position={{ slug: position.slug, title: position.title, fields: position.fields, questions: position.questions, status: position.status }}
                  kind={meta.accepts}
                  privacyUrl={PRIVACY_URL}
                />
              </GlowFrame>
            ) : (
              <Link href="/hiring#opportunities" className={cn(btnSecondary, 'mt-8')}>
                See the other positions
              </Link>
            )}
          </div>
        </section>

        {others.length > 0 ? (
          <section aria-labelledby="others-title" className={cn(gutter, 'border-t border-c-line py-20')}>
            <div className={shell}>
              <h2 id="others-title" className="text-2xl font-medium tracking-tight text-c-ink">
                Other positions
              </h2>
              <ul className="mt-8 grid gap-5 md:grid-cols-2">
                {others.map((other) => (
                  <li key={other.slug}>
                    <PositionCard position={other} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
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
  const positions = listedPositions(resolvePositions(process.env));
  return (
    <CareersShell>
      <CareersHeader />
      <main id="main" className={cn(gutter, 'relative overflow-hidden py-20 sm:py-28')}>
        <div aria-hidden className="c-grid pointer-events-none absolute inset-0" />
        <div className={cn(shell, 'relative max-w-4xl')}>
          <StatusBadge status="closed" />
          <h1 className={cn(heroTitle, 'mt-6')}>{role.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-c-muted">
            This position is closed and is no longer accepting applications. If you applied for it, your application remains on record with our team.
          </p>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-c-muted">
            Divine Acquisition now recruits for {positions.length === 3 ? 'three' : positions.length} positions in AI engineering and consultative commercial
            development. You are welcome to read them and submit for the one that fits.
          </p>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {positions.map((position) => (
              <li key={position.slug}>
                <PositionCard position={position} headingLevel="h2" />
              </li>
            ))}
          </ul>
        </div>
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
