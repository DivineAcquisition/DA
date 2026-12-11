'use client';

import { Database, FileSignature, FolderKanban, Lock, MessageSquare, Receipt, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { DemoShell, finished, formatClock, reached, useDemoEngine, useDemoVisibility, type DemoStep, type EngineState } from './demo-engine';
import { MonoLabel, StateChip, type ChipState } from './parts';

/*
 * Demonstration C: intelligent business infrastructure. One business event
 * (a signed agreement) is evaluated, matched to a workflow, checked against
 * permissions (one action needs elevated approval), executed across systems
 * and written to an append-only audit history.
 */

const STEPS: readonly DemoStep[] = [
  {
    id: 'event',
    label: 'Event intake',
    detail: 'An e-signature service reports a signed agreement. The event is validated and de-duplicated before anything else happens.',
    duration: 1000,
    trace: 'Event received · signed agreement · Northwind Supply Co.',
  },
  {
    id: 'retrieve',
    label: 'Business system retrieval',
    detail: 'The account in the CRM, the billing profile and the standard project template are retrieved through read-only connections.',
    duration: 1300,
    trace: 'Records retrieved · CRM account, billing profile, project template',
  },
  {
    id: 'evaluate',
    label: 'Context evaluation',
    detail: 'The agreement is compared with the account record: new engagement, standard terms, two billing milestones.',
    duration: 1300,
    trace: 'Context evaluated · new engagement · standard terms',
  },
  {
    id: 'select',
    label: 'Workflow selection',
    detail: 'The matching, pre-approved workflow is selected. The system does not invent a process; it runs the one the business defined.',
    duration: 1000,
    trace: 'Workflow selected · client onboarding',
  },
  {
    id: 'permissions',
    label: 'Permission validation',
    detail: 'Each planned action is checked against the workflow’s granted scope. Creating a billing schedule is a financial action and needs elevated approval.',
    duration: 2400,
    trace: 'Permissions validated',
    approval: {
      actor: 'Finance lead',
      prompt: 'Approve creating the billing schedule?',
      detail: 'Two milestones from the signed agreement. Other actions are within the workflow’s granted scope.',
      approveLabel: 'Approve',
      rejectLabel: 'Decline',
      approveTrace: 'Elevated action approved by finance lead',
      rejectTrace: 'Billing action declined · returned to account owner with note',
    },
  },
  {
    id: 'execute',
    label: 'Execution',
    detail: 'Actions run through granted connections only. Each call is idempotent so a retry cannot create duplicates.',
    duration: 1500,
    trace: 'Actions executed · 4 of 4 within granted scope',
  },
  {
    id: 'sync',
    label: 'System synchronization',
    detail: 'Each system confirms its change. A system that does not confirm is retried, then escalated to a person.',
    duration: 1800,
    trace: 'Systems synchronized · CRM, billing, project tool, team channel',
  },
  {
    id: 'audit',
    label: 'Audit history',
    detail: 'The event, the decisions and each action are appended to an audit history that cannot be edited after the fact.',
    duration: 900,
    trace: 'Audit history sealed · 6 entries',
  },
];

type Action = { system: string; action: string; icon: LucideIcon; elevated?: boolean };

const ACTIONS: Action[] = [
  { system: 'CRM', action: 'Move account to Onboarding', icon: Database },
  { system: 'Project tool', action: 'Create project from template', icon: FolderKanban },
  { system: 'Team channel', action: 'Post kickoff summary', icon: MessageSquare },
  { system: 'Billing', action: 'Create billing schedule', icon: Receipt, elevated: true },
];

const AUDIT: Array<{ ref: string; text: string; step: number }> = [
  { ref: 'evt_01', text: 'Signed agreement received', step: 0 },
  { ref: 'evt_02', text: 'Workflow selected · client onboarding', step: 3 },
  { ref: 'evt_03', text: 'Billing schedule approved · finance lead', step: 4 },
  { ref: 'evt_04', text: 'CRM, project, channel updated', step: 5 },
  { ref: 'evt_05', text: 'Billing schedule created', step: 5 },
  { ref: 'evt_06', text: 'Synchronization confirmed', step: 6 },
];

function permissionState(state: EngineState, action: Action): ChipState {
  if (!reached(state, 4)) return 'queued';
  if (!action.elevated) return 'permitted';
  const decision = state.decisions.permissions;
  if (decision === 'approved') return 'approved';
  if (decision === 'rejected') return 'rejected';
  return 'awaiting';
}

function syncState(state: EngineState, index: number): ChipState {
  const declined = state.decisions.permissions === 'rejected';
  if (declined) return 'skipped';
  if (finished(state, 6)) return 'complete';
  if (state.statuses[6] === 'active') return index < 2 ? 'complete' : 'running';
  return 'queued';
}

function InfrastructureVisual({ state }: { state: EngineState }) {
  const declined = state.decisions.permissions === 'rejected';
  // Audit time stamps reuse the synthetic clock of the step that wrote them.
  const stepEnds = STEPS.reduce<number[]>((ends, step, i) => [...ends, (ends[i - 1] ?? 0) + step.duration], []);

  return (
    <div className="min-w-0 space-y-3">
      <div
        className={cn(
          'flex min-w-0 items-center gap-3 rounded-xl border p-3 transition-colors duration-300',
          reached(state, 0) ? 'border-[#9a88fc]/35 bg-[#5a23fc]/[0.08]' : 'border-[#9a88fc]/12 bg-[#15131f]',
        )}
      >
        <span className="da-icon-tile flex size-8 shrink-0 items-center justify-center rounded-lg">
          <FileSignature className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-white">Signed agreement received</p>
          <p className="da-mono truncate text-[10.5px] text-white/45">Northwind Supply Co. · services agreement</p>
        </div>
        <StateChip state={reached(state, 0) ? (finished(state, 0) ? 'complete' : 'running') : 'queued'} label={reached(state, 0) ? undefined : 'Waiting'} />
      </div>

      {finished(state, 3) ? (
        <p className="da-enter da-mono text-[10.5px] text-white/50">
          Context: new engagement · standard terms · workflow <span className="text-[#c3b6fe]">client onboarding</span>
        </p>
      ) : null}

      <div className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
        <MonoLabel className="mb-2">Permission check · planned actions</MonoLabel>
        <ul className="space-y-1.5">
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <li key={action.system} className="flex min-w-0 items-center gap-2.5">
                <Icon className="size-3.5 shrink-0 text-[#9a88fc]" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[12px] text-white/75">
                  <span className="text-white/45">{action.system} · </span>
                  {action.action}
                </span>
                {action.elevated ? (
                  <span className="da-mono hidden items-center gap-1 text-[9.5px] tracking-[0.08em] text-[#fcd9a4] uppercase sm:inline-flex">
                    <Lock className="size-2.5" aria-hidden /> Elevated
                  </span>
                ) : null}
                <StateChip state={permissionState(state, action)} />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-xl border border-[#9a88fc]/12 bg-[#110f19] p-3">
        <MonoLabel className="mb-2">System synchronization</MonoLabel>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {['CRM', 'Billing', 'Project tool', 'Team channel'].map((system, index) => (
            <li key={system} className="flex min-w-0 flex-col gap-1.5 rounded-lg bg-[#15131f] px-2.5 py-2">
              <span className="truncate text-[11.5px] text-white/75">{system}</span>
              <StateChip state={syncState(state, index)} label={syncState(state, index) === 'complete' ? 'Synced' : undefined} />
            </li>
          ))}
        </ul>
        {declined ? <p className="mt-2 text-[11.5px] text-[#fecaca]">Declined at the permission boundary: no system was changed.</p> : null}
      </div>

      <div className="rounded-xl border border-[#9a88fc]/12 bg-[#0f0d16] p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <MonoLabel className="flex items-center gap-1.5">
            <Lock className="size-3" aria-hidden /> Audit history · append-only
          </MonoLabel>
          {finished(state, 7) ? <StateChip state="complete" label="Sealed" /> : null}
        </div>
        <ol className="space-y-1">
          {AUDIT.filter((entry) => (entry.step === 0 ? finished(state, 0) : entry.step === 4 ? state.decisions.permissions === 'approved' : finished(state, entry.step))).map(
            (entry) => (
              <li key={entry.ref} className="da-enter flex min-w-0 items-baseline gap-2.5 text-[11.5px]">
                <span className="da-mono shrink-0 text-[10px] text-white/35 tabular-nums">{formatClock(stepEnds[entry.step])}</span>
                <span className="da-mono shrink-0 text-[10px] text-[#9a88fc]">{entry.ref}</span>
                <span className="min-w-0 truncate text-white/70">{entry.text}</span>
              </li>
            ),
          )}
          {!finished(state, 0) ? <li className="text-[11.5px] text-white/35">No entries yet.</li> : null}
        </ol>
      </div>
    </div>
  );
}

export function InfrastructureDemo() {
  const { ref, inView } = useDemoVisibility();
  const engine = useDemoEngine({ id: 'infrastructure', steps: STEPS, active: inView });
  return (
    <div ref={ref}>
      <DemoShell
        title="Business infrastructure · Client onboarding"
        engine={engine}
        label="Illustrative simulation of intelligent business infrastructure with synthetic data"
      >
        <InfrastructureVisual state={engine.state} />
      </DemoShell>
    </div>
  );
}
