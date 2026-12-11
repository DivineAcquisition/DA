'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  BookUser,
  Boxes,
  Check,
  Database,
  FileSearch,
  FileText,
  GitBranch,
  Lock,
  Mail,
  MessageSquareQuote,
  PenLine,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { useInViewOnce } from '../motion';
import type { CapabilityKey } from './data';
import { Frame, MonoLabel, PlayPause, StateChip, StateDot, controlButton, useInView, useStepper, type ChipState } from './parts';

/*
 * One visual per capability, in one language: the same frame, palette and
 * synthetic-data badge. Applications is interactive; agents and
 * infrastructure loop gently with a pause control; intelligence plays once
 * and can be replayed.
 */

function CapabilityFrame({
  kind,
  title,
  controls,
  children,
  frameRef,
  label,
}: {
  kind: CapabilityKey;
  title: string;
  controls?: ReactNode;
  children: ReactNode;
  frameRef: RefObject<HTMLDivElement | null>;
  label: string;
}) {
  const seen = useInViewOnce(frameRef, 0.4);
  useEffect(() => {
    if (seen) track('capability_view', { capability: kind });
  }, [kind, seen]);
  return (
    <div ref={frameRef} className="min-w-0">
      <Frame title={title} controls={controls} as="figure" label={label} className="lg:min-h-[430px]">
        <div className="min-w-0 flex-1 p-4 sm:p-5">{children}</div>
      </Frame>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Applications: records, workflow status and an assistant suggestion       */
/* ------------------------------------------------------------------------ */

type Row = { id: string; account: string; stage: string; state: ChipState; owner: string };

const ROWS: Row[] = [
  { id: 'REQ-1041', account: 'Account 0418', stage: 'Approved', state: 'complete', owner: 'MS' },
  { id: 'REQ-1042', account: 'Account 2217', stage: 'In review', state: 'running', owner: 'JR' },
  { id: 'REQ-1043', account: 'Account 3150', stage: 'Intake', state: 'flagged', owner: 'AK' },
];

const FLOW = ['Intake', 'Review', 'Approved', 'Fulfilled'];

function ApplicationsVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState<'open' | 'accepted' | 'dismissed'>('open');

  return (
    <CapabilityFrame kind="applications" title="Operations workspace" frameRef={ref} label="Illustrative application interface with synthetic records">
      <div className="flex h-full min-w-0 flex-col gap-3">
        <div>
          <MonoLabel className="mb-1.5">Workflow · REQ-1043</MonoLabel>
          <ol className="flex flex-wrap items-center gap-1.5">
            {FLOW.map((stage, index) => (
              <li
                key={stage}
                aria-current={index === 0 ? 'step' : undefined}
                className={cn(
                  'da-mono rounded-full border px-2.5 py-1 text-[10px] tracking-[0.08em] uppercase',
                  index === 0 ? 'border-[#9a88fc]/55 bg-[#5a23fc]/25 text-white' : 'border-[#9a88fc]/12 text-white/40',
                )}
              >
                {stage}
              </li>
            ))}
          </ol>
        </div>

        <div className="min-w-0 overflow-x-auto rounded-xl border border-[#9a88fc]/12 bg-[#110f19]">
          <table className="w-full min-w-[280px] text-left text-[12px]">
            <caption className="sr-only">Synthetic request records</caption>
            <thead>
              <tr className="da-mono border-b border-[#9a88fc]/10 text-[9.5px] tracking-[0.12em] text-white/40 uppercase">
                <th scope="col" className="px-3 py-2 font-normal">Request</th>
                <th scope="col" className="px-3 py-2 font-normal">Account</th>
                <th scope="col" className="px-3 py-2 font-normal">Stage</th>
                <th scope="col" className="hidden px-3 py-2 font-normal sm:table-cell">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9a88fc]/8">
              {ROWS.map((row) => {
                const updated = row.id === 'REQ-1043' && choice === 'accepted';
                return (
                  <tr key={row.id} className={cn(row.id === 'REQ-1043' && choice === 'open' && 'bg-[#f0b45c]/[0.05]')}>
                    <td className="da-mono px-3 py-2 text-[11px] whitespace-nowrap text-white/80">{row.id}</td>
                    <td className="max-w-[140px] truncate px-3 py-2 text-white/70">{row.account}</td>
                    <td className="px-3 py-2">
                      <StateChip state={updated ? 'awaiting' : row.state} label={updated ? 'Info draft' : row.stage} />
                    </td>
                    <td className="hidden px-3 py-2 sm:table-cell">
                      <span className="flex size-5 items-center justify-center rounded-full bg-white/10 text-[9px] text-white/70">{row.owner}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-auto rounded-xl border border-[#9a88fc]/30 bg-[#5a23fc]/[0.07] p-3" role="group" aria-label="Assistant suggestion">
          <div className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-[#c3b6fe]" aria-hidden />
            <MonoLabel className="text-[#c3b6fe]/80">Assistant suggestion</MonoLabel>
          </div>
          <div aria-live="polite">
            {choice === 'open' ? (
              <>
                <p className="mt-1.5 text-[12.5px] leading-snug text-white/85">
                  REQ-1043 is missing a cost center. Draft a request to the submitter for your review?
                </p>
                <p className="da-mono mt-1 text-[10px] text-white/40">Based on: intake rules · request history</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setChoice('accepted')}
                    className={cn(controlButton, 'border-[#9a88fc]/50 bg-[#5a23fc]/30 text-white hover:bg-[#5a23fc]/40')}
                  >
                    <Check className="size-3" aria-hidden /> Accept
                  </button>
                  <button type="button" onClick={() => setChoice('dismissed')} className={controlButton}>
                    Dismiss
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] leading-snug text-white/75">
                  {choice === 'accepted' ? 'Draft prepared for your review. Nothing has been sent.' : 'Suggestion dismissed. No action taken.'}
                </p>
                <button type="button" onClick={() => setChoice('open')} className={controlButton}>
                  <RotateCcw className="size-3" aria-hidden /> Undo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </CapabilityFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Agents: a coordinator delegating to three specialized agents              */
/* ------------------------------------------------------------------------ */

const AGENTS: Array<{ name: string; icon: LucideIcon; tool: string }> = [
  { name: 'Research', icon: FileSearch, tool: 'Records · read' },
  { name: 'Drafting', icon: PenLine, tool: 'Templates' },
  { name: 'Review', icon: ShieldCheck, tool: 'Policy library' },
];

const AGENT_PHASES = [
  'Objective received · scope set',
  'Tasks delegated to 3 agents',
  'Research → Drafting · records shared',
  'Review → Drafting · one claim needs a source',
  'Plan paused · awaiting human approval',
  'Approved · evaluation recorded',
];

function agentState(phase: number, index: number): ChipState {
  if (phase < 1) return 'queued';
  if (phase >= 4) return 'complete';
  if (phase === 3 && index === 0) return 'complete';
  return 'running';
}

function AgentsVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.25);
  const stepper = useStepper({ length: AGENT_PHASES.length, interval: 1900, active: inView, loop: true, still: 4 });
  const phase = stepper.index;

  return (
    <CapabilityFrame
      kind="agents"
      title="Agent orchestration"
      frameRef={ref}
      label="Illustrative orchestration of specialized agents with a human approval gate"
      controls={!stepper.reduced ? <PlayPause playing={stepper.wantsPlay} onToggle={stepper.toggle} subject="agent animation" /> : null}
    >
      <div className="flex h-full min-w-0 flex-col gap-3">
        <div className="rounded-xl border border-[#9a88fc]/35 bg-[#15131f] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <GitBranch className="size-3.5 shrink-0 text-[#c3b6fe]" aria-hidden />
              <span className="truncate text-[12.5px] font-medium text-white">Coordinator</span>
            </span>
            <span className="da-mono text-[10px] text-white/35 tabular-nums">
              {String(phase + 1).padStart(2, '0')}/{String(AGENT_PHASES.length).padStart(2, '0')}
            </span>
          </div>
          <p key={phase} className="da-enter mt-1.5 truncate text-[12px] text-white/70">
            {AGENT_PHASES[phase]}
          </p>
        </div>

        <div aria-hidden className="relative hidden h-3 sm:block">
          <span className="absolute inset-x-[16.6%] top-0 h-px bg-[#9a88fc]/30" />
          {[16.6, 50, 83.4].map((left) => (
            <span key={left} className={cn('absolute top-0 h-3 w-px', phase >= 1 ? 'bg-[#9a88fc]/70' : 'bg-[#9a88fc]/25')} style={{ left: `${left}%` }} />
          ))}
        </div>

        <ul className="grid gap-2 sm:grid-cols-3">
          {AGENTS.map((agent, index) => {
            const Icon = agent.icon;
            const state = agentState(phase, index);
            return (
              <li
                key={agent.name}
                className={cn(
                  'flex min-w-0 items-center gap-2 rounded-xl border p-2.5 transition-colors duration-500 sm:flex-col sm:items-start',
                  state === 'running' ? 'border-[#9a88fc]/45 bg-[#5a23fc]/[0.08]' : 'border-[#9a88fc]/12 bg-[#13111b]',
                )}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <Icon className="size-3.5 shrink-0 text-[#c3b6fe]" aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-medium text-white">{agent.name} agent</span>
                    <span className="da-mono block truncate text-[9.5px] text-white/40">{agent.tool}</span>
                  </span>
                </span>
                <StateChip state={state} />
              </li>
            );
          })}
        </ul>

        <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
            <MonoLabel>Approval gate</MonoLabel>
            <div className="mt-2">
              <StateChip state={phase === 4 ? 'awaiting' : phase === 5 ? 'approved' : 'queued'} label={phase < 4 ? 'Not reached' : undefined} />
            </div>
            <p className="mt-2 text-[11.5px] leading-snug text-white/50">Publishing waits for an accountable person.</p>
          </div>
          <div className="min-w-0 rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
            <MonoLabel>Evaluation</MonoLabel>
            <ul className="mt-2 space-y-1.5">
              {[
                { label: 'Sources cited', flag: false },
                { label: 'Policy rules', flag: false },
                { label: 'Open question', flag: true },
              ].map((check) => {
                const state: ChipState = phase < 5 ? 'queued' : check.flag ? 'flagged' : 'passed';
                return (
                  <li key={check.label} className="flex min-w-0 items-center gap-2">
                    <StateDot state={state} />
                    <span className="min-w-0 flex-1 truncate text-[11.5px] text-white/65">{check.label}</span>
                    <span className="da-mono text-[9.5px] tracking-[0.08em] text-white/40 uppercase">{phase < 5 ? 'Pending' : check.flag ? 'Flagged' : 'Passed'}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </CapabilityFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Infrastructure: existing tools linked through one layer                   */
/* ------------------------------------------------------------------------ */

type ToolKey = 'crm' | 'erp' | 'docs' | 'email' | 'warehouse';

const TOOLS: Record<ToolKey, { label: string; icon: LucideIcon }> = {
  crm: { label: 'CRM', icon: BookUser },
  erp: { label: 'ERP', icon: Boxes },
  docs: { label: 'Document store', icon: FileText },
  email: { label: 'Email', icon: Mail },
  warehouse: { label: 'Data warehouse', icon: Warehouse },
};

const FLOWS: Array<{ text: string; tools: ToolKey[] }> = [
  { text: 'Order confirmed · ERP → CRM', tools: ['erp', 'crm'] },
  { text: 'Signed contract indexed · Document store', tools: ['docs', 'crm'] },
  { text: 'Reply drafted for review · Email', tools: ['email', 'crm'] },
  { text: 'Daily summary refreshed · Data warehouse', tools: ['warehouse', 'erp'] },
];

/** A vertical connector; the beam runs toward the layer when animating. */
function Wire({ lit, animate, upward = false }: { lit: boolean; animate: boolean; upward?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 2 40" preserveAspectRatio="none" className="mx-auto block h-7 w-2 overflow-visible">
      <line x1="1" y1="0" x2="1" y2="40" stroke={lit ? 'rgba(195,182,254,0.55)' : 'rgba(154,136,252,0.2)'} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {lit && animate ? (
        <path
          d={upward ? 'M1 40 V0' : 'M1 0 V40'}
          pathLength={100}
          fill="none"
          stroke="#c3b6fe"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="da-beam"
        />
      ) : null}
    </svg>
  );
}

function ToolChip({ tool, lit }: { tool: ToolKey; lit: boolean }) {
  const { label, icon: Icon } = TOOLS[tool];
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-[border-color,box-shadow] duration-500',
        lit ? 'border-[#9a88fc]/55 bg-[#5a23fc]/[0.08] shadow-[0_0_28px_-12px_rgba(90,35,252,0.9)]' : 'border-[#9a88fc]/15 bg-[#14121d]',
      )}
    >
      <Icon className="size-4 text-[#c3b6fe]" aria-hidden />
      <span className="w-full text-[11px] leading-tight break-words text-white/80">{label}</span>
    </div>
  );
}

function InfrastructureVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.25);
  const stepper = useStepper({ length: FLOWS.length, interval: 2400, active: inView, loop: true, still: 0 });
  const flow = FLOWS[stepper.index];
  const lit = (tool: ToolKey) => flow.tools.includes(tool);
  const animate = stepper.playing;
  const top: ToolKey[] = ['crm', 'erp', 'docs'];
  const bottom: ToolKey[] = ['email', 'warehouse'];

  return (
    <CapabilityFrame
      kind="infrastructure"
      title="Integration architecture"
      frameRef={ref}
      label="Illustrative integration architecture linking existing business tools through one layer"
      controls={!stepper.reduced ? <PlayPause playing={stepper.wantsPlay} onToggle={stepper.toggle} subject="integration animation" /> : null}
    >
      <div className="flex h-full min-w-0 flex-col justify-center">
        <MonoLabel className="mb-2">Existing systems</MonoLabel>
        <div className="grid grid-cols-3 gap-2">
          {top.map((tool) => (
            <div key={tool} className="min-w-0">
              <ToolChip tool={tool} lit={lit(tool)} />
              <Wire lit={lit(tool)} animate={animate} />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[#9a88fc]/45 bg-[#100e18] p-3 shadow-[0_0_60px_-26px_rgba(90,35,252,0.95)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="da-mono text-[10.5px] tracking-[0.14em] text-[#d9d0ff] uppercase">Integration & intelligence layer</p>
            <span className="da-mono text-[10px] text-white/35 tabular-nums">
              {String(stepper.index + 1).padStart(2, '0')}/{String(FLOWS.length).padStart(2, '0')}
            </span>
          </div>
          <p key={stepper.index} className="da-enter mt-2 truncate text-[12.5px] text-white/85">
            {flow.text}
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {['Shared data model', 'Permission checks', 'Audit log', 'Retry & recovery'].map((item) => (
              <li key={item} className="da-mono rounded-md border border-[#9a88fc]/15 bg-[#1c1828] px-2 py-0.5 text-[9.5px] tracking-[0.06em] text-white/55 uppercase">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-2 px-[16.6%]">
          {bottom.map((tool) => (
            <div key={tool} className="min-w-0">
              <Wire lit={lit(tool)} animate={animate} upward />
              <ToolChip tool={tool} lit={lit(tool)} />
            </div>
          ))}
        </div>
      </div>
    </CapabilityFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Intelligence: permission-aware retrieval, evaluation, cited finding       */
/* ------------------------------------------------------------------------ */

const SOURCES: Array<{ name: string; note: string; restricted?: boolean; cite?: number; icon: LucideIcon }> = [
  { name: 'Contract repository', note: '3 agreements matched', cite: 1, icon: FileText },
  { name: 'Supplier correspondence', note: '2 messages matched', cite: 2, icon: Mail },
  { name: 'Finance ledger', note: 'Not permitted for this user', restricted: true, icon: Database },
];

function IntelligenceVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.35);
  const stepper = useStepper({ length: 5, interval: 1250, active: inView });
  const stage = stepper.index;

  return (
    <CapabilityFrame
      kind="intelligence"
      title="Organizational knowledge"
      frameRef={ref}
      label="Illustrative permission-aware question answering with cited sources"
      controls={
        <button type="button" onClick={stepper.replay} className={controlButton} aria-label="Replay the question">
          <RotateCcw className="size-3" aria-hidden /> <span aria-hidden>Replay</span>
        </button>
      }
    >
      <div className="grid h-full min-w-0 gap-3 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="rounded-xl border border-[#9a88fc]/25 bg-[#15131f] p-3">
            <MonoLabel className="flex items-center gap-1.5">
              <MessageSquareQuote className="size-3" aria-hidden /> Question · operations manager
            </MonoLabel>
            <p className="mt-1.5 text-[12.5px] leading-snug text-white/85">Which supplier agreements renew this quarter, and what changed in their terms?</p>
          </div>
          <div className="min-w-0 rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
            <MonoLabel className="mb-2">Permission-aware retrieval</MonoLabel>
            <ul className="space-y-2">
              {SOURCES.map((source) => {
                const Icon = source.icon;
                const state: ChipState = stage < 1 ? 'queued' : stage === 1 ? 'running' : source.restricted ? 'restricted' : 'permitted';
                const status = stage < 1 ? 'Waiting' : stage === 1 ? 'Checking access…' : source.restricted ? `Restricted · ${source.note}` : `Permitted · ${source.note}`;
                return (
                  <li key={source.name} className="flex min-w-0 items-start gap-2">
                    {source.restricted && stage >= 2 ? (
                      <Lock className="mt-0.5 size-3.5 shrink-0 text-[#f87171]" aria-hidden />
                    ) : (
                      <Icon className="mt-0.5 size-3.5 shrink-0 text-[#9a88fc]" aria-hidden />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] leading-snug text-white/80">{source.name}</span>
                      <span
                        className={cn(
                          'mt-0.5 flex items-center gap-1.5 text-[10.5px] leading-snug',
                          state === 'restricted' ? 'text-[#fecaca]' : state === 'permitted' ? 'text-[#a7f3d0]/80' : 'text-white/40',
                        )}
                      >
                        <StateDot state={state} />
                        {status}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
            <MonoLabel className="mb-2">Evaluation</MonoLabel>
            <ul className="space-y-1.5">
              {['Dates agree across sources', 'Change in terms is cited', 'Restricted source excluded'].map((check) => {
                const state: ChipState = stage < 3 ? 'queued' : stage === 3 ? 'running' : 'passed';
                return (
                  <li key={check} className="flex min-w-0 items-center gap-2">
                    <StateDot state={state} />
                    <span className="min-w-0 flex-1 text-[11.5px] leading-snug text-white/65">{check}</span>
                    <span className="da-mono shrink-0 text-[9.5px] tracking-[0.08em] text-white/40 uppercase">{stage < 3 ? 'Pending' : stage === 3 ? 'Checking' : 'Passed'}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div
            className={cn(
              'flex-1 rounded-xl border p-3 transition-[border-color,opacity] duration-500',
              stage >= 4 ? 'border-[#9a88fc]/40 bg-[#5a23fc]/[0.07] opacity-100' : 'border-[#9a88fc]/12 bg-[#13111b] opacity-60',
            )}
            aria-live="polite"
          >
            <MonoLabel className="mb-1.5">Finding</MonoLabel>
            {stage >= 4 ? (
              <div className="da-enter">
                <p className="text-[12.5px] leading-snug text-white/85">
                  Three supplier agreements renew this quarter. One, with supplier account 0418, shortens its notice period
                  <sup className="da-mono ml-0.5 text-[#c3b6fe]">[1][2]</sup>. Pricing detail is held in a source you are not permitted to view.
                </p>
                <ul className="mt-2 space-y-0.5">
                  {SOURCES.filter((source) => source.cite).map((source) => (
                    <li key={source.name} className="da-mono truncate text-[10px] text-white/45">
                      [{source.cite}] {source.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <span aria-hidden className="mt-2 block space-y-1.5">
                <span className="da-skeleton block h-2 w-11/12 rounded-full" />
                <span className="da-skeleton block h-2 w-8/12 rounded-full" />
              </span>
            )}
          </div>
        </div>
      </div>
    </CapabilityFrame>
  );
}

/* ------------------------------------------------------------------------ */

export function CapabilityVisual({ kind, className }: { kind: CapabilityKey; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      {kind === 'applications' ? (
        <ApplicationsVisual />
      ) : kind === 'agents' ? (
        <AgentsVisual />
      ) : kind === 'infrastructure' ? (
        <InfrastructureVisual />
      ) : (
        <IntelligenceVisual />
      )}
    </div>
  );
}
