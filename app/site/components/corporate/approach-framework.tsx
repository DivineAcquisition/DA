'use client';

import { useId, useRef } from 'react';
import { Gauge, RotateCcw, ScanSearch, ShieldCheck, UserCheck, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { APPROACH_STAGES, PRINCIPLES, type Principle } from './data';
import { EdgeRing, MonoLabel, PlayPause, focusRing, onTabKeys, useInView, useStepper } from './parts';

/*
 * The Applied Intelligence Framework: six stages drawn as one connected
 * process, with Evolve returning to Discover. Stages advance gently while on
 * screen (pausable, off with reduced motion); selecting one takes control.
 */

const PRINCIPLE_ICONS: Record<Principle, LucideIcon> = {
  'Disciplined scoping': ScanSearch,
  'Human oversight': UserCheck,
  Security: ShieldCheck,
  'Measurable acceptance criteria': Gauge,
};

const LAST = APPROACH_STAGES.length - 1;

export function ApproachFramework({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.3);
  const stepper = useStepper({ length: APPROACH_STAGES.length, interval: 4200, active: inView, loop: true, still: 0 });
  const base = useId();
  const active = stepper.index;
  const stage = APPROACH_STAGES[active];
  const fraction = active / LAST;

  return (
    <div ref={ref} className={cn('min-w-0', className)}>
      <div className="da-panel relative min-w-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9a88fc]/15 bg-[#120f1b] px-4 py-3 sm:px-5">
          <MonoLabel>Applied Intelligence Framework · one continuous process</MonoLabel>
          {!stepper.reduced ? <PlayPause playing={stepper.wantsPlay} onToggle={stepper.toggle} subject="stage walkthrough" /> : null}
        </div>

        <div className="px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-8">
          <div className="relative">
            {/* Horizontal track (lg) */}
            <div aria-hidden className="absolute top-5 right-[calc(100%/12)] left-[calc(100%/12)] hidden h-px bg-[#9a88fc]/20 lg:block">
              <span
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#5a23fc] to-[#c3b6fe] transition-[width] duration-700 ease-out"
                style={{ width: `${fraction * 100}%`, height: 2, top: -0.5 }}
              />
            </div>
            {/* Vertical rail (below lg) */}
            <div aria-hidden className="absolute top-5 bottom-5 left-5 w-px bg-[#9a88fc]/20 lg:hidden">
              <span
                className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#5a23fc] to-[#c3b6fe] transition-[height] duration-700 ease-out"
                style={{ height: `${fraction * 100}%`, width: 2, left: -0.5 }}
              />
            </div>

            <div role="tablist" aria-label="Framework stages" className="relative flex flex-col gap-3 lg:grid lg:grid-cols-6 lg:gap-2">
              {APPROACH_STAGES.map((item, i) => {
                const selected = i === active;
                const passed = i < active;
                return (
                  <button
                    key={item.name}
                    id={`${base}-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${base}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => stepper.select(i)}
                    onKeyDown={(event) => onTabKeys(event, i, APPROACH_STAGES.length, stepper.select)}
                    className={cn('group flex min-w-0 items-center gap-3 rounded-xl text-left lg:flex-col lg:gap-2.5 lg:text-center', focusRing)}
                  >
                    <span
                      className={cn(
                        'da-mono relative flex size-10 shrink-0 items-center justify-center rounded-full border text-[11px] transition-[border-color,background-color,box-shadow,color] duration-500',
                        selected
                          ? 'border-[#c3b6fe] bg-[#5a23fc] text-white shadow-[0_0_0_4px_rgba(90,35,252,0.2),0_0_30px_-4px_rgba(90,35,252,0.95)]'
                          : passed
                            ? 'border-[#9a88fc]/60 bg-[#1e1930] text-[#d9d0ff]'
                            : 'border-[#9a88fc]/25 bg-[#0f0d16] text-white/50 group-hover:border-[#9a88fc]/50',
                      )}
                    >
                      {item.index}
                    </span>
                    <span className="min-w-0">
                      <span className={cn('da-display block text-[15px] font-semibold tracking-tight', selected ? 'text-white' : 'text-white/70')}>{item.name}</span>
                      <span className="da-mono block truncate text-[10px] tracking-[0.08em] text-white/40 uppercase">{item.artifact}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* The loop: Evolve returns to Discover. */}
          <div aria-hidden className="relative mt-1 hidden h-12 lg:block">
            <svg viewBox="0 0 600 48" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <path
                d="M 550 2 C 550 44, 50 44, 50 2"
                fill="none"
                stroke={active === LAST ? 'rgba(195,182,254,0.75)' : 'rgba(154,136,252,0.32)'}
                strokeWidth="1.25"
                strokeDasharray="4 5"
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke] duration-500"
              />
            </svg>
            <span className="da-mono absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-1.5 bg-[#15131f] px-2 text-[10px] tracking-[0.14em] whitespace-nowrap text-white/45 uppercase">
              <RotateCcw className="size-3 text-[#9a88fc]" /> Evolve returns to Discover
            </span>
          </div>
          <p className="da-mono mt-3 flex items-center gap-2 pl-1 text-[10px] tracking-[0.14em] text-white/45 uppercase lg:hidden">
            <RotateCcw className="size-3 text-[#9a88fc]" aria-hidden /> Evolve returns to Discover
          </p>
          <p className="sr-only">The six stages form a loop: after Evolve, the process returns to Discover.</p>
        </div>

        <div
          id={`${base}-panel`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${active}`}
          tabIndex={0}
          className={cn('grid gap-5 border-t border-[#9a88fc]/12 bg-[#110f19] px-4 py-5 sm:px-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:px-8', focusRing)}
        >
          <div key={active} className="da-enter min-w-0">
            <p className="da-mono text-[10.5px] tracking-[0.16em] text-[#9a88fc] uppercase">Stage {stage.index}</p>
            <h3 className="da-display mt-1 text-2xl font-semibold tracking-tight text-white">{stage.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#aaa4c4]">{stage.body}</p>
          </div>
          <dl key={`dl-${active}`} className="da-enter grid min-w-0 gap-3 text-[13.5px]">
            <div className="rounded-xl border border-[#9a88fc]/15 bg-[#15131f] px-3.5 py-3">
              <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Deliverable</dt>
              <dd className="mt-1 text-white">{stage.artifact}</dd>
            </div>
            <div className="rounded-xl border border-[#9a88fc]/15 bg-[#15131f] px-3.5 py-3">
              <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Principle · {stage.principle}</dt>
              <dd className="mt-1 leading-relaxed text-white/70">{stage.principleNote}</dd>
            </div>
          </dl>
        </div>
        <EdgeRing />
      </div>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Principles applied throughout">
        {PRINCIPLES.map((principle) => {
          const Icon = PRINCIPLE_ICONS[principle];
          const current = principle === stage.principle;
          return (
            <li
              key={principle}
              className={cn(
                'da-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] tracking-[0.1em] uppercase transition-colors duration-500',
                current ? 'border-[#9a88fc]/55 bg-[#5a23fc]/20 text-white' : 'border-[#9a88fc]/15 bg-[#13111b] text-white/55',
              )}
            >
              <Icon className="size-3 text-[#c3b6fe]" aria-hidden />
              {principle}
              {current ? <span className="sr-only">(emphasized in the selected stage)</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
