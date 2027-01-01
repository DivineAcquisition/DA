'use client';

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { BookOpen, BrainCircuit, CheckCircle2, Database, GitBranch, Server, UserRound, Wrench, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Frame, PanelLabel, PlayPause, StateChip, StateDot, controlButton, useInView, useStepper, type ChipState } from './parts';

/*
 * Hero visualization: information flows from business inputs, through
 * reasoning and orchestration, to granted tools and operational outcomes.
 * An execution trace cycles through one synthetic run, and the nodes it
 * touches light up. Below lg the same flow stacks vertically on a rail.
 */

type NodeKey = 'data' | 'infrastructure' | 'human' | 'context' | 'reasoning' | 'orchestration' | 'tools' | 'outcomes';

type MapNode = { key: NodeKey; label: string; detail: string; icon: LucideIcon };

const INPUTS: MapNode[] = [
  { key: 'data', label: 'Business data', detail: 'Records, documents, transactions', icon: Database },
  { key: 'infrastructure', label: 'Existing infrastructure', detail: 'CRM, ERP, line-of-business tools', icon: Server },
  { key: 'human', label: 'Human input', detail: 'Requests, reviews, approvals', icon: UserRound },
  { key: 'context', label: 'Business context', detail: 'Policies, history, terminology', icon: BookOpen },
];

const CORE: MapNode[] = [
  { key: 'reasoning', label: 'Intelligence & reasoning', detail: 'Interprets requests against context', icon: BrainCircuit },
  { key: 'orchestration', label: 'Agent orchestration', detail: 'Plans, delegates and sequences work', icon: GitBranch },
];

const OUTPUTS: MapNode[] = [
  { key: 'tools', label: 'Tools & execution', detail: 'Granted, permission-checked actions', icon: Wrench },
  { key: 'outcomes', label: 'Operational outcomes', detail: 'Updated records, completed work', icon: CheckCircle2 },
];

type TraceEvent = { text: string; state: ChipState; nodes: NodeKey[] };

const EVENTS: TraceEvent[] = [
  { text: 'Request received · operations inbox', state: 'running', nodes: ['human', 'data', 'reasoning'] },
  { text: 'Context retrieved · 3 sources', state: 'running', nodes: ['context', 'data', 'infrastructure', 'reasoning'] },
  { text: 'Plan drafted · awaiting approval', state: 'awaiting', nodes: ['reasoning', 'orchestration'] },
  { text: 'Approved by operations lead', state: 'approved', nodes: ['human', 'orchestration'] },
  { text: 'Tasks executed · 2 granted tools', state: 'running', nodes: ['orchestration', 'tools', 'infrastructure'] },
  { text: 'Record updated · audit logged', state: 'complete', nodes: ['tools', 'outcomes'] },
];

/* ------------------------------------------------------------------------ */

type Beam = { id: string; d: string; lit: (nodes: NodeKey[]) => boolean; delay: number };
type Measured = { beams: Beam[]; feedback: { d: string; x: number; y: number } | null };

function curve(x1: number, y1: number, x2: number, y2: number) {
  const bend = Math.max(28, (x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
}

/** Measures curved paths between DOM nodes; only drawn from lg up. */
function useBeams(ref: RefObject<HTMLDivElement | null>) {
  const [measured, setMeasured] = useState<Measured>({ beams: [], feedback: null });

  const measure = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const rect = (key: string) => root.querySelector(`[data-map="${key}"]`)?.getBoundingClientRect();
    const hub = rect('core');
    const orch = rect('orchestration');
    const tools = rect('tools');
    const outcomes = rect('outcomes');
    const context = rect('context');
    if (!hub || hub.width === 0 || !orch || !tools || !outcomes || !context) {
      setMeasured({ beams: [], feedback: null });
      return;
    }
    // Only draw when the columns sit side by side.
    if (tools.left < hub.right) {
      setMeasured({ beams: [], feedback: null });
      return;
    }
    const beams: Beam[] = [];
    INPUTS.forEach((node, i) => {
      const r = rect(node.key);
      if (!r) return;
      const y2 = hub.top + hub.height * (0.3 + i * 0.13) - box.top;
      beams.push({
        id: `in-${node.key}`,
        d: curve(r.right - box.left, r.top + r.height / 2 - box.top, hub.left - box.left, y2),
        lit: (nodes: NodeKey[]) => nodes.includes(node.key),
        delay: i * 0.35,
      });
    });
    beams.push({
      id: 'out-tools',
      d: curve(hub.right - box.left, orch.top + orch.height / 2 - box.top, tools.left - box.left, tools.top + tools.height / 2 - box.top),
      lit: (nodes) => nodes.includes('tools'),
      delay: 1.2,
    });
    const x1 = outcomes.left + outcomes.width / 2 - box.left;
    const y1 = outcomes.bottom - box.top;
    const x2 = context.left + context.width / 2 - box.left;
    const y2 = context.bottom - box.top;
    // The curve's midpoint, and the label under it, has to clear the core panel.
    const clear = hub.bottom - box.top + 18;
    const floor = Math.max(y1 + 30, y2 + 30, (clear - 0.125 * (y1 + y2)) / 0.75);
    const feedback = {
      d: `M ${x1} ${y1} C ${x1} ${floor}, ${x2} ${floor}, ${x2} ${y2}`,
      x: (x1 + x2) / 2,
      y: 0.125 * y1 + 0.75 * floor + 0.125 * y2,
    };
    setMeasured({ beams, feedback });
  }, [ref]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [measure, ref]);

  return measured;
}

