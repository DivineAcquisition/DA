'use client';

import { useRef, type ReactNode } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, GraduationCap, Mail, Send, UserCheck } from 'lucide-react';
import { Beams, useBeamPaths, useCycle } from '@/components/agentic/agentic';
import { cn } from '@/lib/utils';
import { isSalesOperatorRole } from '@/lib/careers/roles';
import { StepBadge } from './careers-ui';

/*
 * Motion pieces for the Sales Operator placement page (/hiring/sdr-placement).
 * They show what really happens to a placement application: a person reads it
 * in the Applicants inbox, and advancing it opens an operator file, enrolls the
 * hire in the Academy, and sends the invite. Motion holds still under reduced
 * motion. The careers positions use the selection process in sections.tsx.
 */

const TRACK = 'rgba(154, 136, 252, 0.2)';

/** A live green dot: the role is open. */
export function HiringNow({ className, label = 'Hiring' }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300', className)}>
      <span aria-hidden className="live-pulse size-1.5 rounded-full bg-emerald-500" />
      {label}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * After you apply: Vistrial's step cards, one stage "in progress" at a time
 * ------------------------------------------------------------------------- */

type Step = { key: string; label: string; detail: string; icon: typeof Send };

const OPERATOR_PATH: Step[] = [
  { key: 'apply', label: 'Apply', detail: 'Send the form on the role page.', icon: Send },
  { key: 'review', label: 'Read by a person', detail: 'Every application is read.', icon: UserCheck },
  { key: 'invite', label: 'Invite and account', detail: 'Your login and your operator file.', icon: Mail },
  { key: 'academy', label: 'Onboarding and Academy', detail: 'Training before any live work.', icon: GraduationCap },
  { key: 'placed', label: 'Placed on a client', detail: 'Your seat, your shift, your EOD.', icon: CheckCircle2 },
];

const GENERAL_PATH: Step[] = [
  { key: 'apply', label: 'Apply', detail: 'Send the form on the role page.', icon: Send },
  { key: 'review', label: 'Read by a person', detail: 'Every application is read.', icon: UserCheck },
  { key: 'talk', label: 'A conversation', detail: 'With the person you would work with.', icon: CalendarClock },
  { key: 'offer', label: 'Offer and start', detail: 'Clear terms, then onboarding.', icon: CheckCircle2 },
];

export function ApplicantPath({ roleSlug, className }: { roleSlug: string; className?: string }) {
  const steps = isSalesOperatorRole(roleSlug) ? OPERATOR_PATH : GENERAL_PATH;
  const current = useCycle(steps.length, 2400);
  const cols = steps.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4';
  return (
    <ol aria-label="What happens after you apply" className={cn('grid gap-3 sm:grid-cols-2', cols, className)}>
      {steps.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'running' : 'queued';
        return (
          <li
            key={step.key}
            className={cn(
              'relative flex flex-col rounded-xl border bg-c-card p-5 transition-shadow duration-500',
              state === 'running' ? 'border-c-tint-line shadow-[0_0_48px_-20px_rgba(154,136,252,0.9)]' : 'border-c-line shadow-[0_16px_40px_-24px_rgba(0,0,0,0.7)]',
            )}
          >
            {state === 'running' ? <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-14 rounded-t-xl bg-gradient-to-b from-[#9a88fc]/15 to-transparent" /> : null}
            <span className="relative flex size-11 items-center justify-center rounded-lg border border-c-line bg-c-soft">
              <step.icon className="size-5 text-[#7e67f2]" aria-hidden />
            </span>
            <span className="relative mt-4 flex items-center justify-between gap-2 border-t border-c-line pt-3">
              <span className="rounded-full border border-c-line px-1.5 text-[11px] tabular-nums text-c-muted">{String(index + 1).padStart(2, '0')}</span>
              <StepBadge state={state} />
            </span>
            <span className="relative mt-3 text-lg font-medium tracking-tight text-c-ink">{step.label}</span>
            <span className="relative mt-1 text-sm leading-relaxed text-c-muted">{step.detail}</span>
            {index < steps.length - 1 ? (
              <ArrowRight aria-hidden className="absolute -right-[13px] top-1/2 z-10 hidden size-4 -translate-y-1/2 text-[#7e67f2] lg:block" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Draws beams between the [data-step] children of a row, left to right. Wrap a
 * step list in it to join its cards with the travelling light.
 */
export function BeamRow({ count, id, children, className }: { count: number; id: string; children: ReactNode; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pairs = Array.from({ length: Math.max(0, count - 1) }, (_, index) => ({ from: `[data-step="${index}"]`, to: `[data-step="${index + 1}"]` }));
  const paths = useBeamPaths(containerRef, pairs);
  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <Beams paths={paths} id={id} track={TRACK} />
      {children}
    </div>
  );
}

/** The live state of a submitting application. */
export function SubmittingLine({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="live-pulse size-2 rounded-full bg-[#5140a9]" />
      <span className="live-shimmer-text">{children}</span>
    </span>
  );
}
