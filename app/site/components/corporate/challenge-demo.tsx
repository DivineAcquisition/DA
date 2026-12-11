'use client';

import { Fragment, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookUser,
  Calculator,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  RotateCcw,
  RotateCw,
  SkipForward,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { Frame, MonoLabel, PlayPause, StateChip, controlButton, focusRing, onTabKeys, useInView, useStepper } from './parts';

/*
 * "The limitations of a business often exist between its systems." One
 * synthetic customer order crosses five systems, shown twice: disconnected
 * (manual hand-offs, re-keying, a dropped step) and coordinated (information,
 * decision, execution and feedback through one layer, with human approval).
 */

type SystemKey = 'email' | 'crm' | 'sheet' | 'accounting' | 'chat';

const SYSTEMS: Array<{ key: SystemKey; label: string; icon: LucideIcon }> = [
  { key: 'email', label: 'Email', icon: Mail },
  { key: 'crm', label: 'CRM', icon: BookUser },
  { key: 'sheet', label: 'Spreadsheet', icon: FileSpreadsheet },
  { key: 'accounting', label: 'Accounting', icon: Calculator },
  { key: 'chat', label: 'Team chat', icon: MessageSquare },
];

type Issue = 'warn' | 'bad';

/** Disconnected: each step lands on a system or on the hand-off after it. */
const DISCONNECTED: Array<{ text: string; system: number; link?: number; note: string; issue: Issue }> = [
  { text: 'A new order arrives in a shared inbox and waits for someone to notice it.', system: 0, note: 'Waiting · unassigned', issue: 'warn' },
  { text: 'Someone re-keys the order details into the CRM by hand.', system: 1, link: 0, note: 'Re-keyed', issue: 'warn' },
  { text: 'The order is copied into a tracking spreadsheet that drifts from the CRM.', system: 2, link: 1, note: 'Copy may be stale', issue: 'warn' },
  { text: 'Invoicing depends on someone remembering to start it. This time it is missed.', system: 3, link: 2, note: 'Dropped step', issue: 'bad' },
  { text: 'A teammate asks in chat who owns the order. Nobody is sure.', system: 4, link: 3, note: 'Owner unclear', issue: 'warn' },
];

type Phase = 'Information' | 'Decision' | 'Execution' | 'Feedback';
const PHASES: Phase[] = ['Information', 'Decision', 'Execution', 'Feedback'];

/** Coordinated: each step moves through the layer and touches named systems. */
const COORDINATED: Array<{ text: string; systems: SystemKey[]; phase: Phase; note: string }> = [
  { text: 'The order email is captured once and its details are extracted into a structured record.', systems: ['email'], phase: 'Information', note: 'Captured' },
  { text: 'The customer is matched to the CRM record, so context comes from the system of record.', systems: ['crm'], phase: 'Information', note: 'Matched' },
  { text: 'Non-standard payment terms are detected. The plan waits for a finance approver.', systems: [], phase: 'Decision', note: 'Awaiting approval' },
  { text: 'Once approved, the invoice is drafted in accounting and the tracker updates from the same record.', systems: ['accounting', 'sheet'], phase: 'Execution', note: 'Updated' },
  { text: 'The named owner is notified in team chat, and every action is recorded in the audit log.', systems: ['chat'], phase: 'Feedback', note: 'Notified' },
];

function SystemCard({
  label,
  icon: Icon,
  state,
  note,
  issue,
}: {
  label: string;
  icon: LucideIcon;
  state: 'idle' | 'active' | 'done';
  note?: string;
  issue?: Issue | 'good';
}) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-2 rounded-xl border bg-[#14121d] p-3 md:flex-1 transition-[border-color,box-shadow,opacity] duration-500',
        state === 'active'
          ? issue === 'bad'
            ? 'border-[#f87171]/55 shadow-[0_0_30px_-12px_rgba(248,113,113,0.7)]'
            : issue === 'warn'
              ? 'border-[#f0b45c]/55 shadow-[0_0_30px_-12px_rgba(240,180,92,0.7)]'
              : 'border-[#9a88fc]/60 shadow-[0_0_0_3px_rgba(90,35,252,0.14),0_0_30px_-12px_rgba(90,35,252,0.9)]'
          : state === 'done'
            ? 'border-[#9a88fc]/22'
            : 'border-[#9a88fc]/12 opacity-70',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#9a88fc]/20 bg-[#1b1728]">
          <Icon className="size-3.5 text-[#c3b6fe]" aria-hidden />
        </span>
        <span className="min-w-0 truncate text-[12.5px] font-medium text-white">{label}</span>
      </div>
      <div className="min-h-[20px]">
        {note && state !== 'idle' ? (
          <StateChip
            state={issue === 'bad' ? 'rejected' : issue === 'warn' ? 'exception' : issue === 'good' ? 'complete' : 'running'}
            label={note}
            wrap
          />
        ) : null}
      </div>
    </div>
  );
}

