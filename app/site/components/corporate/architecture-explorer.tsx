'use client';

import { useId, useState } from 'react';
import { AlertTriangle, ArrowUpRight, BrainCircuit, Layers } from 'lucide-react';

import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { LAYERS, type LayerKey } from './data';
import { MonoLabel, focusRing, onTabKeys } from './parts';

/*
 * "A model is not a system." The ten layers of an engineered intelligence
 * system, with the model as one component inside Reasoning. Select a layer to
 * see what it does, why it matters, how it connects and what breaks without
 * it; or switch to the model alone to see everything it lacks.
 */

type View = 'system' | 'model';

function ModelChip({ bright }: { bright: boolean }) {
  return (
    <span
      className={cn(
        'da-mono inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] tracking-[0.1em] uppercase transition-[border-color,background-color,box-shadow,color] duration-300',
        bright
          ? 'border-[#c3b6fe]/70 bg-[#5a23fc]/45 text-white shadow-[0_0_24px_-4px_rgba(90,35,252,0.95)]'
          : 'border-[#9a88fc]/35 bg-[#5a23fc]/15 text-[#d9d0ff]',
      )}
    >
      <BrainCircuit className="size-3" aria-hidden />
      Model
    </span>
  );
}

export function ArchitectureExplorer({ className }: { className?: string }) {
  const [index, setIndex] = useState(3);
  const [view, setView] = useState<View>('system');
  const base = useId();
  const layer = LAYERS[index];
  const modelOnly = view === 'model';
  const connected = new Set<LayerKey>(layer.connects);

  const select = (next: number) => {
    setIndex(next);
    setView('system');
    track('architecture_layer_view', { layer: LAYERS[next].key });
  };
  const goTo = (key: LayerKey) => {
    const next = LAYERS.findIndex((item) => item.key === key);
    if (next >= 0) select(next);
  };

  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <MonoLabel className="flex items-center gap-1.5">
          <Layers className="size-3" aria-hidden /> Reference architecture · illustrative
        </MonoLabel>
        <div role="group" aria-label="Architecture view" className="flex rounded-lg border border-[#9a88fc]/25 bg-[#0f0d16] p-0.5">
          {(
            [
              { key: 'model', label: 'Show the model alone' },
              { key: 'system', label: 'Show the complete system' },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={view === option.key}
              onClick={() => setView(option.key)}
              className={cn(
                'da-mono rounded-md px-2.5 py-1.5 text-[10.5px] tracking-[0.08em] uppercase transition-colors',
                focusRing,
                view === option.key ? 'bg-[#5a23fc]/35 text-white' : 'text-white/50 hover:text-white',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="relative min-w-0 rounded-2xl border border-[#9a88fc]/15 bg-[#0f0d16] p-2.5 sm:p-3">
          <div role="tablist" aria-label="System layers" aria-orientation="vertical" className="relative space-y-1.5">
            <span aria-hidden className="absolute top-3 bottom-3 left-[19px] w-px bg-[#9a88fc]/20" />
            {LAYERS.map((item, i) => {
              const selected = i === index && !modelOnly;
              const linked = !modelOnly && connected.has(item.key);
              const isReasoning = item.key === 'reasoning';
              return (
                <button
                  key={item.key}
                  id={`${base}-tab-${item.key}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-controls={`${base}-panel`}
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(event) => onTabKeys(event, i, LAYERS.length, select)}
                  className={cn(
                    'relative flex w-full min-w-0 items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition-[border-color,background-color,opacity] duration-300',
                    focusRing,
                    modelOnly
                      ? isReasoning
                        ? 'border-dashed border-[#9a88fc]/20 bg-transparent'
                        : 'border-dashed border-white/10 bg-transparent opacity-30'
                      : selected
                        ? 'border-[#9a88fc]/60 bg-[#5a23fc]/[0.14] shadow-[0_0_36px_-16px_rgba(90,35,252,0.95)]'
                        : linked
                          ? 'border-[#9a88fc]/30 bg-[#15131f]'
                          : 'border-[#9a88fc]/10 bg-[#13111b] hover:border-[#9a88fc]/25',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'relative z-[1] flex size-[18px] shrink-0 items-center justify-center rounded-full border',
                      selected ? 'border-[#c3b6fe] bg-[#5a23fc]' : linked ? 'border-[#9a88fc]/60 bg-[#1c1828]' : 'border-[#9a88fc]/25 bg-[#0f0d16]',
                    )}
                  >
                    {selected || linked ? <span className={cn('size-1.5 rounded-full', selected ? 'bg-white' : 'bg-[#9a88fc]')} /> : null}
                  </span>
                  <span className="da-mono w-5 shrink-0 text-[10.5px] text-[#9a88fc]">{String(i + 1).padStart(2, '0')}</span>
                  <span className={cn('min-w-0 flex-1 truncate text-[13.5px]', selected ? 'font-medium text-white' : modelOnly && !isReasoning ? 'text-white/50' : 'text-white/75')}>
                    {modelOnly && isReasoning ? <span className="text-white/35">{item.name}</span> : item.name}
                  </span>
                  {isReasoning ? (
                    <>
                      <ModelChip bright={modelOnly} />
                      <span className="sr-only">(contains the language model)</span>
                    </>
                  ) : null}
                  {linked ? (
                    <span className="da-mono hidden shrink-0 text-[9.5px] tracking-[0.1em] text-[#c3b6fe]/70 uppercase sm:inline">Connected</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id={`${base}-panel`}
          role="tabpanel"
          aria-labelledby={modelOnly ? undefined : `${base}-tab-${layer.key}`}
          aria-label={modelOnly ? 'The model alone' : undefined}
          tabIndex={0}
          className={cn('min-w-0 rounded-2xl p-5 sm:p-6', modelOnly ? 'da-panel' : 'da-panel-violet', focusRing)}
        >
          {modelOnly ? (
            <div>
              <div className="flex items-center gap-2">
                <ModelChip bright />
                <MonoLabel>On its own</MonoLabel>
              </div>
              <p className="da-display mt-3 text-xl leading-snug font-semibold text-white sm:text-2xl">A model alone takes text in and returns text out.</p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#aaa4c4]">
                It has no intake, no business context, no persistent state, no permissions, no tools and no evaluation. Without the other
                nine layers:
              </p>
              <ul className="mt-4 space-y-2">
                {LAYERS.filter((item) => item.key !== 'reasoning').map((item) => (
                  <li key={item.key} className="flex min-w-0 gap-2.5 text-[12.5px] leading-snug">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#f0b45c]/80" aria-hidden />
                    <span className="min-w-0 text-white/65">
                      <span className="text-white/85">{item.name}:</span> {item.absent}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div>
              <p className="da-mono text-[10.5px] tracking-[0.16em] text-[#c3b6fe]/80 uppercase">
                Layer {String(index + 1).padStart(2, '0')} / {LAYERS.length}
              </p>
              <h3 className="da-display mt-1.5 text-2xl font-semibold tracking-tight text-white">{layer.name}</h3>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">What it does</dt>
                  <dd className="mt-1 text-[14px] leading-relaxed text-white/85">{layer.does}</dd>
                </div>
                <div>
                  <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Why it matters</dt>
                  <dd className="mt-1 text-[14px] leading-relaxed text-white/75">{layer.matters}</dd>
                </div>
                <div>
                  <dt className="da-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">How it interacts</dt>
                  <dd className="mt-1 text-[14px] leading-relaxed text-white/75">
                    {layer.interacts}
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {layer.connects.map((key) => {
                        const target = LAYERS.find((item) => item.key === key);
                        return target ? (
                          <button
                            key={key}
                            type="button"
                            onClick={() => goTo(key)}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md border border-[#9a88fc]/25 bg-[#1c1828] px-2 py-1 text-[12px] text-white/80 transition-colors hover:border-[#9a88fc]/50 hover:text-white',
                              focusRing,
                            )}
                          >
                            {target.name}
                            <ArrowUpRight className="size-3 text-[#9a88fc]" aria-hidden />
                            <span className="sr-only">(view layer)</span>
                          </button>
                        ) : null;
                      })}
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl border border-[#f0b45c]/25 bg-[#f0b45c]/[0.05] p-3.5">
                  <dt className="da-mono flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-[#fcd9a4] uppercase">
                    <AlertTriangle className="size-3" aria-hidden /> When it’s absent
                  </dt>
                  <dd className="mt-1 text-[14px] leading-relaxed text-white/75">{layer.absent}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
