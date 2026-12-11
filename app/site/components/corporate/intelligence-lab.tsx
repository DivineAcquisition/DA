'use client';

import { useId, useState } from 'react';

import { cn } from '@/lib/utils';

import { AgentDemo } from './agent-demo';
import { DocumentDemo } from './document-demo';
import { InfrastructureDemo } from './infrastructure-demo';
import { SimBadge, focusRing, onTabKeys } from './parts';

const DEMOS = [
  {
    key: 'document',
    tab: 'A · Document processing',
    description: 'A supplier invoice is read, validated against business records, and a mismatch is resolved by a human reviewer.',
  },
  {
    key: 'agent',
    tab: 'B · Agentic coordination',
    description: 'A coordinator delegates to three specialized agents working through granted tools, then waits for human approval.',
  },
  {
    key: 'infrastructure',
    tab: 'C · Business infrastructure',
    description: 'One business event runs a defined workflow across systems, with a permission boundary and an append-only audit history.',
  },
] as const;

/** Three demonstrations behind accessible tabs; only the selected one is mounted. */
export function IntelligenceLab({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const base = useId();
  const current = DEMOS[index];

  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div role="tablist" aria-label="Demonstrations" className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1">
          {DEMOS.map((demo, i) => (
            <button
              key={demo.key}
              id={`${base}-tab-${demo.key}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls={`${base}-panel`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={(event) => onTabKeys(event, i, DEMOS.length, setIndex)}
              className={cn(
                'da-mono shrink-0 rounded-xl border px-3.5 py-2.5 text-[11.5px] tracking-[0.08em] whitespace-nowrap uppercase transition-colors',
                focusRing,
                i === index
                  ? 'border-[#9a88fc]/50 bg-[#1e1930] text-white shadow-[0_0_36px_-18px_rgba(154,136,252,0.9)]'
                  : 'border-[#9a88fc]/12 bg-[#13111b] text-white/55 hover:border-[#9a88fc]/30 hover:text-white',
              )}
            >
              {demo.tab}
            </button>
          ))}
        </div>
        <SimBadge className="self-start md:self-auto" />
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${current.key}`} className="mt-4 min-w-0">
        <p className="mb-4 max-w-3xl text-[15px] leading-relaxed text-[#aaa4c4]">{current.description}</p>
        {current.key === 'document' ? <DocumentDemo /> : current.key === 'agent' ? <AgentDemo /> : <InfrastructureDemo />}
      </div>
    </div>
  );
}
