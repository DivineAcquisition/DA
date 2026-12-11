'use client';

import { useCallback, useEffect, useId, useReducer, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Pause, Play, RotateCcw, SkipForward, UserCheck } from 'lucide-react';

import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { usePrefersReducedMotion } from '../motion';
import { Frame, MonoLabel, StateChip, TraceList, controlButton, focusRing, useInView, type ChipState, type TraceTone } from './parts';

/*
 * A small, deterministic run engine for the demonstrations. Steps have a
 * label, an expandable explanation and a duration; a step can raise an
 * exception or wait for a human decision. Timestamps are synthetic: each is
 * the sum of the step durations so far, so every run reads the same.
 */

export type DemoApproval = {
  /** Who decides, e.g. "Accounts payable reviewer". */
  actor: string;
  prompt: string;
  detail: string;
  approveLabel: string;
  rejectLabel: string;
  approveTrace: string;
  /** The recorded alternative path when the decision is a rejection. */
  rejectTrace: string;
};

export type DemoStep = {
  id: string;
  label: string;
  /** Expandable explanation of what happens in this step. */
  detail: string;
  /** Milliseconds the step stays active during a run; also the synthetic clock. */
  duration: number;
  /** Trace line written when the step completes. */
  trace: string;
  /** The step completes with an exception that a later human step resolves. */
  exception?: { trace: string };
  /** The step waits for a human decision. */
  approval?: DemoApproval;
};

export type RunStatus = 'idle' | 'running' | 'paused' | 'awaiting_approval' | 'complete';
export type StepStatus = 'queued' | 'active' | 'complete' | 'exception' | 'resolved' | 'skipped';
export type Decision = 'approved' | 'rejected';
export type TraceEntry = { id: number; at: number; text: string; tone: TraceTone };

export type EngineState = {
  status: RunStatus;
  /** Whether the run advances on its own (`auto`) or one step at a time. */
  mode: 'auto' | 'manual';
  /** Index of the active step; -1 before a run, steps.length after it. */
  current: number;
  statuses: StepStatus[];
  clock: number;
  log: TraceEntry[];
  decisions: Record<string, Decision>;
  outcome: Decision | null;
};

type Steps = readonly DemoStep[];

type Action =
  | { type: 'run'; steps: Steps; instant: boolean }
  | { type: 'pause' }
  | { type: 'reset'; count: number }
  | { type: 'tick'; steps: Steps }
  | { type: 'step'; steps: Steps }
  | { type: 'decide'; steps: Steps; decision: Decision; instant: boolean };

function initial(count: number): EngineState {
  return {
    status: 'idle',
    mode: 'auto',
    current: -1,
    statuses: Array.from({ length: count }, () => 'queued' as StepStatus),
    clock: 0,
    log: [],
    decisions: {},
    outcome: null,
  };
}

function push(state: EngineState, text: string, tone: TraceTone, at = state.clock): TraceEntry[] {
  return [...state.log, { id: state.log.length, at, text, tone }];
}

function activate(state: EngineState, steps: Steps, index: number): EngineState {
  if (index >= steps.length) {
    const rejected = Object.values(state.decisions).includes('rejected');
    const decided = Object.keys(state.decisions).length > 0;
    return {
      ...state,
      current: steps.length,
      status: 'complete',
      outcome: decided ? (rejected ? 'rejected' : 'approved') : null,
      log: push(state, 'Run complete · trace retained for audit', 'good'),
    };
  }
  const statuses = [...state.statuses];
  statuses[index] = 'active';
  const step = steps[index];
  if (step.approval) {
    return {
      ...state,
      current: index,
      statuses,
      status: 'awaiting_approval',
      log: push(state, `Awaiting decision · ${step.approval.actor}`, 'human'),
    };
  }
  return { ...state, current: index, statuses, status: state.mode === 'auto' ? 'running' : 'paused' };
}

function start(steps: Steps, mode: EngineState['mode']): EngineState {
  const fresh = { ...initial(steps.length), mode };
  return activate({ ...fresh, log: [{ id: 0, at: 0, text: 'Run started', tone: 'info' }] }, steps, 0);
}

function advance(state: EngineState, steps: Steps): EngineState {
  const step = steps[state.current];
  if (!step || step.approval) return state;
  const clock = state.clock + step.duration;
  const statuses = [...state.statuses];
  let log: TraceEntry[];
  if (step.exception) {
    statuses[state.current] = 'exception';
    log = push(state, step.exception.trace, 'warn', clock);
  } else {
    statuses[state.current] = 'complete';
    log = push(state, step.trace, 'info', clock);
  }
  return activate({ ...state, statuses, clock, log }, steps, state.current + 1);
}