/** Broken hand-off between two systems: dashed, with a marker once reached. */
function BrokenLink({ issue, reached }: { issue?: Issue; reached: boolean }) {
  const Icon = issue === 'bad' ? XCircle : AlertTriangle;
  return (
    <div aria-hidden className="relative flex shrink-0 items-center justify-center self-center py-1 md:w-10 md:py-0 lg:w-14">
      <span className="h-6 border-l border-dashed border-[#9a88fc]/35 md:h-0 md:w-full md:border-t md:border-l-0" />
      {reached && issue ? (
        <span
          className={cn(
            'da-enter absolute flex size-5 items-center justify-center rounded-full bg-[#0f0d16] ring-1',
            issue === 'bad' ? 'text-[#f87171] ring-[#f87171]/50' : 'text-[#f0b45c] ring-[#f0b45c]/50',
          )}
        >
          <Icon className="size-3" />
        </span>
      ) : null}
    </div>
  );
}

function DisconnectedView({ step }: { step: number }) {
  return (
    <div className="flex min-w-0 flex-col md:flex-row md:items-stretch">
      {SYSTEMS.map((system, index) => {
        const event = DISCONNECTED.find((item) => item.system === index);
        const eventIndex = event ? DISCONNECTED.indexOf(event) : -1;
        const state = eventIndex === step ? 'active' : eventIndex < step ? 'done' : 'idle';
        const link = DISCONNECTED.find((item) => item.link === index);
        const linkIndex = link ? DISCONNECTED.indexOf(link) : -1;
        return (
          <Fragment key={system.key}>
            <SystemCard label={system.label} icon={system.icon} state={state} note={event?.note} issue={event?.issue} />
            {index < SYSTEMS.length - 1 ? <BrokenLink issue={link?.issue} reached={linkIndex <= step && linkIndex >= 0} /> : null}
          </Fragment>
        );
      })}
    </div>
  );
}

