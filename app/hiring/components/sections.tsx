import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CAREER_IMAGES } from '@/lib/careers/imagery';
import { HERO } from '@/lib/careers/content';
import { SDR_PROGRAM } from '@/lib/careers/legacy';
import type { RoleListing } from '@/lib/careers/listings';
import { SELECTION_PROCESS, STATUS_META, type Position } from '@/lib/careers/positions';
import { GlowFrame, StatusBadge, btnPrimary, btnSecondary, btnSm, displayTitle, eyebrow, gutter, panel, shell } from './careers-ui';

/* ---------------------------------------------------------------------------
 * Hero
 * ------------------------------------------------------------------------- */

/** One line that states the real recruitment position of the three roles. */
export function statusLedger(positions: Position[]): string {
  const counts = new Map<string, number>();
  for (const position of positions) counts.set(STATUS_META[position.status].label, (counts.get(STATUS_META[position.status].label) ?? 0) + 1);
  if (counts.size === 1) {
    const [label] = [...counts.keys()];
    return `${positions.length} positions · ${label}`;
  }
  return [...counts.entries()].map(([label, count]) => `${count} ${label}`).join(' · ');
}

export function CareersHero({ positions }: { positions: Position[] }) {
  const athena = CAREER_IMAGES.athena;
  return (
    <section aria-labelledby="hero-title" className={cn(gutter, 'relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24')}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="c-grid absolute inset-0" />
        <div className="c-glow absolute inset-x-0 top-0 h-[900px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0b0a11]" />
      </div>

      <div className={cn(shell, 'relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10')}>
        <div>
          <p className={cn(eyebrow, 'flex items-center gap-3')}>
            <span aria-hidden className="h-px w-8 bg-c-tint-line" />
            {HERO.eyebrow}
          </p>
          <h1 id="hero-title" className={cn(displayTitle, 'mt-7 text-balance')}>
            <span className="c-gradient-text">The pursuit of intelligence requires </span>
            <span className="c-accent-text italic">exceptional minds.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">{HERO.lead}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={HERO.primary.href} className={btnPrimary}>
              {HERO.primary.label}
              <ArrowRight className="size-4" aria-hidden />
            </a>
            <a href={HERO.secondary.href} className={btnSecondary}>
              {HERO.secondary.label}
            </a>
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-xl border border-c-line bg-c-line">
            {[
              { label: 'Positions', value: String(positions.length).padStart(2, '0') },
              { label: 'Status', value: statusLedger(positions).split(' · ').slice(-1)[0] },
              { label: 'Location', value: 'Remote' },
            ].map((item) => (
              <div key={item.label} className="bg-c-card/90 px-4 py-3.5">
                <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">{item.label}</dt>
                <dd className="mt-1 text-[15px] font-medium text-c-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="relative mx-auto w-full max-w-[460px]">
          <div className="relative">
            <Image
              src={athena.src}
              alt={athena.alt}
              width={athena.width}
              height={athena.height}
              priority
              sizes="(min-width: 1024px) 460px, 80vw"
              className="c-plate-fade relative h-auto w-full select-none"
            />
            {/* Construction lines: the geometry under the drawing. */}
            <svg aria-hidden viewBox="0 0 900 1170" className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
              <circle className="c-draw" cx="520" cy="560" r="300" stroke="rgba(154,136,252,0.35)" strokeWidth="1.2" />
              <circle className="c-draw" cx="520" cy="560" r="185" stroke="rgba(154,136,252,0.22)" strokeWidth="1" />
              <line className="c-draw" x1="60" y1="560" x2="880" y2="560" stroke="rgba(195,182,254,0.25)" strokeWidth="1" />
              <line className="c-draw" x1="520" y1="120" x2="520" y2="1000" stroke="rgba(195,182,254,0.25)" strokeWidth="1" />
              <line className="c-draw" x1="220" y1="260" x2="820" y2="860" stroke="rgba(154,136,252,0.18)" strokeWidth="1" />
              <rect x="512" y="552" width="16" height="16" stroke="rgba(195,182,254,0.6)" strokeWidth="1" />
            </svg>
            <span className="c-mono absolute left-0 top-6 rounded border border-c-line bg-c-page/80 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-c-violet">
              Fig. I
            </span>
            <span className="c-mono absolute bottom-24 right-0 rounded border border-c-line bg-c-page/80 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-c-muted">
              r = φ · 185
            </span>
          </div>
          <figcaption className="mt-2 border-t border-c-line pt-3 text-[12px] leading-relaxed text-c-muted">
            {athena.caption}{' '}
            <span className="text-white/55">
              {athena.creator}, {athena.date}. {athena.institution}, {athena.license}.
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Positions
 * ------------------------------------------------------------------------- */

export function submitLabel(position: Position): string | null {
  const accepts = STATUS_META[position.status].accepts;
  return accepts === 'application' ? 'Apply' : accepts === 'expression_of_interest' ? 'Register interest' : null;
}

export function PositionCard({ position, headingLevel = 'h3' }: { position: Position; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  const href = `/hiring/${position.slug}`;
  const action = submitLabel(position);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-c-line bg-c-card p-6 shadow-[0_24px_60px_-36px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-300 hover:border-[#9a88fc]/50 hover:shadow-[0_0_60px_-28px_rgba(90,35,252,0.8)] sm:p-7">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#9a88fc]/[0.07] to-transparent" />
      <div className="relative flex items-start justify-between gap-3">
        <span className="c-mono text-[13px] text-c-violet">{position.number}</span>
        <StatusBadge status={position.status} />
      </div>
      <p className="c-mono relative mt-6 text-[10px] uppercase tracking-[0.2em] text-c-muted">
        {position.department} · {position.seniority}
      </p>
      <Heading className="relative mt-2 text-[1.45rem] font-medium leading-tight tracking-tight text-c-ink">
        <Link href={href} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
          {position.title}
        </Link>
      </Heading>
      <p className="relative mt-1 text-sm text-c-violet">{position.specialization}</p>
      <p className="relative mt-5 text-[15px] leading-relaxed text-c-muted">{position.mission}</p>
      <dl className="relative mt-6 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 border-t border-c-line pt-4">
        <div>
          <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">Engagement</dt>
          <dd className="mt-1 text-[13px] leading-snug text-c-ink">{position.engagement.summary}</dd>
        </div>
        <div>
          <dt className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">Status</dt>
          <dd className="mt-1 text-[13px] leading-snug text-c-ink">{STATUS_META[position.status].label}</dd>
        </div>
      </dl>
      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-3 pt-7">
        <Link href={href} className={cn(btnSecondary, btnSm)}>
          Read the role
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
        {action ? (
          <Link href={`${href}#apply`} className="text-sm font-medium text-c-violet underline-offset-4 hover:text-c-ink hover:underline">
            {action}
          </Link>
        ) : null}
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * Roles: the list layout from before the redesign, on the new components
 * ------------------------------------------------------------------------- */

/** Four bars and a label: how senior the role is. */
function LevelMeter({ rank, label }: { rank: number; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex items-end gap-[3px]" aria-hidden>
        {[1, 2, 3, 4].map((step) => (
          <span key={step} style={{ height: `${5 + step * 2.5}px` }} className={cn('w-[3px] rounded-full', step <= rank ? 'bg-[#9a88fc]' : 'bg-white/15')} />
        ))}
      </span>
      <span className="text-xs text-c-muted">{label}</span>
    </span>
  );
}

function RoleTags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-c-muted">
      {tags.map((tag, index) => (
        <li key={tag} className="flex items-center gap-1.5">
          {index === 0 ? <MapPin className="size-3.5" aria-hidden /> : <span aria-hidden className="size-1 rounded-full bg-white/25" />}
          {tag}
        </li>
      ))}
    </ul>
  );
}

/** The role that leads the list: framed, with its pay up front and its walkthrough. */
export function FeaturedRoleCard({ role }: { role: RoleListing }) {
  return (
    <GlowFrame className="!p-0 transition-transform duration-300 hover:-translate-y-0.5">
      <article className="relative p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9a88fc] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[color:#0b0a11]">
            <Play className="size-3 fill-current" aria-hidden />
            Watch first
          </span>
          <span className="rounded-full border border-c-line bg-c-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-c-muted">
            {role.specialization}
          </span>
          <StatusBadge status={role.status} />
        </div>
        <h3 className="mt-4 text-xl font-medium tracking-tight text-c-ink sm:text-2xl">
          <Link href={role.href} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
            {role.title}
          </Link>
        </h3>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-c-muted">{role.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="text-sm font-semibold text-c-violet">
            <span className="sr-only">Pay: </span>
            {role.pay}
          </p>
          <RoleTags tags={role.tags} />
          <LevelMeter rank={role.levelRank} label={role.levelLabel} />
        </div>
        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-4">
          <Link href={role.href} className={cn(btnPrimary, btnSm)}>
            Watch the walkthrough
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href={`${role.href}#apply`} className="text-sm font-medium text-c-violet underline-offset-4 hover:text-c-ink hover:underline">
            Apply
          </Link>
        </div>
      </article>
    </GlowFrame>
  );
}

/** One role as a row: what it is, where, its pay, its level. The whole row opens the role. */
export function RoleCard({ role }: { role: RoleListing }) {
  return (
    <article className={cn(panel, 'group relative p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#9a88fc]/60 sm:p-6')}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <span className="c-mono text-[12px] text-c-violet">{role.number}</span>
            <h3 className="text-base font-medium tracking-tight text-c-ink sm:text-[17px]">
              <Link href={role.href} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
                {role.title}
              </Link>
            </h3>
            <span className="rounded-full border border-c-tint-line bg-c-tint px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-c-violet">
              {role.department}
            </span>
            <StatusBadge status={role.status} />
          </div>
          <p className="mb-3.5 text-sm leading-relaxed text-c-muted">{role.summary}</p>
          <RoleTags tags={role.tags} />
        </div>
        <div className="flex shrink-0 items-center justify-between gap-6 border-t border-c-line pt-4 sm:justify-end sm:border-t-0 sm:pt-0">
          <div className="sm:w-40">
            <p className="c-mono text-[10px] uppercase tracking-[0.18em] text-c-muted">Pay</p>
            <p className="mt-1 text-sm font-medium text-c-ink">{role.pay}</p>
            <p className="text-xs text-c-muted">{role.payBasis}</p>
          </div>
          <LevelMeter rank={role.levelRank} label={role.levelLabel} />
          <span
            aria-hidden
            className="hidden size-9 items-center justify-center rounded-full border border-c-line bg-c-card text-c-muted transition-colors group-hover:border-[#7e67f2] group-hover:bg-[#9a88fc] group-hover:text-[color:#0b0a11] sm:flex"
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** How pay works on each track, said once beneath the list. */
export function PayNotes() {
  return (
    <div className="mt-5 grid gap-px overflow-hidden rounded-xl border border-c-line bg-c-line md:grid-cols-2">
      <div className="bg-c-card p-5 sm:p-6">
        <p className="c-mono text-[10px] uppercase tracking-[0.2em] text-c-violet">Pay · Engineering & consulting</p>
        <p className="mt-2 text-[15px] leading-relaxed text-c-muted">
          Pay for these three positions has not been set. It is agreed with each candidate and confirmed in writing before any offer. When a position
          opens as a vacancy, its good-faith pay range is published here.
        </p>
      </div>
      <div className="bg-c-card p-5 sm:p-6">
        <p className="c-mono text-[10px] uppercase tracking-[0.2em] text-c-violet">Pay · SDR Placement</p>
        <p className="mt-2 text-[15px] leading-relaxed text-c-muted">{SDR_PROGRAM.payNote}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Selection process
 * ------------------------------------------------------------------------- */

export function SelectionSteps({ position, className }: { position?: Position; className?: string }) {
  return (
    <ol aria-label="Selection process" className={cn('relative grid gap-0', className)}>
      {SELECTION_PROCESS.map((step, index) => (
        <li key={step.key} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 pb-7 last:pb-0">
          {index < SELECTION_PROCESS.length - 1 ? (
            <span aria-hidden className="absolute left-[1.375rem] top-11 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-[#9a88fc]/50 to-[#9a88fc]/10" />
          ) : null}
          <span className="c-mono relative flex size-11 items-center justify-center rounded-full border border-c-tint-line bg-c-page text-[12px] text-c-violet shadow-[0_0_0_4px_rgba(154,136,252,0.06)]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="pt-2">
            <p className="text-[17px] font-medium tracking-tight text-c-ink">
              {index === 0 && position && STATUS_META[position.status].accepts === 'expression_of_interest' ? 'Expression of interest' : step.label}
            </p>
            <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-c-muted">{step.detail(position)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