/** Reduced motion: run straight through to the next decision or the end. */
function runInstant(state: EngineState, steps: Steps): EngineState {
  let next = state;
  for (let guard = 0; next.status === 'running' && guard < steps.length + 1; guard += 1) next = advance(next, steps);
  return next;
}

function reducer(state: EngineState, action: Action): EngineState {
  switch (action.type) {
    case 'run': {
      let next: EngineState;
      if (state.status === 'idle' || state.status === 'complete') next = start(action.steps, 'auto');
      else if (state.status === 'paused') next = { ...state, mode: 'auto', status: 'running' };
      else if (state.status === 'awaiting_approval') next = { ...state, mode: 'auto' };
      else return state;
      return action.instant ? runInstant(next, action.steps) : next;
    }
    case 'pause':
      if (state.status === 'running') return { ...state, mode: 'manual', status: 'paused' };
      if (state.status === 'awaiting_approval') return { ...state, mode: 'manual' };
      return state;
    case 'reset':
      return initial(action.count);
    case 'tick':
      return state.status === 'running' ? advance(state, action.steps) : state;
    case 'step':
      if (state.status === 'idle' || state.status === 'complete') return start(action.steps, 'manual');
      if (state.status === 'running' || state.status === 'paused') return advance({ ...state, mode: 'manual' }, action.steps);
      return state;
    case 'decide': {
      if (state.status !== 'awaiting_approval') return state;
      const step = action.steps[state.current];
      if (!step?.approval) return state;
      const clock = state.clock + step.duration;
      const decisions = { ...state.decisions, [step.id]: action.decision };
      if (action.decision === 'approved') {
        const statuses = state.statuses.map((s, i) => (i === state.current ? 'complete' : s === 'exception' ? 'resolved' : s));
        const decided = { ...state, statuses, clock, decisions, log: push(state, step.approval.approveTrace, 'human', clock) };
        const next = activate(decided, action.steps, state.current + 1);
        return action.instant && next.mode === 'auto' ? runInstant(next, action.steps) : next;
      }
      const statuses = state.statuses.map((s, i) => (i === state.current ? 'complete' : i > state.current ? 'skipped' : s));
      const closed = { ...state, statuses, clock, decisions, log: push(state, step.approval.rejectTrace, 'bad', clock) };
      return {
        ...closed,
        status: 'complete',
        current: action.steps.length,
        outcome: 'rejected',
        log: push(closed, 'Run closed · alternative path recorded', 'info', clock),
      };
    }
  }
}

/** `+00:02.4` from synthetic milliseconds. */
export function formatClock(ms: number) {
  const total = Math.max(0, ms) / 1000;
  const minutes = Math.floor(total / 60);
  const seconds = total - minutes * 60;
  return `+${String(minutes).padStart(2, '0')}:${seconds.toFixed(1).padStart(4, '0')}`;
}

function describe(state: EngineState, steps: Steps): string {
  const step = steps[state.current];
  const position = step ? `step ${state.current + 1} of ${steps.length}` : '';
  switch (state.status) {
    case 'idle':
      return '';
    case 'running':
      return step ? `Running ${position}: ${step.label}.` : '';
    case 'paused':
      return step ? `Paused at ${position}: ${step.label}.` : '';
    case 'awaiting_approval': {
      const flagged = state.statuses.includes('exception') ? 'Exception flagged. ' : '';
      return step?.approval ? `${flagged}Awaiting human decision: ${step.approval.prompt}` : '';
    }
    case 'complete':
      return state.outcome === 'rejected' ? 'Run closed. The rejection and alternative path were recorded.' : 'Run complete.';
  }
}

export type DemoEngine = ReturnType<typeof useDemoEngine>;

