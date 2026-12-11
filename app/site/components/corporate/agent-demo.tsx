'use client';

import { motion } from 'motion/react';
import { FileSearch, GitBranch, PenLine, ShieldCheck, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { DemoShell, finished, reached, useDemoEngine, useDemoVisibility, type DemoStep, type EngineState } from './demo-engine';
import { MonoLabel, StateChip, StateDot, type ChipState } from './parts';

/*
 * Demonstration B: agentic coordination. A coordinator interprets a request,
 * delegates to three specialized agents that work in parallel through their
 * granted tools, and waits for a person before anything is filed.
 */

const STEPS: readonly DemoStep[] = [
  {
    id: 'interpret',
    label: 'Request interpretation',
    detail: 'The coordinator turns a plain-language request into a defined objective, scope and expected output, and records it in the run’s state.',
    duration: 1100,
    trace: 'Objective set · renewal brief for Acme Holdings',
  },
  {
    id: 'context',
    label: 'Context retrieval',
    detail: 'Account history, contract terms and open service tickets are retrieved from systems the requester is permitted to access.',
    duration: 1300,
    trace: 'Context retrieved · 3 sources within requester permissions',
  },
  {
    id: 'delegate',
    label: 'Task delegation',
    detail: 'The work is split into narrowly scoped tasks, each assigned to an agent with only the tools that task needs.',
    duration: 1000,
    trace: 'Delegated · research, drafting, compliance check',
  },
  {
    id: 'execute',
    label: 'Specialized agent execution',
    detail: 'Three agents run in parallel. Each acts only through its granted tools: read-only record access, a document template, a policy library.',
    duration: 2600,
    trace: 'Agent tasks complete · 3 of 3',
  },
  {
    id: 'share',
    label: 'Shared findings',
    detail: 'Findings are merged into the run’s shared state. The compliance agent’s flag travels with the draft rather than being dropped.',
    duration: 1200,
    trace: 'Findings merged · 1 clause flagged for review',
  },
  {
    id: 'approval',
    label: 'Human approval',
    detail: 'Filing the brief changes a shared workspace, so the plan stops for the account lead. The flagged clause is shown with the draft.',
    duration: 2400,
    trace: 'Approved',
    approval: {
      actor: 'Account lead',
      prompt: 'Approve the renewal brief for filing?',
      detail: 'Draft brief with sources attached. Compliance flagged one clause: the auto-renewal notice period differs between two contract versions.',
      approveLabel: 'Approve & file',
      rejectLabel: 'Request changes',
      approveTrace: 'Approved by account lead · filing authorized',
      rejectTrace: 'Returned to drafting agent with reviewer note',
    },
  },
  {
    id: 'final',
    label: 'Final execution',
    detail: 'The brief is filed to the account workspace through a granted write tool, and a follow-up task is created for the flagged clause.',
    duration: 1200,
    trace: 'Brief filed · follow-up task created for flagged clause',
  },
  {
    id: 'evaluate',
    label: 'Evaluation',
    detail: 'The output is checked against defined criteria. Passed checks and open flags are both recorded.',
    duration: 1300,
    trace: 'Evaluation recorded · 3 passed, 1 flagged',
  },
];

type Lane = { name: string; icon: LucideIcon; tool: string; work: string; result: string; pace: number };

const LANES: Lane[] = [
  { name: 'Research agent', icon: FileSearch, tool: 'CRM · read only', work: 'Reading account history and tickets', result: '2 open tickets summarized', pace: 0.7 },
  { name: 'Drafting agent', icon: PenLine, tool: 'Brief template', work: 'Drafting renewal brief', result: 'Draft ready · 5 sections', pace: 0.9 },
  { name: 'Compliance-check agent', icon: ShieldCheck, tool: 'Policy library · read only', work: 'Checking terms against policy', result: '1 clause flagged', pace: 1 },
];

const MESSAGES = [
  'Research → Drafting: two open tickets relate to delivery terms.',
  'Compliance → Drafting: notice period differs between contract versions.',
];

const EVALS: Array<{ label: string; flag?: boolean }> = [
  { label: 'Claims cite their sources' },
  { label: 'Policy check completed' },
  { label: 'Format matches brief template' },
  { label: 'Contract dates consistent', flag: true },
];

function laneState(state: EngineState): ChipState {
  if (state.statuses[3] === 'active') return 'running';
  if (finished(state, 3)) return 'complete';
  return 'queued';
}

function AgentVisual({ state, reduced }: { state: EngineState; reduced: boolean }) {
  const lane = laneState(state);
  const delegated = finished(state, 2);
  const shared = finished(state, 4);
  const decision = state.decisions.approval;
  const evaluated = finished(state, 7);

  return (
    <div className="min-w-0 space-y-3">
      <div className="rounded-xl border border-[#9a88fc]/25 bg-[#15131f] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <MonoLabel className="flex items-center gap-1.5">
            <GitBranch className="size-3" aria-hidden /> Coordinator
          </MonoLabel>
          <StateChip
            state={state.status === 'idle' ? 'queued' : state.status === 'complete' ? 'complete' : 'running'}
            label={state.status === 'idle' ? 'Idle' : undefined}
          />
        </div>
        <p className="mt-2 text-[13px] leading-snug text-white/85">
          “Prepare a renewal brief for Acme Holdings ahead of next week’s review.”
        </p>
        {reached(state, 1) ? (
          <p className="da-mono da-enter mt-2 text-[10.5px] text-white/45">Context: account history · contract terms · open tickets</p>
        ) : null}
      </div>

      <ul className="grid gap-2 md:grid-cols-3">
        {LANES.map((agent) => {
          const Icon = agent.icon;
          const active = lane === 'running';
          const done = lane === 'complete';
          return (
            <li
              key={agent.name}
              className={cn(
                'min-w-0 rounded-xl border p-3 transition-colors duration-300',
                active ? 'border-[#9a88fc]/45 bg-[#5a23fc]/[0.08]' : delegated ? 'border-[#9a88fc]/20 bg-[#15131f]' : 'border-[#9a88fc]/10 bg-[#13111b] opacity-60',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#1c1828] ring-1 ring-[#9a88fc]/25">
                  <Icon className="size-3.5 text-[#c3b6fe]" aria-hidden />
                </span>
                <span className="min-w-0 truncate text-[12.5px] font-medium text-white">{agent.name}</span>
              </div>
              <p className="da-mono mt-2 truncate text-[10px] text-white/40">Tool: {agent.tool}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden>
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#5a23fc] to-[#c3b6fe]"
                  initial={false}
                  animate={{ width: done ? '100%' : active ? '100%' : '0%' }}
                  transition={{ duration: reduced || !active ? 0 : (2.4 * agent.pace), ease: 'easeOut' }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[11px] text-white/55">{done ? agent.result : active ? agent.work : delegated ? 'Assigned' : 'Waiting'}</span>
                <StateChip state={delegated || active || done ? lane : 'queued'} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
          <MonoLabel>Shared findings</MonoLabel>
          {shared || state.statuses[4] === 'active' ? (
            <ul className="mt-2 space-y-1.5">
              {MESSAGES.map((message) => (
                <li key={message} className="da-enter text-[11.5px] leading-snug text-white/65">
                  {message}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[11.5px] text-white/35">Findings appear once agents report back.</p>
          )}
        </div>
        <div className="min-w-0 rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
          <div className="flex items-center justify-between gap-2">
            <MonoLabel>Approval gate</MonoLabel>
            <StateChip
              state={decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : state.statuses[5] === 'active' ? 'awaiting' : 'queued'}
              label={!decision && state.statuses[5] !== 'active' ? 'Closed' : undefined}
            />
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-white/55">
            {decision === 'rejected'
              ? 'Changes requested. Nothing was filed; the draft returned to the drafting agent.'
              : decision === 'approved'
                ? 'Account lead approved filing. Write access used once, then released.'
                : 'Filing to the shared workspace requires the account lead’s approval.'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
        <MonoLabel>Evaluation</MonoLabel>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {EVALS.map((check) => {
            const chip: ChipState = state.statuses[7] === 'skipped' ? 'skipped' : evaluated ? (check.flag ? 'flagged' : 'passed') : state.statuses[7] === 'active' ? 'running' : 'queued';
            return (
              <li key={check.label} className="flex min-w-0 items-center gap-2">
                <StateDot state={chip} />
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-white/65">{check.label}</span>
                <StateChip state={chip} />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function AgentDemo() {
  const { ref, inView } = useDemoVisibility();
  const engine = useDemoEngine({ id: 'agent', steps: STEPS, active: inView });
  return (
    <div ref={ref}>
      <DemoShell
        title="Agentic coordination · Renewal brief"
        engine={engine}
        label="Illustrative simulation of agentic coordination with synthetic data"
      >
        <AgentVisual state={engine.state} reduced={engine.reduced} />
      </DemoShell>
    </div>
  );
}
