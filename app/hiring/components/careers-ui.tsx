import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Menu } from 'lucide-react';
import Logo from '@/app/components/Logo';
import { BlurFade } from '@/components/ui/blur-fade';
import { BorderBeam } from '@/components/ui/border-beam';
import { cn } from '@/lib/utils';
import { interDisplay } from '@/app/workspace/(staff)/components/fonts';
import { STATUS_META, type RecruitmentStatus } from '@/lib/careers/positions';
import { imageCredit, type CareerImage } from '@/lib/careers/imagery';
import { geistMono } from './fonts';
import { CareersMotion } from './motion';
import '@/components/agentic/agentic.css';
import '../careers.css';

/*
 * The careers site's primitives, in the company site's dark palette (app/site):
 * Inter Display for editorial type, Geist Mono for technical labels, lavender
 * hairlines, restrained violet glows and a faint technical grid. Server-safe:
 * interactive pieces live in their own client modules (faq.tsx,
 * architecture.tsx, ApplicationForm.tsx).
 */

export * from './tokens';
import { btnPrimary, btnSm, eyebrow, gutter, lead, sectionTitle, shell } from './tokens';

/** The page: Inter Display, Geist Mono, and the brand tokens the kit reads. */
export function CareersShell({ children }: { children: ReactNode }) {
  return (
    <div className={cn('careers min-h-screen overflow-x-clip bg-c-page text-c-ink antialiased', interDisplay.variable, geistMono.variable)}>
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-c-elevated px-4 py-2 text-sm text-c-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <CareersMotion>{children}</CareersMotion>
    </div>
  );
}

const NAV = [
  { href: '/hiring#philosophy', label: 'Philosophy' },
  { href: '/hiring#architecture', label: 'How we work' },
  { href: '/hiring#opportunities', label: 'Opportunities' },
  { href: '/hiring#process', label: 'Selection' },
  { href: '/hiring#faq', label: 'FAQ' },
];

/** Logo left, the nav in a hairline pill, one action right. Sticky. */
export function CareersHeader({ action }: { action?: { href: string; label: string } }) {
  const cta = action ?? { href: '/hiring#opportunities', label: 'Explore opportunities' };
  return (
    <header className={cn('sticky top-0 z-50 border-b border-c-line bg-c-page/85 backdrop-blur-md', gutter)}>
      <div className={cn(shell, 'flex h-[4.25rem] items-center justify-between gap-4')}>
        <Link href="/hiring" aria-label="Divine Acquisition careers" className="flex shrink-0 items-center gap-2.5 rounded-md">
          <Logo className="h-[22px] w-auto sm:h-[24px]" />
          <span className="c-mono hidden rounded-md border border-c-tint-line bg-c-tint px-1.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-c-violet sm:block">
            Careers
          </span>
        </Link>
        <nav aria-label="Careers" className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-[10px] border border-c-line bg-c-soft/60 p-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="rounded-md px-3 py-1.5 text-sm font-medium text-c-muted transition-colors hover:bg-c-tint hover:text-c-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href={cta.href} className={cn(btnPrimary, btnSm, 'hidden lg:inline-flex')}>
          {cta.label}
        </Link>
        <details className="relative shrink-0 lg:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-c-line bg-c-soft text-c-ink [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Open menu</span>
            <Menu className="size-4" aria-hidden />
          </summary>
          <div className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-c-line bg-c-elevated p-3 shadow-xl">
            <Link href={cta.href} className={cn(btnPrimary, btnSm, 'w-full')}>
              {cta.label}
            </Link>
            <ul className="mt-2 grid">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block rounded-md px-2.5 py-2 text-sm font-medium text-c-muted hover:bg-c-soft hover:text-c-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </header>
  );
}