/** The run state for one demonstration plus its controls, with analytics. */
export function useDemoEngine({ id, steps, active }: { id: string; steps: Steps; active: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [state, dispatch] = useReducer(reducer, steps.length, initial);
  const { status, current, outcome } = state;

  // Advance the active step when its time is up, only while on screen.
  useEffect(() => {
    if (status !== 'running' || !active) return;
    const step = steps[current];
    if (!step || step.approval) return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick', steps }), step.duration);
    return () => window.clearTimeout(timer);
  }, [active, current, status, steps]);

  useEffect(() => {
    if (status === 'complete') track('demo_complete', { demo: id, outcome: outcome ?? 'complete' });
  }, [id, outcome, status]);

  const run = useCallback(() => {
    track('demo_run', { demo: id });
    dispatch({ type: 'run', steps, instant: reduced });
  }, [id, reduced, steps]);
  const pause = useCallback(() => {
    track('demo_pause', { demo: id });
    dispatch({ type: 'pause' });
  }, [id]);
  const reset = useCallback(() => {
    track('demo_reset', { demo: id });
    dispatch({ type: 'reset', count: steps.length });
  }, [id, steps.length]);
  const step = useCallback(() => {
    const target = status === 'idle' || status === 'complete' ? 0 : current + 1;
    track('demo_step', { demo: id, step: steps[target]?.id ?? 'complete' });
    dispatch({ type: 'step', steps });
  }, [current, id, status, steps]);
  const decide = useCallback(
    (decision: Decision) => {
      track('demo_approval', { demo: id, decision });
      dispatch({ type: 'decide', steps, decision, instant: reduced });
    },
    [id, reduced, steps],
  );

  return { id, steps, state, reduced, run, pause, reset, step, decide, announcement: describe(state, steps) };
}

/* ------------------------------------------------------------------------ */
/* Helpers for visuals                                                       */
/* ------------------------------------------------------------------------ */

/** True once the step has started (active, finished, or flagged). */
export function reached(state: EngineState, index: number) {
  const s = state.statuses[index];
  return s !== undefined && s !== 'queued' && s !== 'skipped';
}

/** True once the step has finished, with or without an exception. */
export function finished(state: EngineState, index: number) {
  const s = state.statuses[index];
  return s === 'complete' || s === 'exception' || s === 'resolved';
}

export function chipFor(status: StepStatus): ChipState {
  if (status === 'active') return 'running';
  return status;
}

/* ------------------------------------------------------------------------ */
/* Presentational pieces                                                     */
/* ------------------------------------------------------------------------ */

const STATUS_CHIP: Record<RunStatus, { state: ChipState; label: string }> = {
  idle: { state: 'queued', label: 'Ready' },
  running: { state: 'running', label: 'Running' },
  paused: { state: 'queued', label: 'Paused' },
  awaiting_approval: { state: 'awaiting', label: 'Awaiting approval' },
  complete: { state: 'complete', label: 'Complete' },
};

export function DemoControls({ engine }: { engine: DemoEngine }) {
  const { state, steps } = engine;
  const running = state.status === 'running';
  const runLabel = state.status === 'paused' ? 'Resume' : state.status === 'complete' ? 'Run again' : 'Run';
  const status = state.status === 'complete' && state.outcome === 'rejected' ? { state: 'rejected' as ChipState, label: 'Closed · alternative path' } : STATUS_CHIP[state.status];
  const progress = state.status === 'idle' ? 0 : Math.min(state.current + (state.status === 'complete' ? 0 : 1), steps.length);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9a88fc]/12 bg-[#110f19] px-4 py-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Simulation controls">
        {running ? (
          <button type="button" onClick={engine.pause} className={controlButton}>
            <Pause className="size-3" aria-hidden /> Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={engine.run}
            disabled={state.status === 'awaiting_approval' && state.mode === 'auto'}
            className={cn(controlButton, 'border-[#9a88fc]/50 bg-[#5a23fc]/25 text-white hover:bg-[#5a23fc]/35')}
          >
            <Play className="size-3" aria-hidden /> {runLabel}
          </button>
        )}
        <button
          type="button"
          onClick={engine.step}
          disabled={state.status === 'awaiting_approval' || running}
          className={controlButton}
          aria-label="Advance one step"
        >
          <SkipForward className="size-3" aria-hidden /> <span aria-hidden>Step</span>
        </button>
        <button type="button" onClick={engine.reset} disabled={state.status === 'idle'} className={controlButton}>
          <RotateCcw className="size-3" aria-hidden /> Reset
        </button>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="da-mono text-[10.5px] text-white/40 tabular-nums">
          {String(progress).padStart(2, '0')}/{String(steps.length).padStart(2, '0')}
        </span>
        <StateChip state={status.state} label={status.label} />
      </div>
    </div>
  );
}

