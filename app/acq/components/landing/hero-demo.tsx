'use client';

import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import { DemoWindow, reveal, usePlayOnce } from './demo-window';

/* The opportunity assessment window: find opportunities, size the best one, recommend
   what to build. The numbers follow the video and the calculator below. */

const STAGES = [
  { name: 'Identify', from: 1, to: 5 },
  { name: 'Analyze', from: 6, to: 7 },
  { name: 'Recommend', from: 8, to: 10 },
] as const;

const FOUND = [
  { name: 'Estimate follow-up', signal: '80 of 100 estimates never get a second contact', level: 100, label: 'High' },
  { name: 'Inquiry response', signal: 'New inquiries wait five hours for a reply', level: 62, label: 'Medium' },
  { name: 'Invoice entry', signal: 'The same details are typed into three systems', level: 48, label: 'Medium' },
  { name: 'Website chatbot', signal: 'Few repeat questions to answer', level: 14, label: 'Low' },
] as const;

const PLAN = ['Reads each open estimate and its history', 'Drafts a personal follow-up for approval', 'Books interested customers with your team'] as const;

export function HeroDemo() {
  const { ref, step, done, replay } = usePlayOnce(10, 620);
  const chosen = step >= 5;

  return (
    <div ref={ref}>
      <DemoWindow title="Opportunity assessment" done={done} replay={replay} className="shadow-[0_0_120px_-30px_rgba(90,35,252,0.9)]">
        <ol className="grid grid-cols-3 gap-3 px-5 pt-5 sm:gap-5 sm:px-6">
          {STAGES.map((stage) => {
            const share = Math.min(1, Math.max(0, (step - stage.from + 1) / (stage.to - stage.from + 1)));
            return (
              <li key={stage.name}>
                <span className="block h-1 overflow-hidden rounded-full bg-[#2b2440]">
                  <span
                    className="block h-full origin-left rounded-full bg-gradient-to-r from-[#7446ff] to-[#b59aff] transition-transform duration-500"
                    style={{ transform: `scaleX(${share})` }}
                  />
                </span>
                <span className={cn('mt-2.5 block text-sm font-medium transition-colors duration-300', share > 0 ? 'text-white' : 'text-[#8b84a6]')}>{stage.name}</span>
              </li>
            );
          })}
        </ol>

        <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[1.08fr_1fr]">
          <ul className="flex flex-col gap-2.5">
            {FOUND.map((row, i) => {
              const on = step >= i + 1;
              const top = chosen && i === 0;
              return (
                <li
                  key={row.name}
                  className={cn(
                    'flex flex-1 items-center gap-4 rounded-2xl px-4 py-3.5 transition-[background-color,box-shadow,opacity] duration-500 sm:px-5',
                    top ? 'bg-[#2a1c63] shadow-[inset_0_0_0_1.5px_#7c5cff]' : 'bg-[#1c1828]',
                    chosen && !top && 'opacity-80',
                  )}
                >
                  <div className={cn('min-w-0 flex-1', reveal(on))}>
                    <p className="text-[15px] font-semibold text-white">{row.name}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-[#b8b1d0]">{row.signal}</p>
                  </div>
                  <div className={cn('w-[72px] shrink-0 sm:w-24', reveal(on))}>
                    <p className="text-right text-[13px] font-medium text-white/85">{row.label}</p>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#352c50]">
                      <span
                        className={cn('block h-full origin-left rounded-full transition-transform delay-150 duration-700', i === 0 ? 'bg-[#52d6a4]' : 'bg-[#9a88fc]')}
                        style={{ transform: `scaleX(${on ? row.level / 100 : 0})` }}
                      />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-2xl bg-[#1c1828] p-5">
              <div className={reveal(step >= 6)}>
                <p className="text-[13px] text-[#b8b1d0]">3 more customers a month, $2,000 gross profit each</p>
                <p className="da-display mt-1 text-[1.75rem] leading-tight font-semibold text-white tabular-nums">
                  $72,000 <span className="text-base font-medium text-[#b8b1d0]">a year, potentially</span>
                </p>
              </div>
              <div aria-hidden className="mt-4 flex h-20 items-end gap-1.5">
                {Array.from({ length: 12 }, (_, i) => (
                  <span
                    key={i}
                    className="flex-1 origin-bottom rounded-t-[5px] rounded-b-[2px] bg-gradient-to-t from-[#5a23fc] to-[#a792ff] transition-transform duration-700 ease-out"
                    style={{ height: `${((i + 1) / 12) * 100}%`, transform: `scaleY(${step >= 7 ? 1 : 0})`, transitionDelay: `${i * 35}ms` }}
                  />
                ))}
              </div>
              <p className={cn('mt-3 text-xs text-[#aaa4c4]', reveal(step >= 7))}>Before implementation and operating costs</p>
            </div>

            <div
              className={cn(
                'rounded-2xl p-5 transition-[background-color,box-shadow] duration-500',
                step >= 8 ? 'bg-[#15302b] shadow-[inset_0_0_0_1.5px_rgba(82,214,164,0.5)]' : 'bg-[#1c1828]',
              )}
            >
              <div className={reveal(step >= 8)}>
                <p className="text-[13px] font-medium text-[#7ff0c6]">Build first</p>
                <p className="da-display mt-0.5 text-lg font-semibold text-white">Estimate follow-up system</p>
              </div>
              <ul className="mt-3 flex flex-col gap-2">
                {PLAN.map((line, i) => (
                  <li key={line} className={cn('flex gap-2.5 text-sm leading-snug text-white/90', reveal(step >= 9 + Math.min(i, 1)))}>
                    <Check className="mt-0.5 size-4 shrink-0 text-[#7ff0c6]" aria-hidden />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}
