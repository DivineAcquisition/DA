'use client';

import { useId, useState, type CSSProperties } from 'react';

import { ButtonLink } from '@/app/site/components/primitives';
import { LANDING_CALCULATOR, LANDING_SCHEDULE_ANCHOR } from '@/lib/acq/landing-content';
import {
  formatCustomers,
  formatDollars,
  OPPORTUNITY_DEFAULTS,
  OPPORTUNITY_LIMITS,
  opportunityImpact,
  setField,
  type OpportunityField,
  type OpportunityInputs,
} from '@/lib/acq/opportunity';
import { cn } from '@/lib/utils';

const FIELDS: { field: OpportunityField; label: string; prefix?: string; suffix?: string }[] = [
  { field: 'opportunities', label: 'Monthly sales opportunities' },
  { field: 'currentRate', label: 'Current conversion rate', suffix: '%' },
  { field: 'targetRate', label: 'Target conversion rate', suffix: '%' },
  { field: 'profitPerCustomer', label: 'Gross profit per customer', prefix: '$' },
];

function Field({
  field,
  label,
  prefix,
  suffix,
  inputs,
  onChange,
}: (typeof FIELDS)[number] & { inputs: OpportunityInputs; onChange: (field: OpportunityField, value: number) => void }) {
  const id = useId();
  const value = inputs[field];
  const { min, max, step } = OPPORTUNITY_LIMITS[field];
  // What is being typed, so a half-finished number is not corrected mid-entry.
  const [draft, setDraft] = useState<string | null>(null);

  const shown = draft ?? value.toLocaleString('en-US');

  function commit() {
    if (draft === null) return;
    const typed = Number(draft.replace(/[^\d.]/g, ''));
    if (draft.trim() !== '' && Number.isFinite(typed)) onChange(field, typed);
    setDraft(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-medium text-white">
          {label}
        </label>
        <span className="flex h-11 min-w-24 shrink-0 items-center justify-end rounded-xl bg-[#0f0d17] px-3.5 text-[17px] font-semibold text-white shadow-[inset_0_0_0_1px_rgba(154,136,252,0.3)] focus-within:shadow-[inset_0_0_0_2px_#9a88fc]">
          {prefix}
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            value={shown}
            onFocus={(event) => {
              setDraft(String(value));
              const target = event.currentTarget;
              requestAnimationFrame(() => target.select());
            }}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
            style={{ width: `${Math.max(2, shown.length) + 0.4}ch` }}
            className="bg-transparent text-right tabular-nums outline-none"
          />
          {suffix}
        </span>
      </div>
      <input
        type="range"
        aria-label={`${label} slider`}
        aria-valuetext={`${prefix ?? ''}${value.toLocaleString('en-US')}${suffix ?? ''}`}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(field, Number(event.target.value))}
        className="lp-range mt-1.5"
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </div>
  );
}

/** One square per 1% of opportunities: won today, won with the improvement, not won. */
function HundredGrid({ current, target }: { current: number; target: number }) {
  return (
    <figure>
      <div
        role="img"
        aria-label={`Of every 100 opportunities: ${current} won today, ${target - current} more at the target rate, ${100 - target} not won.`}
        className="grid grid-cols-20 gap-[3px] sm:gap-1.5"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className={cn(
              'aspect-square rounded-[3px] transition-[background-color,box-shadow] duration-300 sm:rounded-[5px]',
              i < current ? 'bg-[#6b3bff]' : i < target ? 'bg-[#52d6a4] shadow-[0_0_14px_rgba(82,214,164,0.55)]' : 'bg-[#2a2440]',
            )}
          />
        ))}
      </div>
      <figcaption className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-[#c9c3de]">
        <span className="flex items-center gap-2">
          <i aria-hidden className="size-2.5 rounded-[3px] bg-[#6b3bff]" />
          Won today
        </span>
        <span className="flex items-center gap-2">
          <i aria-hidden className="size-2.5 rounded-[3px] bg-[#52d6a4]" />
          Won at your target
        </span>
        <span className="text-[#aaa4c4]">Out of every 100 opportunities</span>
      </figcaption>
    </figure>
  );
}

export function OpportunityCalculator() {
  const [inputs, setInputs] = useState(OPPORTUNITY_DEFAULTS);
  const impact = opportunityImpact(inputs);
  const change = (field: OpportunityField, value: number) => setInputs((now) => setField(now, field, value));

  return (
    <div className="da-panel overflow-hidden rounded-3xl">
      <h3 className="da-display border-b border-[#9a88fc]/12 px-5 py-4 text-[17px] font-semibold text-white sm:px-8">{LANDING_CALCULATOR.name}</h3>
      <div className="grid lg:grid-cols-[1fr_1.12fr]">
        <div className="flex flex-col justify-center gap-6 p-5 sm:p-8">
          {FIELDS.map((item) => (
            <Field key={item.field} {...item} inputs={inputs} onChange={change} />
          ))}
        </div>
        <div className="flex flex-col gap-7 border-t border-[#9a88fc]/12 bg-[#100e18] p-5 sm:p-8 lg:border-t-0 lg:border-l">
          <HundredGrid current={inputs.currentRate} target={inputs.targetRate} />
          <dl aria-live="polite" className="grid grid-cols-2 gap-x-4 gap-y-6">
            <div>
              <dt className="text-sm text-[#b8b1d0]">Additional monthly customers</dt>
              <dd className="da-display mt-1 text-2xl font-semibold text-white tabular-nums sm:text-[1.75rem]">{formatCustomers(impact.customers)}</dd>
            </div>
            <div>
              <dt className="text-sm text-[#b8b1d0]">Additional monthly gross profit</dt>
              <dd className="da-display mt-1 text-2xl font-semibold text-white tabular-nums sm:text-[1.75rem]">{formatDollars(impact.monthlyProfit)}</dd>
            </div>
            <div className="col-span-2 rounded-2xl bg-gradient-to-b from-[#6d3dff] to-[#4b16e3] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] sm:p-6">
              <dt className="text-[15px] text-white/90">Additional annual gross profit</dt>
              <dd className="da-display mt-0.5 text-[2.75rem] leading-none font-semibold text-white tabular-nums sm:text-6xl">{formatDollars(impact.annualProfit)}</dd>
            </div>
          </dl>
          <div className="flex flex-col items-start gap-5">
            <p className="text-[13px] leading-relaxed text-[#b8b1d0]">{LANDING_CALCULATOR.disclaimer}</p>
            <ButtonLink href={LANDING_SCHEDULE_ANCHOR} cta="assess_my_business" placement="calculator">
              {LANDING_CALCULATOR.cta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