/* ------------------------------------------------------------------------ */

function Node({ node, active, align = 'start' }: { node: MapNode; active: boolean; align?: 'start' | 'end' }) {
  const Icon = node.icon;
  return (
    <div
      data-map={node.key}
      className={cn(
        'relative flex min-w-0 items-center gap-3 rounded-xl border bg-[#14121d] px-3 py-2.5 transition-[border-color,box-shadow] duration-500',
        active ? 'border-[#9a88fc]/60 shadow-[0_0_0_3px_rgba(90,35,252,0.14),0_0_36px_-12px_rgba(90,35,252,0.9)]' : 'border-[#9a88fc]/15',
        align === 'end' && 'lg:flex-row-reverse lg:text-right',
      )}
    >
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-500',
          active ? 'border-[#9a88fc]/45 bg-[#5a23fc]/25' : 'border-[#9a88fc]/20 bg-[#1b1728]',
        )}
      >
        <Icon className="size-4 text-[#c3b6fe]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-white">{node.label}</span>
        <span className="block truncate text-xs text-white/60">{node.detail}</span>
      </span>
      {active ? <span className="sr-only">(active in the current step)</span> : null}
    </div>
  );
}

/** Vertical connector between stacked groups on small screens. */
function Rail({ lit, label }: { lit: boolean; label: string }) {
  return (
    <div aria-hidden className="flex flex-col items-center py-1 lg:hidden">
      <span className={cn('h-5 w-px transition-colors duration-500', lit ? 'bg-[#9a88fc]' : 'bg-[#9a88fc]/25')} />
      <span className="rounded-full border border-[#9a88fc]/20 bg-[#13111b] px-2 py-0.5 text-xs text-white/60">
        {label}
      </span>
      <span className={cn('h-5 w-px transition-colors duration-500', lit ? 'bg-[#9a88fc]' : 'bg-[#9a88fc]/25')} />
    </div>
  );
}

function eventState(index: number, current: number): ChipState {
  if (index < current) return 'complete';
  if (index > current) return 'queued';
  return EVENTS[index].state;
}

