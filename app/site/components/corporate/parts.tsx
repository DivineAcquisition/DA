'use client';

import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  CheckCheck,
  CircleDashed,
  Flag,
  Loader2,
  Lock,
  Pause,
  Play,
  UserCheck,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import { usePrefersReducedMotion } from '../motion';

/*
 * Small shared pieces for the corporate visualizations: the window frame, the
 * synthetic-data badge, state chips, trace lists and a few hooks. Everything
 * in this folder runs on synthetic data and says so.
 */

export const SIM_LABEL = 'Illustrative simulation · synthetic data';

export const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c15]';

/** Geist Mono badge that marks every demonstration as synthetic. */
export function SimBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'da-mono inline-flex items-center gap-1.5 rounded-full border border-[#9a88fc]/25 bg-[#1c1828] px-2.5 py-1 text-[10px] leading-tight tracking-[0.06em] text-[#c3b6fe] uppercase sm:tracking-[0.12em]',
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[#9a88fc]" />
      {SIM_LABEL}
    </span>
  );
}

/** Mono label for small technical headings inside panels. */
export function MonoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase', className)}>{children}</p>;
}

/**
 * The shared window frame: three dots, a title, the synthetic-data badge and
 * an optional control (a pause button, a replay button).
 */
export function Frame({
  title,
  controls,
  children,
  className,
  badge = true,
  as: Tag = 'div',
  label,
}: {
  title: string;
  controls?: ReactNode;
  children: ReactNode;
  className?: string;
  badge?: boolean;
  as?: 'div' | 'section' | 'figure';
  label?: string;
}) {
  return (
    <Tag aria-label={label} className={cn('da-panel relative flex min-w-0 flex-col overflow-hidden rounded-2xl', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-[#9a88fc]/15 bg-[#120f1b] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="flex shrink-0 gap-1.5">
            <span className="size-2.5 rounded-full bg-white/12" />
            <span className="size-2.5 rounded-full bg-white/12" />
            <span className="size-2.5 rounded-full bg-[#9a88fc]/60" />
          </span>
          <span className="truncate text-[13px] font-medium text-white/85">{title}</span>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {badge ? <SimBadge /> : null}
          {controls}
        </div>
      </div>
      {children}
      <EdgeRing />
    </Tag>
  );
}

/** A 1px edge drawn above the panel's children, so section backgrounds never hide it. */
export function EdgeRing() {
  return <span aria-hidden className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] ring-1 ring-[#9a88fc]/18 ring-inset" />;
}

/* ------------------------------------------------------------------------ */
/* State chips                                                               */
/* ------------------------------------------------------------------------ */

export type ChipState =
  | 'queued'
  | 'running'
  | 'complete'
  | 'exception'
  | 'awaiting'
  | 'resolved'
  | 'skipped'
  | 'restricted'
  | 'flagged'
  | 'approved'
  | 'rejected'
  | 'passed'
  | 'permitted';

const CHIP: Record<ChipState, { label: string; className: string; icon: LucideIcon; spin?: boolean }> = {
  queued: { label: 'Queued', className: 'border-white/12 bg-white/[0.04] text-white/50', icon: CircleDashed },
  running: { label: 'Running', className: 'border-[#9a88fc]/35 bg-[#5a23fc]/15 text-[#d9d0ff]', icon: Loader2, spin: true },
  complete: { label: 'Complete', className: 'border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]', icon: Check },
  passed: { label: 'Passed', className: 'border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]', icon: Check },
  permitted: { label: 'Permitted', className: 'border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]', icon: Check },
  approved: { label: 'Approved', className: 'border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]', icon: UserCheck },
  resolved: { label: 'Resolved', className: 'border-[#52d6a4]/30 bg-[#52d6a4]/10 text-[#a7f3d0]', icon: CheckCheck },
  exception: { label: 'Exception', className: 'border-[#f0b45c]/35 bg-[#f0b45c]/10 text-[#fcd9a4]', icon: AlertTriangle },
  flagged: { label: 'Flagged', className: 'border-[#f0b45c]/35 bg-[#f0b45c]/10 text-[#fcd9a4]', icon: Flag },
  awaiting: { label: 'Awaiting approval', className: 'border-[#f0b45c]/35 bg-[#f0b45c]/10 text-[#fcd9a4]', icon: UserCheck },
  restricted: { label: 'Restricted', className: 'border-[#f87171]/35 bg-[#f87171]/10 text-[#fecaca]', icon: Lock },
  rejected: { label: 'Rejected', className: 'border-[#f87171]/35 bg-[#f87171]/10 text-[#fecaca]', icon: XCircle },
  skipped: { label: 'Not run', className: 'border-white/10 bg-transparent text-white/35', icon: Ban },
};

export function StateChip({
  state,
  label,
  className,
  wrap = false,
}: {
  state: ChipState;
  label?: string;
  className?: string;
  /** Let a long label wrap inside narrow cards instead of truncating. */
  wrap?: boolean;
}) {
  const chip = CHIP[state];
  const Icon = chip.icon;
  return (
    <span
      className={cn(
        'da-mono inline-flex max-w-full shrink-0 items-center gap-1 border px-2 py-0.5 text-[9.5px] leading-[1.4] tracking-[0.08em] uppercase',
        wrap ? 'items-start rounded-md' : 'rounded-full',
        chip.className,
        className,
      )}
    >
      <Icon className={cn('size-3 shrink-0', wrap && 'mt-px', chip.spin && 'animate-spin motion-reduce:animate-none')} aria-hidden />
      <span className={cn('min-w-0', wrap ? 'break-words' : 'truncate')}>{label ?? chip.label}</span>
    </span>
  );
}

/** A dot that carries the same state colours as the chips, for dense lists. */
export function StateDot({ state, className }: { state: ChipState; className?: string }) {
  const tone =
    state === 'complete' || state === 'passed' || state === 'approved' || state === 'resolved' || state === 'permitted'
      ? 'bg-[#52d6a4]'
      : state === 'running'
        ? 'bg-[#9a88fc] shadow-[0_0_10px_1px_rgba(154,136,252,0.7)]'
        : state === 'exception' || state === 'flagged' || state === 'awaiting'
          ? 'bg-[#f0b45c]'
          : state === 'restricted' || state === 'rejected'
            ? 'bg-[#f87171]'
            : 'bg-white/20';
  return <span aria-hidden className={cn('inline-block size-1.5 shrink-0 rounded-full', tone, className)} />;
}

/* ------------------------------------------------------------------------ */
/* Trace list                                                                */
/* ------------------------------------------------------------------------ */

export type TraceTone = 'info' | 'good' | 'warn' | 'bad' | 'human';

export type TraceItem = { id: string | number; at?: string; text: string; tone: TraceTone };

const TONE_TEXT: Record<TraceTone, string> = {
  info: 'text-white/70',
  good: 'text-[#a7f3d0]',
  warn: 'text-[#fcd9a4]',
  bad: 'text-[#fecaca]',
  human: 'text-[#d9d0ff]',
};

const TONE_MARK: Record<TraceTone, string> = {
  info: 'bg-white/25',
  good: 'bg-[#52d6a4]',
  warn: 'bg-[#f0b45c]',
  bad: 'bg-[#f87171]',
  human: 'bg-[#9a88fc]',
};

export function TraceList({ items, className, empty }: { items: TraceItem[]; className?: string; empty?: string }) {
  if (items.length === 0) {
    return <p className={cn('da-mono text-[11px] text-white/35', className)}>{empty ?? 'No events yet.'}</p>;
  }
  return (
    <ol className={cn('space-y-1.5', className)}>
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 items-baseline gap-2.5 text-[12px] leading-snug">
          {item.at ? <span className="da-mono shrink-0 text-[10.5px] text-white/35 tabular-nums">{item.at}</span> : null}
          <span aria-hidden className={cn('relative top-[-1px] size-1.5 shrink-0 rounded-full', TONE_MARK[item.tone])} />
          <span className={cn('min-w-0 break-words', TONE_TEXT[item.tone])}>{item.text}</span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------------ */
/* Controls                                                                  */
/* ------------------------------------------------------------------------ */

export const controlButton = cn(
  'da-mono inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#9a88fc]/25 bg-[#1c1828] px-2.5 text-[10.5px] tracking-[0.1em] text-white/80 uppercase transition-colors hover:border-[#9a88fc]/45 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#9a88fc]/25',
  focusRing,
);

/** Pause / play for an auto-advancing animation (WCAG 2.2.2). */
export function PlayPause({
  playing,
  onToggle,
  subject = 'animation',
  className,
}: {
  playing: boolean;
  onToggle: () => void;
  subject?: string;
  className?: string;
}) {
  return (
    <button type="button" onClick={onToggle} className={cn(controlButton, className)} aria-label={playing ? `Pause ${subject}` : `Play ${subject}`}>
      {playing ? <Pause className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
      <span aria-hidden>{playing ? 'Pause' : 'Play'}</span>
    </button>
  );
}

/** Three-step confidence meter; the level is spoken, not just drawn. */
export function ConfidenceMeter({ level }: { level: 'high' | 'medium' | 'low' }) {
  const filled = level === 'high' ? 3 : level === 'medium' ? 2 : 1;
  const tone = level === 'high' ? 'bg-[#52d6a4]' : level === 'medium' ? 'bg-[#9a88fc]' : 'bg-[#f0b45c]';
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('h-2.5 w-1 rounded-full', i < filled ? tone : 'bg-white/12')} />
        ))}
      </span>
      <span className="da-mono text-[9.5px] tracking-[0.08em] text-white/45 uppercase">
        <span className="sr-only">Confidence: </span>
        {level}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* Keyboard                                                                  */
/* ------------------------------------------------------------------------ */

/** Arrow keys, Home and End move between tabs, as the WAI-ARIA tabs pattern expects. */
export function onTabKeys(event: KeyboardEvent<HTMLElement>, index: number, count: number, select: (next: number) => void) {
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next: number | null = null;
  if (event.key in keys) next = (index + keys[event.key] + count) % count;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = count - 1;
  if (next === null) return;
  event.preventDefault();
  select(next);
  const list = event.currentTarget.closest('[role="tablist"]');
  list?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
}

/* ------------------------------------------------------------------------ */
/* Hooks                                                                     */
/* ------------------------------------------------------------------------ */

/** True while the element is on screen; used to pause animations off screen. */
export function useInView(ref: RefObject<Element | null>, threshold = 0.15) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => setInView(entries.some((entry) => entry.isIntersecting)), { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

type StepperState = { index: number; playing: boolean; touched: boolean };

/**
 * A step counter that advances on a timer while `active` (on screen) and
 * playing. With reduced motion it never autoplays and shows `still` until the
 * visitor steps through by hand.
 */
export function useStepper({
  length,
  interval,
  active,
  loop = false,
  still = loop ? 0 : length - 1,
  autoplay = true,
}: {
  length: number;
  interval: number;
  active: boolean;
  loop?: boolean;
  still?: number;
  autoplay?: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<StepperState>({ index: 0, playing: autoplay, touched: false });
  const running = state.playing && active && !reduced;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        const next = current.index + 1;
        if (next >= length) {
          return loop ? { ...current, index: 0 } : { ...current, playing: false };
        }
        const finished = !loop && next >= length - 1;
        return { ...current, index: next, playing: finished ? false : current.playing };
      });
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, length, loop, running]);

  const index = reduced && !state.touched ? still : state.index;

  const select = useCallback((next: number) => setState({ index: next, playing: false, touched: true }), []);
  const toggle = useCallback(
    () =>
      setState((current) => {
        // Playing again from the end of a one-shot sequence starts it over.
        const atEnd = !loop && current.index >= length - 1;
        return { index: !current.playing && atEnd ? 0 : current.index, playing: !current.playing, touched: true };
      }),
    [length, loop],
  );
  const replay = useCallback(() => setState({ index: 0, playing: !reduced, touched: true }), [reduced]);
  const next = useCallback(
    () =>
      setState((current) => ({
        index: loop ? (current.index + 1) % length : Math.min(current.index + 1, length - 1),
        playing: false,
        touched: true,
      })),
    [length, loop],
  );

  return { index, playing: running, wantsPlay: state.playing && !reduced, reduced, select, toggle, replay, next };
}
