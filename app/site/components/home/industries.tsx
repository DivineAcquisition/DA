'use client';

import { useId, useState } from 'react';
import { ChevronDown, Handshake, Workflow } from 'lucide-react';

import { INDUSTRY_EXAMPLES, INDUSTRY_SECTION } from '@/lib/site/home';
import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { focusRing, onTabKeys } from '../corporate/parts';

/** One industry at a time: a labelled select on phones, a tab list beside the examples on larger screens. */
export function IndustryPicker() {
  const [index, setIndex] = useState(0);
  const base = useId();
  const current = INDUSTRY_EXAMPLES[index];
  const select = (next: number) => {
    if (next === index) return;
    setIndex(next);
    track('function_view', { industry: INDUSTRY_EXAMPLES[next].id });
  };
  const examples = [
    { name: 'Customer acquisition', text: current.acquisition, icon: Handshake },
    { name: 'Business operations', text: current.operations, icon: Workflow },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-8">
      <div className="md:hidden">
        <label htmlFor={`${base}-select`} className="text-sm font-medium text-[#c3b6fe]">
          {INDUSTRY_SECTION.selectLabel}
        </label>
        <div className="relative mt-2">
          <select
            id={`${base}-select`}
            value={index}
            onChange={(event) => select(Number(event.target.value))}
            className={cn('h-13 w-full appearance-none rounded-xl border border-[#9a88fc]/35 bg-[#15131f] pr-11 pl-4 text-base text-white', focusRing)}
          >
            {INDUSTRY_EXAMPLES.map((industry, i) => (
              <option key={industry.id} value={i}>
                {industry.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-[#c3b6fe]" aria-hidden />
        </div>
      </div>

      <div role="tablist" aria-label="Industry" aria-orientation="vertical" className="hidden flex-col gap-1 md:flex">
        {INDUSTRY_EXAMPLES.map((industry, i) => (
          <button
            key={industry.id}
            id={`${base}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => onTabKeys(event, i, INDUSTRY_EXAMPLES.length, select)}
            className={cn(
              'flex min-h-12 items-center rounded-xl px-4 text-left text-base transition-colors',
              focusRing,
              i === index ? 'bg-[#5a23fc] font-medium text-white' : 'text-white/75 hover:bg-[#1c1828] hover:text-white',
            )}
          >
            {industry.label}
          </button>
        ))}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-live="polite" aria-label={current.label} className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {examples.map((example) => (
          <div key={example.name} className="da-panel flex flex-col rounded-2xl p-6 sm:p-7">
            <h3 className="flex items-center gap-3 text-base font-medium text-[#c3b6fe]">
              <example.icon className="size-[18px]" aria-hidden />
              {example.name}
            </h3>
            <p className="da-display mt-5 min-h-[4.2em] text-xl leading-snug text-pretty text-white lg:mt-auto lg:min-h-[7em] lg:pt-10 lg:text-[1.45rem]">{example.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