export function IntelligenceMap({ className }: { className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, 0.15);
  const stepper = useStepper({ length: EVENTS.length, interval: 2600, active: inView, loop: true, still: 2 });
  const event = EVENTS[stepper.index];
  const on = (key: NodeKey) => event.nodes.includes(key);
  const { beams, feedback } = useBeams(mapRef);
  const animate = stepper.playing;

  return (
    <div ref={frameRef} className={cn('min-w-0', className)}>
      <Frame
        title="Intelligence map"
        as="figure"
        label="Illustrative map of how information flows through an engineered intelligence system"
        controls={
          stepper.reduced ? (
            <button type="button" onClick={stepper.next} className={controlButton} aria-label="Show next trace step">
              Next step
            </button>
          ) : (
            <PlayPause playing={stepper.wantsPlay} onToggle={stepper.toggle} subject="intelligence map animation" />
          )
        }
      >
        <p className="sr-only">
          Information flows left to right. Four inputs (business data, existing infrastructure, human input and business context) feed an
          intelligence and reasoning layer. Agent orchestration turns its interpretation into a plan, which waits for human approval before
          tools execute granted actions in business systems. The results become operational outcomes, and feedback returns to business
          context. The trace shows one synthetic run: request received, context retrieved from three sources, plan drafted and awaiting
          approval, approved by an operations lead, tasks executed through two granted tools, and the record updated with an audit log entry.
        </p>

        <div className="relative bg-[#0f0d16] px-4 py-6 sm:px-6 lg:px-8 lg:pt-9 lg:pb-16">
          <div aria-hidden className="da-grid pointer-events-none absolute inset-0 opacity-50" />
          <div
            ref={mapRef}
            className="relative grid min-w-0 items-center gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.9fr)] lg:gap-x-14 xl:gap-x-16"
          >
            <svg aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block">
              <defs>
                <linearGradient id="da-imap-beam" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#b59aff" stopOpacity="0" />
                  <stop offset="60%" stopColor="#b59aff" />
                  <stop offset="100%" stopColor="#5a23fc" />
                </linearGradient>
              </defs>
              {beams.map((beam) => {
                const lit = beam.lit(event.nodes);
                return (
                  <g key={beam.id}>
                    <path d={beam.d} fill="none" stroke="rgba(154,136,252,0.16)" strokeWidth="1.25" />
                    <path
                      d={beam.d}
                      pathLength={100}
                      fill="none"
                      stroke="url(#da-imap-beam)"
                      strokeWidth={lit ? 2.25 : 1.25}
                      strokeLinecap="round"
                      className={cn('transition-opacity duration-500', animate && 'da-beam')}
                      style={{ opacity: lit ? 1 : animate ? 0.3 : 0.12, animationDelay: `${beam.delay}s` }}
                    />
                  </g>
                );
              })}
              {feedback ? (
                <g>
                  <path
                    d={feedback.d}
                    fill="none"
                    stroke={stepper.index === EVENTS.length - 1 ? 'rgba(195,182,254,0.7)' : 'rgba(154,136,252,0.28)'}
                    strokeWidth="1.25"
                    strokeDasharray="4 5"
                    className="transition-[stroke] duration-500"
                  />
                  <text x={feedback.x} y={feedback.y + 14} textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="12">
                    Feedback returns to business context
                  </text>
                </g>
              ) : null}
            </svg>

            <div className="relative min-w-0">
              <PanelLabel className="mb-3 lg:text-right">Inputs</PanelLabel>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {INPUTS.map((node) => (
                  <Node key={node.key} node={node} active={on(node.key)} align="end" />
                ))}
              </div>
            </div>

            <Rail lit={on('reasoning')} label="Into the core" />

            <div
              data-map="core"
              className="relative min-w-0 rounded-2xl border border-[#9a88fc]/30 bg-[#0d0c14] p-3 shadow-[0_0_80px_-24px_rgba(90,35,252,0.85)] sm:p-4"
            >
              <PanelLabel className="mb-3 text-center">Core</PanelLabel>
              <Node node={CORE[0]} active={on('reasoning')} />
              <div aria-hidden className="flex justify-center">
                <span className={cn('h-4 w-px transition-colors duration-500', on('orchestration') ? 'bg-[#9a88fc]' : 'bg-[#9a88fc]/25')} />
              </div>
              <Node node={CORE[1]} active={on('orchestration')} />

              <div className="mt-3 rounded-xl border border-[#9a88fc]/15 bg-[#120f1b] p-3">
                <div className="flex items-center justify-between gap-2">
                  <PanelLabel>Execution trace</PanelLabel>
                  <span className="text-xs text-white/60 tabular-nums">
                    {String(stepper.index + 1).padStart(2, '0')}/{String(EVENTS.length).padStart(2, '0')}
                  </span>
                </div>
                <ol className="mt-2 space-y-1.5">
                  {EVENTS.map((item, index) => {
                    const state = eventState(index, stepper.index);
                    return (
                      <li
                        key={item.text}
                        aria-current={index === stepper.index ? 'step' : undefined}
                        className={cn(
                          'flex min-w-0 items-center justify-between gap-2 rounded-md px-1.5 py-1 transition-colors duration-500',
                          index === stepper.index && 'bg-[#5a23fc]/[0.12]',
                        )}
                      >
                        <span className={cn('min-w-0 text-xs leading-snug', state === 'queued' ? 'text-white/60' : 'text-white/80')}>{item.text}</span>
                        <StateChip state={state} className="hidden sm:inline-flex lg:hidden xl:inline-flex" />
                        <StateDot state={state} className="hidden lg:inline-block xl:hidden" />
                        <span className="sr-only">, {state}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            <Rail lit={on('tools')} label="Into operations" />

            <div className="relative min-w-0">
              <PanelLabel className="mb-3">Execution</PanelLabel>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <Node node={OUTPUTS[0]} active={on('tools')} />
                <div aria-hidden className="hidden justify-center lg:flex">
                  <span className={cn('h-6 w-px transition-colors duration-500', on('outcomes') ? 'bg-[#9a88fc]' : 'bg-[#9a88fc]/25')} />
                </div>
                <Node node={OUTPUTS[1]} active={on('outcomes')} />
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-white/60 lg:hidden">
                <span aria-hidden className="h-px w-5 border-t border-dashed border-[#9a88fc]/50" /> Feedback returns to business context
              </p>
            </div>
          </div>
        </div>
      </Frame>
    </div>
  );
}