export function StepList({ engine, className }: { engine: DemoEngine; className?: string }) {
  const { state, steps } = engine;
  const [open, setOpen] = useState<string | null>(null);
  const base = useId();

  return (
    <ol className={cn('space-y-1', className)}>
      {steps.map((step, index) => {
        const status = state.statuses[index];
        const expanded = open === step.id;
        const decision = state.decisions[step.id];
        const chip: ChipState = decision ? (decision === 'approved' ? 'approved' : 'rejected') : status === 'active' && step.approval ? 'awaiting' : chipFor(status);
        return (
          <li
            key={step.id}
            aria-current={status === 'active' ? 'step' : undefined}
            className={cn(
              'rounded-lg border transition-colors duration-300',
              status === 'active' ? 'border-[#9a88fc]/45 bg-[#5a23fc]/[0.1]' : status === 'exception' ? 'border-[#f0b45c]/30 bg-[#f0b45c]/[0.05]' : 'border-transparent',
            )}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${base}-${step.id}`}
              onClick={() => setOpen(expanded ? null : step.id)}
              className={cn('flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left', focusRing)}
            >
              <span className={cn('da-mono w-5 shrink-0 text-[10.5px]', status === 'queued' || status === 'skipped' ? 'text-white/30' : 'text-[#9a88fc]')}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={cn('min-w-0 flex-1 truncate text-[13px]', status === 'queued' || status === 'skipped' ? 'text-white/50' : 'text-white/90')}>
                {step.label}
              </span>
              <StateChip state={chip} className="hidden sm:inline-flex" />
              <span className="sr-only">, {chip}</span>
              <ChevronDown aria-hidden className={cn('size-3.5 shrink-0 text-white/35 transition-transform', expanded && 'rotate-180')} />
            </button>
            <div id={`${base}-${step.id}`} hidden={!expanded} className="px-2.5 pb-2.5 pl-[42px]">
              <StateChip state={chip} className="mb-1.5 sm:hidden" />
              <p className="text-[12.5px] leading-relaxed text-white/55">{step.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function TraceLog({ engine, className }: { engine: DemoEngine; className?: string }) {
  const listRef = useRef<HTMLDivElement>(null);
  const count = engine.state.log.length;
  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [count]);
  return (
    <div className={cn('rounded-xl border border-[#9a88fc]/12 bg-[#0f0d16]', className)}>
      <div className="flex items-center justify-between border-b border-[#9a88fc]/10 px-3 py-2">
        <MonoLabel>Execution trace</MonoLabel>
        <span className="da-mono text-[10px] text-white/30">T = run start</span>
      </div>
      <div ref={listRef} className="max-h-44 overflow-y-auto px-3 py-2.5" tabIndex={0} role="region" aria-label="Execution trace">
        <TraceList
          items={engine.state.log.map((entry) => ({ id: entry.id, at: formatClock(entry.at), text: entry.text, tone: entry.tone }))}
          empty="Press Run or Step to start the simulation."
        />
      </div>
    </div>
  );
}

export function ApprovalPanel({ engine }: { engine: DemoEngine }) {
  const { state, steps } = engine;
  const step = steps[state.current];
  if (state.status !== 'awaiting_approval' || !step?.approval) return null;
  const { approval } = step;
  const exception = state.statuses.includes('exception');
  return (
    <div className="da-enter border-b border-[#f0b45c]/25 bg-[#f0b45c]/[0.06] px-4 py-3.5" role="group" aria-label="Human decision required">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#f0b45c]/15 ring-1 ring-[#f0b45c]/40">
            <UserCheck className="size-3.5 text-[#f0b45c]" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="da-mono text-[10px] tracking-[0.14em] text-[#fcd9a4] uppercase">
              {exception ? 'Exception · human review' : 'Human approval'} · {approval.actor}
            </p>
            <p className="mt-1 text-[14px] font-medium text-white">{approval.prompt}</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/55">{approval.detail}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => engine.decide('approved')}
            className={cn(controlButton, 'border-[#52d6a4]/45 bg-[#52d6a4]/15 text-[#d1fae5] hover:border-[#52d6a4]/70')}
          >
            {approval.approveLabel}
          </button>
          <button
            type="button"
            onClick={() => engine.decide('rejected')}
            className={cn(controlButton, 'border-[#f87171]/35 bg-transparent text-[#fecaca] hover:border-[#f87171]/60')}
          >
            {approval.rejectLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * The shared demonstration layout: frame, controls, the human-decision panel,
 * the scenario visual, the step list and the execution trace.
 */
export function DemoShell({
  title,
  engine,
  children,
  label,
}: {
  title: string;
  engine: DemoEngine;
  children: ReactNode;
  label: string;
}) {
  return (
    <Frame title={title} as="section" label={label}>
      <DemoControls engine={engine} />
      <ApprovalPanel engine={engine} />
      <p className="sr-only" role="status" aria-live="polite">
        {engine.announcement}
      </p>
      <div className="grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="min-w-0">{children}</div>
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <MonoLabel className="mb-1.5 px-2.5">Steps · select for detail</MonoLabel>
            <StepList engine={engine} />
          </div>
          <TraceLog engine={engine} />
        </div>
      </div>
    </Frame>
  );
}

/** Hook + ref pair so each demo pauses its timers while off screen. */
export function useDemoVisibility() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.1);
  return { ref, inView };
}
