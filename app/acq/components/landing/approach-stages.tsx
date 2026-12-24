'use client';

import { useInView } from 'motion/react';
import { useRef } from 'react';

import { LANDING_APPROACH } from '@/lib/acq/landing-content';
import { cn } from '@/lib/utils';

/** Four stages joined by one line that fills as the section arrives. */
export function ApproachStages() {
  const ref = useRef<HTMLOListElement>(null);
  const on = useInView(ref, { once: true, amount: 0.3 });
  return (
    <ol ref={ref} className="grid gap-0 lg:grid-cols-4 lg:gap-6">
      {LANDING_APPROACH.stages.map((stage, i) => (
        <li key={stage.name} className="relative flex gap-5 pb-9 last:pb-0 lg:block lg:pb-0">
          <div className="flex flex-col items-center lg:flex-row">
            <span
              className={cn(
                'da-display relative z-[1] flex size-12 shrink-0 items-center justify-center rounded-2xl text-[15px] font-semibold tabular-nums transition-[background-color,color,box-shadow] duration-500',
                on ? 'bg-[#5a23fc] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_14px_40px_-12px_#5a23fc]' : 'bg-[#1c1828] text-[#b8b1d0]',
              )}
              style={{ transitionDelay: `${i * 260}ms` }}
            >
              {stage.number}
            </span>
            {i < LANDING_APPROACH.stages.length - 1 ? (
              <span aria-hidden className="absolute top-12 bottom-0 left-6 w-px bg-[#2b2440] lg:top-6 lg:right-[-1.5rem] lg:bottom-auto lg:left-12 lg:h-px lg:w-auto">
                <span
                  className={cn(
                    'absolute inset-0 origin-top bg-[#9a88fc] transition-transform duration-500 lg:origin-left',
                    on ? 'scale-100' : 'scale-y-0 lg:scale-x-0 lg:scale-y-100',
                  )}
                  style={{ transitionDelay: `${160 + i * 260}ms` }}
                />
              </span>
            ) : null}
          </div>
          <div className="lg:mt-6 lg:pr-4">
            <h3 className="da-display text-2xl font-semibold text-white">{stage.name}</h3>
            <p className="mt-2 text-base leading-relaxed text-[#b8b1d0]">{stage.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
