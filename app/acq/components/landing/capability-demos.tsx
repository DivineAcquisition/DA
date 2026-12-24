'use client';

import { Check, FileText, Minus, X } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import { DemoWindow, reveal, usePlayOnce } from './demo-window';

/* One demonstration per capability. All of it is synthetic data. */

const body = 'flex flex-1 flex-col p-4 sm:p-6';
const frame = 'flex h-full min-h-[33rem] flex-col';

/* ── Acquisition ─────────────────────────────────────────────────────────── */

const PROSPECTS = [
  { name: 'Property management group', detail: '14 buildings, 6 miles away', checks: [true, true, true] },
  { name: 'Dental practice', detail: 'Opening a second location', checks: [true, true, true] },
  { name: 'Warehouse operator', detail: 'Outside your service area', checks: [true, false, true] },
  { name: 'Restaurant group', detail: 'Three sites, one recently renovated', checks: [true, true, true] },
] as const;
const CRITERIA = ['Right size', 'In your area', 'Likely need'] as const;

export function AcquisitionDemo() {
  const { ref, step, done, replay } = usePlayOnce(9, 480);
  return (
    <div ref={ref} className="h-full">
      <DemoWindow title="Finding new opportunities" done={done} replay={replay} className={frame}>
        <div className={body}>
          <ul className="flex flex-1 flex-col gap-3">
            {PROSPECTS.map((prospect, i) => {
              const fit = prospect.checks.every(Boolean);
              const judged = step >= 5 + Math.min(i, 3);
              return (
                <li
                  key={prospect.name}
                  className={cn(
                    'flex flex-1 flex-col justify-center rounded-2xl bg-[#1c1828] px-4 py-3.5 transition-[opacity,box-shadow] duration-500 sm:px-5',
                    judged && fit && 'shadow-[inset_0_0_0_1.5px_rgba(82,214,164,0.45)]',
                    judged && !fit && 'opacity-55',
                  )}
                >
                  <div className={reveal(step >= i + 1)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-white">{prospect.name}</p>
                        <p className="mt-0.5 text-[13px] text-[#b8b1d0]">{prospect.detail}</p>
                      </div>
                      <span className={cn('shrink-0 text-[13px] font-semibold', fit ? 'text-[#7ff0c6]' : 'text-[#ff9c9c]', reveal(judged))}>{fit ? 'Qualified' : 'Not a fit'}</span>
                    </div>
                    <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                      {CRITERIA.map((label, c) => (
                        <li key={label} className="flex items-center gap-1.5 text-[13px] text-white/85">
                          {prospect.checks[c] ? <Check className="size-3.5 text-[#7ff0c6]" aria-hidden /> : <X className="size-3.5 text-[#ff9c9c]" aria-hidden />}
                          <span className="sr-only">{prospect.checks[c] ? 'Yes: ' : 'No: '}</span>
                          {label}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={cn('mt-4 rounded-2xl bg-[#5a23fc] px-5 py-4 text-[15px] font-medium text-white', reveal(step >= 9))}>3 qualified opportunities ready for your sales team</p>
        </div>
      </DemoWindow>
    </div>
  );
}

/* ── Conversion: the follow-up workflow ──────────────────────────────────── */

const STATUSES = [
  { id: 'purchased', label: 'Already purchased', action: 'Stop follow-up' },
  { id: 'interested', label: 'Still interested', action: 'Prepare personalized follow-up' },
  { id: 'uncertain', label: 'Uncertain', action: 'Request human review' },
] as const;
type Status = (typeof STATUSES)[number]['id'];

const NOTES: Record<Status, string> = {
  purchased: 'The customer has already bought, so the system stops and nobody gets an unwanted message.',
  interested: 'The system drafts the message. Your sales team approves it before anything is sent.',
  uncertain: 'When the history is unclear, the system asks a person instead of guessing.',
};

function Node({ on, dim, children }: { on: boolean; dim?: boolean; children: string }) {
  return (
    <div
      className={cn(
        'mx-auto flex min-h-11 w-full max-w-[17rem] items-center justify-center rounded-xl px-3 py-2 text-center text-sm leading-tight font-medium transition-[background-color,box-shadow,color,opacity] duration-500',
        on ? 'bg-[#3b2494] text-white shadow-[inset_0_0_0_1.5px_#8a6cff]' : 'bg-[#1c1828] text-[#b8b1d0]',
        dim && 'opacity-45',
      )}
    >
      {children}
    </div>
  );
}

function Line({ on }: { on: boolean }) {
  return (
    <span aria-hidden className="relative mx-auto block h-5 w-0.5 bg-[#2b2440]">
      <span className={cn('absolute inset-0 origin-top bg-[#9a88fc] transition-transform duration-300', on ? 'scale-y-100' : 'scale-y-0')} />
    </span>
  );
}

export function ConversionDemo() {
  const { ref, step, done, replay } = usePlayOnce(8, 560);
  const [status, setStatus] = useState<Status>('interested');
  const branch = STATUSES.findIndex((item) => item.id === status);
  const interested = status === 'interested';
  const forks = ['M150 0 V10 Q150 22 138 22 H62 Q50 22 50 34 V44', 'M150 0 V44', 'M150 0 V10 Q150 22 162 22 H238 Q250 22 250 34 V44'];

  return (
    <div ref={ref} className="h-full">
      <DemoWindow
        title="Recovering an open proposal"
        done={done}
        replay={() => {
          setStatus('interested');
          replay();
        }}
        className={frame}
      >
        <div className={body}>
          <Node on={step >= 1}>Outstanding proposal</Node>
          <Line on={step >= 2} />
          <Node on={step >= 2}>AI reviews customer history</Node>
          <Line on={step >= 3} />
          <Node on={step >= 3}>Customer status</Node>
          <svg viewBox="0 0 300 44" preserveAspectRatio="none" className="block h-9 w-full" aria-hidden>
            {forks.map((d, i) => (
              <path key={d} d={d} fill="none" stroke="#2b2440" strokeWidth="2" vectorEffect="non-scaling-stroke" className={i === branch && step >= 4 ? 'opacity-0' : undefined} />
            ))}
            {forks.map((d, i) => (
              <path key={`on-${d}`} d={d} fill="none" stroke="#9a88fc" strokeWidth="2" vectorEffect="non-scaling-stroke" className={cn('transition-opacity duration-500', i === branch && step >= 4 ? 'opacity-100' : 'opacity-0')} />
            ))}
          </svg>
          <div role="group" aria-label="Choose a customer status" className="grid grid-cols-3 gap-2 sm:gap-3">
            {STATUSES.map((item) => {
              const chosen = item.id === status && step >= 4;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === status}
                  onClick={() => setStatus(item.id)}
                  className={cn(
                    'flex cursor-pointer flex-col overflow-hidden rounded-xl text-left transition-[background-color,box-shadow] duration-500 outline-none focus-visible:ring-2 focus-visible:ring-[#b59aff]',
                    chosen ? 'bg-[#3b2494] shadow-[inset_0_0_0_1.5px_#8a6cff]' : 'bg-[#1c1828] shadow-[inset_0_0_0_1px_rgba(154,136,252,0.2)] hover:bg-[#262036]',
                  )}
                >
                  <span className={cn('px-2.5 pt-2.5 text-[13px] leading-tight font-semibold sm:px-3.5', chosen ? 'text-[#c9baff]' : 'text-[#aaa4c4]')}>{item.label}</span>
                  <span className={cn('px-2.5 pt-1 pb-3 text-[13px] leading-snug font-medium sm:px-3.5 sm:text-sm', chosen ? 'text-white' : 'text-[#b8b1d0]')}>{item.action}</span>
                </button>
              );
            })}
          </div>
          <Line on={interested && step >= 6} />
          <Node on={interested && step >= 6} dim={!interested}>
            Sales team approval
          </Node>
          <Line on={interested && step >= 7} />
          <Node on={interested && step >= 7} dim={!interested}>
            Track customer response
          </Node>
          <p aria-live="polite" className={cn('mt-auto pt-5 text-sm leading-relaxed text-[#c9c3de]', reveal(step >= 8))}>
            {NOTES[status]}
          </p>
        </div>
      </DemoWindow>
    </div>
  );
}

/* ── Retention ───────────────────────────────────────────────────────────── */

const CUSTOMERS = [
  { name: 'Office tenant, monthly service', signal: 'Usually books every 30 days. Last booked 52 days ago.', ticks: [1, 1, 1, 1, 1, 0, 0], kind: 'At risk', action: 'Check in this week', tone: 'risk' },
  { name: 'Homeowner, three jobs this year', signal: 'Repeat customer with no maintenance plan.', ticks: [0, 1, 0, 1, 0, 1, 0], kind: 'Room to grow', action: 'Offer a maintenance plan', tone: 'grow' },
  { name: 'Restaurant, seasonal booking', signal: 'Booked last spring and the spring before.', ticks: [0, 1, 0, 0, 1, 0, 0], kind: 'Due again', action: 'Send a reminder', tone: 'due' },
] as const;
const TONE = { risk: 'text-[#ff9c9c]', grow: 'text-[#7ff0c6]', due: 'text-[#f5c67c]' } as const;

export function RetentionDemo() {
  const { ref, step, done, replay } = usePlayOnce(7, 560);
  return (
    <div ref={ref} className="h-full">
      <DemoWindow title="Keeping the customers you have" done={done} replay={replay} className={frame}>
        <ul className={cn(body, 'gap-3')}>
          {CUSTOMERS.map((customer, i) => {
            const flagged = step >= i + 4;
            return (
              <li key={customer.name} className="flex flex-1 flex-col justify-center rounded-2xl bg-[#1c1828] p-4 sm:px-5">
                <div className={reveal(step >= i + 1)}>
                  <p className="text-[15px] font-semibold text-white">{customer.name}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#b8b1d0]">{customer.signal}</p>
                  <div aria-hidden className="mt-3 flex items-center gap-1.5">
                    {customer.ticks.map((tick, t) => (
                      <span
                        key={t}
                        className={cn(
                          'h-2 flex-1 rounded-full transition-colors duration-500',
                          tick ? 'bg-[#8a6cff]' : customer.tone === 'risk' && t > 4 && flagged ? 'bg-[#f87171]' : 'bg-[#2f2845]',
                        )}
                      />
                    ))}
                  </div>
                </div>
                <div className={cn('mt-3 flex flex-wrap items-center justify-between gap-2', reveal(flagged))}>
                  <span className={cn('text-sm font-semibold', TONE[customer.tone])}>{customer.kind}</span>
                  <span className="rounded-lg bg-[#5a23fc] px-3 py-1.5 text-[13px] font-medium text-white">{customer.action}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </DemoWindow>
    </div>
  );
}

/* ── Operations ──────────────────────────────────────────────────────────── */

const LINES = [
  ['Supplier', 'Northside Supply'],
  ['Job', 'Unit 204 repair'],
  ['Total', '$1,240.00'],
  ['Due', 'March 14'],
] as const;
const SYSTEMS = ['Accounting', 'Job record', 'Payment schedule'] as const;

export function OperationsDemo() {
  const { ref, step, done, replay } = usePlayOnce(9, 460);
  return (
    <div ref={ref} className="h-full">
      <DemoWindow title="Processing a supplier invoice" done={done} replay={replay} className={frame}>
        <div className={cn(body, 'gap-4')}>
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#f4f1fb] p-5 text-[#1a1530]">
              <p className="flex items-center gap-2 text-[15px] font-semibold">
                <FileText className="size-4 text-[#5a23fc]" aria-hidden />
                Invoice received
              </p>
              <dl className="mt-4 flex flex-col gap-1.5">
                {LINES.map(([label, value], i) => (
                  <div key={label} className={cn('-mx-2 rounded-lg px-2 py-1.5 transition-colors duration-500', step >= i + 1 ? 'bg-[#d9ccff]' : 'bg-transparent')}>
                    <dt className="text-xs text-[#5b5178]">{label}</dt>
                    <dd className="text-[15px] font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col rounded-2xl bg-[#1c1828] p-5">
              <p className="text-[15px] font-semibold text-white">Updated once, everywhere</p>
              <ul className="mt-4 flex flex-1 flex-col justify-around gap-3">
                {SYSTEMS.map((system, i) => {
                  const on = step >= i + 5;
                  return (
                    <li key={system} className="flex items-center gap-3">
                      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-500', on ? 'bg-[#52d6a4] text-[#0b3324]' : 'bg-[#2f2845] text-[#8b84a6]')}>
                        {on ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <Minus className="size-4" aria-hidden />}
                      </span>
                      <span className={cn('text-[15px] font-medium transition-colors duration-500', on ? 'text-white' : 'text-[#aaa4c4]')}>{system}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <div className="rounded-2xl bg-[#1c1828] p-5">
            <p className="text-[15px] font-semibold text-white">Manual steps per invoice</p>
            {[
              { label: 'Before', value: 9, on: step >= 1, bar: 'bg-[#f0b45c]' },
              { label: 'After', value: 1, on: step >= 8, bar: 'bg-[#52d6a4]' },
            ].map((row) => (
              <div key={row.label} className="mt-3 grid grid-cols-[3.25rem_1fr_1.25rem] items-center gap-3 text-sm">
                <span className="text-[#b8b1d0]">{row.label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-[#2f2845]">
                  <span className={cn('block h-full origin-left rounded-full transition-transform duration-700', row.bar)} style={{ transform: `scaleX(${row.on ? row.value / 9 : 0})` }} />
                </span>
                <span className={cn('text-right font-semibold text-white tabular-nums', reveal(row.on))}>{row.value}</span>
              </div>
            ))}
            <p className={cn('mt-3 text-[13px] text-[#c9c3de]', reveal(step >= 9))}>The step that stays: a person approves the payment.</p>
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}