const FOOTER = [
  {
    heading: 'Careers',
    links: [
      { href: '/hiring#opportunities', label: 'Opportunities' },
      { href: '/hiring#philosophy', label: 'Philosophy' },
      { href: '/hiring#process', label: 'Selection process' },
      { href: '/hiring#faq', label: 'FAQ' },
    ],
  },
  {
    heading: 'Positions',
    links: [
      { href: '/hiring/ai-solutions-consultant', label: 'AI Solutions Consultant' },
      { href: '/hiring/applied-ai-engineer', label: 'Applied AI Engineer' },
      { href: '/hiring/full-stack-engineer', label: 'Full-Stack Software Engineer' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { href: 'https://divineacquisition.io', label: 'Divine Acquisition' },
      { href: 'https://divineacquisition.io/philosophy', label: 'Our philosophy' },
      { href: 'https://acq.divineacquisition.io/privacy', label: 'Privacy' },
      { href: '/hiring/credits', label: 'Image credits' },
    ],
  },
];

export function CareersFooter() {
  return (
    <footer className={cn('border-t border-c-line bg-c-soft', gutter)}>
      <div className={cn(shell, 'grid gap-10 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)]')}>
        <div>
          <Logo className="h-[24px] w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-c-muted">
            Custom AI engineering, implementation and enterprise value creation. We seek thinkers who build.
          </p>
          <p className="c-mono mt-5 text-[11px] uppercase tracking-[0.2em] text-c-violet">Devotion · Innovation · Value · Exclusivity</p>
        </div>
        {FOOTER.map((column) => (
          <div key={column.heading}>
            <p className="c-mono text-[11px] uppercase tracking-[0.18em] text-c-ink">{column.heading}</p>
            <ul className="mt-4 grid gap-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-c-muted transition-colors hover:text-c-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className={cn(shell, 'border-t border-c-line py-6 text-xs text-c-muted')}>© {new Date().getFullYear()} Divine Acquisition. All rights reserved.</p>
    </footer>
  );
}

/** A landing section: hairline on top, generous rhythm, fade-in on scroll. */
export function Section({
  id,
  eyebrow: label,
  index,
  headline,
  lead: intro,
  children,
  align = 'start',
  className,
}: {
  id?: string;
  eyebrow?: string;
  /** A section number shown beside the eyebrow, e.g. "02". */
  index?: string;
  headline: string;
  lead?: string;
  children: ReactNode;
  align?: 'start' | 'center';
  className?: string;
}) {
  const centered = align === 'center';
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn(gutter, 'relative scroll-mt-24 border-t border-c-line py-20 sm:py-28', className)}>
      <BlurFade inView offset={12} blur="2px" duration={0.55} className={cn(shell, 'relative')}>
        {label ? (
          <p className={cn(eyebrow, 'mb-4 flex items-center gap-3', centered && 'justify-center')}>
            {index ? <span className="text-c-muted">{index}</span> : null}
            {index ? <span aria-hidden className="h-px w-8 bg-c-tint-line" /> : null}
            {label}
          </p>
        ) : null}
        <h2 id={id ? `${id}-title` : undefined} className={cn(sectionTitle, centered && 'mx-auto text-center')}>
          {headline}
        </h2>
        {intro ? <p className={cn(lead, 'mt-5', centered && 'mx-auto text-center')}>{intro}</p> : null}
        <div className="mt-12">{children}</div>
      </BlurFade>
    </section>
  );
}

/** A framed surface. Glow adds the violet wash and a beam travelling the edge. */
export function GlowFrame({ children, className, glow = true, beamDelay = 0 }: { children: ReactNode; className?: string; glow?: boolean; beamDelay?: number }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-c-line bg-c-card p-5 sm:p-6',
        glow ? 'shadow-[0_0_72px_-28px_rgba(154,136,252,0.7)]' : 'shadow-[0_24px_50px_-28px_rgba(0,0,0,0.85)]',
        className,
      )}
    >
      {glow ? (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#9a88fc]/15 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
            <BorderBeam delay={beamDelay} duration={9} size={110} borderWidth={1} colorFrom="#9A88FC" colorTo="#C3B6FE" />
          </div>
        </>
      ) : null}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Window chrome for a product frame. */
export function FrameDots({ label }: { label?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <span className="flex gap-1.5" aria-hidden>
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-[#7e67f2]" />
      </span>
      {label ? <span className="rounded-full border border-c-line bg-c-soft px-2 py-0.5 text-[11px] text-c-muted">{label}</span> : null}
    </div>
  );
}

/** A status badge in the step cards: done, running, or queued. */
export function StepBadge({ state }: { state: 'done' | 'running' | 'queued' | 'you' }) {
  const look = {
    done: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    running: 'border-c-tint-line bg-c-tint text-c-violet',
    queued: 'border-c-line bg-c-card text-c-muted',
    you: 'border-c-tint-line bg-c-tint text-c-violet',
  }[state];
  const label = { done: 'Done', running: 'In progress', queued: 'Next', you: 'Start here' }[state];
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium', look)}>
      {state === 'running' ? <span aria-hidden className="size-1.5 rounded-full bg-[#7e67f2] live-pulse" /> : null}
      {label}
    </span>
  );
}

/**
 * A position's recruitment status. Only an open vacancy gets the live green
 * indicator; a Talent Network position says so plainly, and paused or closed
 * positions read as quiet.
 */
export function StatusBadge({ status, className }: { status: RecruitmentStatus; className?: string }) {
  const meta = STATUS_META[status];
  if (meta.tone === 'live') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300', className)}>
        <span aria-hidden className="live-pulse size-1.5 rounded-full bg-emerald-400" />
        {meta.label}
      </span>
    );
  }
  if (meta.tone === 'network') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-c-tint-line bg-c-tint px-2.5 py-1 text-[11px] font-medium text-c-violet', className)}>
        <span aria-hidden className="size-1.5 rounded-full border border-c-violet" />
        {meta.label}
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-c-line bg-c-soft px-2.5 py-1 text-[11px] font-medium text-c-muted', className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-white/30" />
      {meta.label}
    </span>
  );
}

/**
 * A museum plate: the line work on the dark page, a figure number, a caption
 * and the credit. The image is decorative line art with real alt text.
 */
export function Plate({
  image,
  figure,
  className,
  sizes = '(min-width: 1024px) 40vw, 90vw',
  priority = false,
  showCredit = true,
}: {
  image: CareerImage;
  figure: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  showCredit?: boolean;
}) {
  return (
    <figure className={cn('relative', className)}>
      <div className="relative">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} priority={priority} className="h-auto w-full select-none" />
      </div>
      <figcaption className="mt-4 border-t border-c-line pt-3">
        <p className="c-mono text-[10px] uppercase tracking-[0.2em] text-c-violet">{figure}</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-c-muted">{image.caption}</p>
        {showCredit ? <p className="mt-1 text-[11px] leading-relaxed text-white/35">{imageCredit(image)}</p> : null}
      </figcaption>
    </figure>
  );
}
