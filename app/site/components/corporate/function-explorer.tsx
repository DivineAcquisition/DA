'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CircleDashed, FileText, RotateCcw, UserRound } from 'lucide-react';

import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { usePrefersReducedMotion } from '../motion';
import { FUNCTIONS, type FunctionKey } from './data';
import { MonoLabel, SimBadge, StateChip, controlButton, focusRing, onTabKeys, useInView, useStepper, type ChipState } from './parts';

/*
 * Business functions as tabs. Each panel shows the function's summary, the
 * problems leaders recognize, illustrative applications and a small visual
 * that plays once (under five seconds) and can be replayed.
 */

type Mini = { steps: number; render: (step: number) => ReactNode; caption: string };

function Pill({ children, active, done }: { children: ReactNode; active: boolean; done: boolean }) {
  return (
    <span
      className={cn(
        'da-mono inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] tracking-[0.08em] whitespace-nowrap uppercase transition-colors duration-500',
        active ? 'border-[#9a88fc]/60 bg-[#5a23fc]/30 text-white' : done ? 'border-[#9a88fc]/25 bg-[#1c1828] text-white/70' : 'border-[#9a88fc]/12 text-white/35',
      )}
    >
      {done ? <Check className="size-2.5 text-[#52d6a4]" aria-hidden /> : null}
      {children}
    </span>
  );
}

const REVENUE_STAGES = [
  { name: 'Lead', note: 'Inbound inquiry · Acme Holdings' },
  { name: 'Qualify', note: 'Fit criteria matched · budget owner identified' },
  { name: 'Route', note: 'Routed to the regional account owner' },
  { name: 'Proposal', note: 'Proposal draft prepared · awaiting owner review' },
];

const DOCS = [
  { name: 'Purchase order PO-7713', ok: true },
  { name: 'Delivery note DN-5520', ok: true },
  { name: 'Service agreement SA-0931', ok: false },
  { name: 'Invoice INV-20418', ok: true },
];

const ONBOARDING = [
  'Accounts requested · manager approved',
  'Equipment ordered',
  'Policy acknowledgements sent',
  'First-week schedule shared',
  'Mentor introduced',
];

const THREAD: Array<{ who: 'customer' | 'system' | 'team'; text: string; state?: ChipState; label?: string }> = [
  { who: 'customer', text: 'Can we move our delivery to next Tuesday?' },
  { who: 'system', text: 'Order and carrier schedule checked · Tuesday slot available', state: 'complete', label: 'Context' },
  { who: 'system', text: 'Reply drafted with the new delivery window', state: 'awaiting', label: 'For review' },
  { who: 'team', text: 'Confirmed. Your delivery is moved to Tuesday, 9:00–12:00.', state: 'approved', label: 'Sent by service team' },
];

const BRIEF_SOURCES = ['Finance summary', 'Pipeline report', 'Service queue', 'Project tracker'];
const BRIEF_SECTIONS = [
  { title: 'Highlights', text: 'Two projects moved to delivery this week.', cite: '[2][4]' },
  { title: 'Risks', text: 'Service backlog rising in one region.', cite: '[3]' },
  { title: 'Decisions needed', text: 'Approve hiring plan for the delivery team.', cite: '[1][4]' },
];

