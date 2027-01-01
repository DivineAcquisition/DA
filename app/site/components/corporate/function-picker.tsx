'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { APPLICATIONS_PAGE } from '@/lib/site/corporate';
import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { FUNCTIONS } from './data';
import { focusRing, onTabKeys } from './parts';

const anchor = (href: string) => href.split('#')[1] ?? '';

/**
 * One business function at a time, like the homepage's industry picker: a
 * select on phones, a tab list beside the panel on larger screens. Links such
 * as /applications#revenue-operations open on that function.
 */
export function FunctionPicker() {
  const [index, setIndex] = useState(0);
  const base = useId();
  const root = useRef<HTMLDivElement>(null);
  const select = (next: number) => {
    if (next === index) return;
    setIndex(next);
    track('function_view', { function: FUNCTIONS[next].key });
  };

  useEffect(() => {
    const open = () => {
      const found = FUNCTIONS.findIndex((fn) => anchor(fn.href) === window.location.hash.slice(1));
      if (found < 0) return;
      setIndex(found);
      root.current?.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  return (
    <div ref={root} className="grid scroll-mt-28 gap-5 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.7fr)] lg:gap-8">
      <div className="md:hidden">
        <label htmlFor={`${base}-select`} className="text-sm font-medium text-[#c3b6fe]">
          {APPLICATIONS_PAGE.selectLabel}
        </label>
        <div className="relative mt-2">
          <select
            id={`${base}-select`}
            value={index}
            onChange={(event) => select(Number(event.target.value))}
            className={cn('h-13 w-full appearance-none rounded-xl border border-[#9a88fc]/35 bg-[#15131f] pr-11 pl-4 text-base text-white', focusRing)}
          >
            {FUNCTIONS.map((fn, i) => (
              <option key={fn.key} value={i}>
                {fn.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-[#c3b6fe]" aria-hidden />
        </div>
      </div>

      <div role="tablist" aria-label="Business function" aria-orientation="vertical" className="hidden flex-col gap-1 md:flex">
        {FUNCTIONS.map((fn, i) => (
          <button
            key={fn.key}
            id={`${base}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => onTabKeys(event, i, FUNCTIONS.length, select)}
            className={cn(
              'flex min-h-12 items-center rounded-xl px-4 text-left text-base transition-colors',
              focusRing,
              i === index ? 'bg-[#5a23fc] font-medium text-white' : 'text-white/75 hover:bg-[#1c1828] hover:text-white',
            )}
          >
            {fn.label}
          </button>
        ))}
      </div>

      <div>
        {FUNCTIONS.map((fn, i) => (
          <div key={fn.key} id={`${base}-panel-${i}`} role="tabpanel" aria-label={fn.label} hidden={i !== index} className="da-panel rounded-[24px] p-6 sm:p-8 lg:min-h-[27rem]">
            <h2 className="da-display max-w-2xl text-xl leading-snug font-medium text-pretty text-white sm:text-2xl">{fn.summary}</h2>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
              {[
                { label: APPLICATIONS_PAGE.problemsLabel, items: fn.problems, tone: 'text-[#b9b3d2]' },
                { label: APPLICATIONS_PAGE.applicationsLabel, items: fn.applications, tone: 'text-white' },
              ].map((list) => (
                <div key={list.label}>
                  <h3 className="text-base font-medium text-[#c3b6fe]">{list.label}</h3>
                  <ul className="mt-3">
                    {list.items.map((item) => (
                      <li key={item} className={cn('border-t border-[#9a88fc]/15 py-3 text-base leading-snug text-pretty', list.tone)}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