function CoordinatedView({ step }: { step: number }) {
  const current = COORDINATED[step];
  const touched = (key: SystemKey) => COORDINATED.findIndex((item) => item.systems.includes(key));
  const approved = step > 2;
  return (
    <div className="min-w-0">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5 md:gap-3">
        {SYSTEMS.map((system, index) => {
          const at = touched(system.key);
          const state = current.systems.includes(system.key) ? 'active' : at >= 0 && at < step ? 'done' : 'idle';
          return (
            <div key={system.key} className={cn('min-w-0', index === SYSTEMS.length - 1 && 'col-span-2 md:col-span-1')}>
              <SystemCard label={system.label} icon={system.icon} state={state} note={at >= 0 ? COORDINATED[at].note : undefined} issue="good" />
            </div>
          );
        })}
      </div>

      <div aria-hidden className="hidden grid-cols-5 gap-3 md:grid">
        {SYSTEMS.map((system) => {
          const lit = current.systems.includes(system.key);
          return (
            <div key={system.key} className="flex justify-center">
              <span className={cn('h-7 w-px transition-colors duration-500', lit ? 'bg-[#c3b6fe]' : 'bg-[#9a88fc]/30')} />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="flex justify-center md:hidden">
        <span className="h-5 w-px bg-[#9a88fc]/40" />
      </div>

      <div className="rounded-xl border border-[#9a88fc]/40 bg-[#5a23fc]/[0.08] p-3 shadow-[0_0_60px_-28px_rgba(90,35,252,0.9)] sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="da-mono text-[10.5px] tracking-[0.16em] text-[#d9d0ff] uppercase">Intelligent coordination layer</p>
          <div className="flex flex-wrap gap-1.5">
            <StateChip state={approved ? 'approved' : step === 2 ? 'awaiting' : 'queued'} label={approved ? 'Approved · finance' : step === 2 ? 'Awaiting approval' : 'Approval gate'} />
            <StateChip state="complete" label="Audit log on" />
          </div>
        </div>
        <ol className="mt-3 flex flex-wrap items-center gap-y-2" aria-label="Coordination loop">
          {PHASES.map((phase, index) => (
            <li key={phase} className="flex items-center">
              <span
                aria-current={phase === current.phase ? 'step' : undefined}
                className={cn(
                  'da-mono rounded-full border px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase transition-colors duration-500',
                  phase === current.phase ? 'border-[#9a88fc]/60 bg-[#5a23fc]/30 text-white' : 'border-[#9a88fc]/15 text-white/45',
                )}
              >
                {phase}
              </span>
              {index < PHASES.length - 1 ? (
                <ArrowRight aria-hidden className="mx-1 size-3 text-[#9a88fc]/60" />
              ) : (
                <RotateCw aria-hidden className="ml-1.5 size-3 text-[#9a88fc]/70" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ModeView({ mode }: { mode: 'disconnected' | 'coordinated' }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.25);
  const steps = mode === 'disconnected' ? DISCONNECTED : COORDINATED;
  const stepper = useStepper({ length: steps.length, interval: 2100, active: inView });
  const step = stepper.index;

  return (
    <div ref={ref} className="min-w-0">
      <div className="p-4 sm:p-5">{mode === 'disconnected' ? <DisconnectedView step={step} /> : <CoordinatedView step={step} />}</div>

      <div className="grid gap-4 border-t border-[#9a88fc]/12 bg-[#110f19] p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <ol className="min-w-0 space-y-1.5">
          {steps.map((item, index) => (
            <li
              key={item.text}
              aria-current={index === step ? 'step' : undefined}
              className={cn(
                'flex min-w-0 gap-3 text-[13px] leading-snug transition-colors duration-300',
                index === step ? 'text-white' : index < step ? 'text-white/55' : 'text-white/30',
              )}
            >
              <span className={cn('da-mono w-5 shrink-0 text-[10.5px] leading-[1.6]', index === step ? 'text-[#c3b6fe]' : 'text-white/30')}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">{item.text}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Walkthrough controls">
          {!stepper.reduced ? <PlayPause playing={stepper.wantsPlay} onToggle={stepper.toggle} subject="walkthrough" /> : null}
          <button type="button" onClick={stepper.next} disabled={step >= steps.length - 1} className={controlButton} aria-label="Next step">
            <SkipForward className="size-3" aria-hidden /> <span aria-hidden>Step</span>
          </button>
          <button type="button" onClick={stepper.replay} className={controlButton}>
            <RotateCcw className="size-3" aria-hidden /> Replay
          </button>
        </div>
      </div>
    </div>
  );
}

const MODES = [
  { key: 'disconnected', label: 'Disconnected' },
  { key: 'coordinated', label: 'Coordinated' },
] as const;

export function ChallengeDemo({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const base = useId();
  const mode = MODES[index].key;
  const select = (next: number) => {
    if (next === index) return;
    setIndex(next);
    track('challenge_toggle', { mode: MODES[next].key });
  };

  return (
    <div className={cn('min-w-0', className)}>
      <Frame
        title="One new customer order · five systems"
        controls={
          <div role="tablist" aria-label="Operating mode" className="flex rounded-lg border border-[#9a88fc]/25 bg-[#0f0d16] p-0.5">
            {MODES.map((item, i) => (
              <button
                key={item.key}
                id={`${base}-tab-${item.key}`}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-controls={`${base}-panel`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(event) => onTabKeys(event, i, MODES.length, select)}
                className={cn(
                  'da-mono rounded-md px-2.5 py-1.5 text-[10.5px] tracking-[0.1em] uppercase transition-colors',
                  focusRing,
                  i === index ? (item.key === 'disconnected' ? 'bg-[#f0b45c]/15 text-[#fcd9a4]' : 'bg-[#5a23fc]/35 text-white') : 'text-white/50 hover:text-white',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${mode}`} className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9a88fc]/12 px-4 py-2.5 sm:px-5">
            <MonoLabel>
              {mode === 'disconnected' ? 'Manual hand-offs between separate systems' : 'Information → decision → execution → feedback'}
            </MonoLabel>
          </div>
          <ModeView key={mode} mode={mode} />
        </div>
      </Frame>
    </div>
  );
}