const MINIS: Record<FunctionKey, Mini> = {
  revenue: {
    steps: REVENUE_STAGES.length,
    caption: 'An inquiry is qualified, routed and prepared for a proposal, with the owner reviewing the draft.',
    render: (step) => (
      <div className="space-y-3">
        <ol className="flex flex-wrap items-center gap-y-2">
          {REVENUE_STAGES.map((stage, index) => (
            <li key={stage.name} className="flex items-center">
              <Pill active={index === step} done={index < step}>
                {stage.name}
              </Pill>
              {index < REVENUE_STAGES.length - 1 ? <ArrowRight aria-hidden className={cn('mx-1 size-3', index < step ? 'text-[#9a88fc]' : 'text-white/20')} /> : null}
            </li>
          ))}
        </ol>
        <div key={step} className="da-enter rounded-xl border border-[#9a88fc]/35 bg-[#5a23fc]/[0.08] p-3">
          <p className="text-[12.5px] font-medium text-white">Acme Holdings · inbound</p>
          <p className="mt-1 text-[12px] text-[#c3b6fe]">{REVENUE_STAGES[step].note}</p>
        </div>
      </div>
    ),
  },
  operations: {
    steps: DOCS.length + 1,
    caption: 'Documents are processed as they arrive; the one with a missing signature is routed to a reviewer.',
    render: (step) => (
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <ul className="space-y-1.5">
          {DOCS.map((doc, index) => {
            const state: ChipState = index < step ? (doc.ok ? 'complete' : 'exception') : index === step ? 'running' : 'queued';
            return (
              <li key={doc.name} className="flex min-w-0 items-center gap-2 rounded-lg bg-[#15131f] px-2.5 py-1.5">
                <FileText className="size-3.5 shrink-0 text-[#9a88fc]" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-white/75">{doc.name}</span>
                <StateChip state={state} label={state === 'complete' ? 'Processed' : undefined} />
              </li>
            );
          })}
        </ul>
        <div className="rounded-xl border border-[#f0b45c]/25 bg-[#f0b45c]/[0.05] p-2.5">
          <MonoLabel className="text-[#fcd9a4]/80">Exception queue</MonoLabel>
          {step > 2 ? (
            <div className="da-enter mt-2">
              <p className="text-[11.5px] text-white/80">SA-0931 · signature missing</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-white/50">
                <UserRound className="size-3" aria-hidden /> Assigned to contracts reviewer
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[11.5px] text-white/35">Empty</p>
          )}
        </div>
      </div>
    ),
  },
  workforce: {
    steps: ONBOARDING.length + 1,
    caption: 'An onboarding checklist progresses step by step, with access granted only after manager approval.',
    render: (step) => (
      <div className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12.5px] font-medium text-white">New starter · Operations analyst</p>
          <span className="da-mono text-[10px] text-white/40 tabular-nums">
            {Math.min(step, ONBOARDING.length)}/{ONBOARDING.length}
          </span>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {ONBOARDING.map((item, index) => (
            <li key={item} className="flex min-w-0 items-center gap-2 text-[12px]">
              {index < step ? (
                <Check className="size-3.5 shrink-0 text-[#52d6a4]" aria-hidden />
              ) : (
                <CircleDashed className={cn('size-3.5 shrink-0', index === step ? 'text-[#c3b6fe]' : 'text-white/25')} aria-hidden />
              )}
              <span className={cn('min-w-0 truncate', index < step ? 'text-white/80' : index === step ? 'text-white' : 'text-white/35')}>{item}</span>
              <span className="sr-only">{index < step ? ', done' : ', pending'}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  customer: {
    steps: THREAD.length,
    caption: 'A customer request is checked against the order, a reply is drafted, and the service team sends it.',
    render: (step) => (
      <ol className="space-y-2">
        {THREAD.slice(0, step + 1).map((message) => (
          <li key={message.text} className={cn('da-enter flex', message.who === 'customer' ? 'justify-start' : 'justify-end')}>
            <div
              className={cn(
                'max-w-[88%] rounded-xl border px-3 py-2',
                message.who === 'customer' ? 'border-[#9a88fc]/15 bg-[#1c1828]' : message.who === 'team' ? 'border-[#52d6a4]/25 bg-[#52d6a4]/[0.06]' : 'border-[#9a88fc]/25 bg-[#15131f]',
              )}
            >
              <p className="da-mono text-[9.5px] tracking-[0.1em] text-white/40 uppercase">
                {message.who === 'customer' ? 'Customer · portal' : message.who === 'team' ? 'Service team' : 'Coordination'}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-white/85">{message.text}</p>
              {message.state ? <StateChip state={message.state} label={message.label} className="mt-1.5" /> : null}
            </div>
          </li>
        ))}
      </ol>
    ),
  },
  organizational: {
    steps: BRIEF_SECTIONS.length + 1,
    caption: 'A weekly executive brief assembles from permitted sources, with each statement citing where it came from.',
    render: (step) => (
      <div className="space-y-2.5">
        <ul className="flex flex-wrap gap-1.5">
          {BRIEF_SOURCES.map((source, index) => (
            <li key={source} className="da-mono rounded-md border border-[#9a88fc]/20 bg-[#1c1828] px-2 py-0.5 text-[10px] text-white/60">
              [{index + 1}] {source}
            </li>
          ))}
        </ul>
        <div className="rounded-xl border border-[#9a88fc]/25 bg-[#110f19] p-3">
          <p className="text-[12.5px] font-medium text-white">Weekly operating brief</p>
          <ul className="mt-2 space-y-2">
            {BRIEF_SECTIONS.map((section, index) => (
              <li key={section.title} className="min-w-0">
                <p className="da-mono text-[9.5px] tracking-[0.12em] text-[#c3b6fe]/80 uppercase">{section.title}</p>
                {index < step ? (
                  <p className="da-enter text-[12px] text-white/80">
                    {section.text} <span className="da-mono text-[10px] text-[#9a88fc]">{section.cite}</span>
                  </p>
                ) : (
                  <span aria-hidden className={cn('mt-1 block h-2 w-3/4 rounded-full', index === step ? 'da-skeleton' : 'bg-white/8')} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  },
};

function MiniVisual({ fn }: { fn: FunctionKey }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.3);
  const mini = MINIS[fn];
  const stepper = useStepper({ length: mini.steps, interval: 900, active: inView });
  return (
    <div ref={ref} className="flex h-full min-w-0 flex-col rounded-2xl border border-[#9a88fc]/15 bg-[#0f0d16] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SimBadge />
        <button type="button" onClick={stepper.replay} className={controlButton} aria-label="Replay illustration">
          <RotateCcw className="size-3" aria-hidden /> <span aria-hidden>Replay</span>
        </button>
      </div>
      <p className="sr-only">{mini.caption}</p>
      <div className="min-w-0 flex-1">{mini.render(stepper.index)}</div>
    </div>
  );
}

export function FunctionExplorer({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const base = useId();
  const reduced = usePrefersReducedMotion();
  const current = FUNCTIONS[index];
  const select = (next: number) => {
    setIndex(next);
    track('function_view', { fn: FUNCTIONS[next].key });
  };

  return (
    <div className={cn('grid min-w-0 gap-4 lg:grid-cols-[250px_minmax(0,1fr)]', className)}>
      <div
        role="tablist"
        aria-label="Business functions"
        className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {FUNCTIONS.map((fn, i) => (
          <button
            key={fn.key}
            id={`${base}-tab-${fn.key}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => onTabKeys(event, i, FUNCTIONS.length, select)}
            className={cn(
              'flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] font-medium whitespace-nowrap transition-colors lg:w-full lg:whitespace-normal',
              focusRing,
              i === index
                ? 'border-[#9a88fc]/45 bg-[#1e1930] text-white shadow-[0_0_40px_-18px_rgba(154,136,252,0.9)]'
                : 'border-[#9a88fc]/12 bg-[#13111b] text-white/60 hover:border-[#9a88fc]/30 hover:text-white',
            )}
          >
            <span className="da-mono text-[11px] text-[#9a88fc]">0{i + 1}</span>
            {fn.label}
          </button>
        ))}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${current.key}`}
        tabIndex={0}
        className={cn('da-panel-violet relative min-w-0 overflow-hidden rounded-[22px] p-5 sm:p-7', focusRing)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.key}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: [0.2, 0.7, 0.2, 1] }}
            className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
          >
            <div className="min-w-0">
              <p className="da-mono text-[11px] tracking-[0.18em] text-[#c3b6fe]/80 uppercase">{current.label}</p>
              <p className="da-display mt-2 text-xl leading-snug font-semibold text-white sm:text-[1.4rem]">{current.summary}</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
                <div>
                  <MonoLabel className="mb-2">Recognizable problems</MonoLabel>
                  <ul className="space-y-1.5">
                    {current.problems.map((problem) => (
                      <li key={problem} className="flex gap-2 text-[13.5px] leading-snug text-white/70">
                        <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-[#f0b45c]/80" />
                        {problem}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <MonoLabel className="mb-2">Illustrative applications</MonoLabel>
                  <ul className="flex flex-wrap gap-1.5">
                    {current.applications.map((app) => (
                      <li key={app} className="rounded-lg border border-[#9a88fc]/20 bg-[#15121f] px-2.5 py-1.5 text-[12.5px] text-white/85">
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <MiniVisual fn={current.key} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
