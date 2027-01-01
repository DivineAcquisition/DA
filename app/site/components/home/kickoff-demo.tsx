'use client';

import { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, FileImage, Minus, RotateCcw } from 'lucide-react';

import { KICKOFF, type FieldState } from '@/lib/site/home';
import { cn } from '@/lib/utils';

import { track } from '../analytics';
import { EdgeRing, focusRing, onTabKeys } from '../corporate/parts';

/*
 * One inquiry, shown twice: how it travels today and how it travels with the
 * system. Adapted from the disconnected/coordinated walkthrough. It only moves
 * when the visitor moves it, and every step stays readable as plain text.
 */

const FIELD: Record<FieldState, { icon: typeof Check; className: string }> = {
  good: { icon: Check, className: 'text-[#a7f3d0]' },
  warn: { icon: CircleAlert, className: 'text-[#fcd9a4]' },
  idle: { icon: Minus, className: 'text-white/60' },
};

function Field({ name, value, state }: { name: string; value: string; state: FieldState }) {
  const Icon = FIELD[state].icon;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#9a88fc]/12 py-3.5">
      <dt className="text-sm text-white/65">{name}</dt>
      <dd key={value} className={cn('da-enter flex items-center gap-2 text-[15px] font-medium', FIELD[state].className)}>
        <Icon className="size-4 shrink-0" aria-hidden />
        {value}
      </dd>
    </div>
  );
}

const control = cn(
  'inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#9a88fc]/30 bg-[#1c1828] px-1 text-sm font-medium text-white transition-colors hover:border-[#c3b6fe]/60 disabled:cursor-not-allowed disabled:border-[#9a88fc]/15 disabled:text-white/40 sm:gap-2 sm:px-4',
  focusRing,
);

export function KickoffDemo() {
  const [modeIndex, setModeIndex] = useState(0);
  const [step, setStep] = useState(0);
  const base = useId();
  const mode = KICKOFF.modes[modeIndex];
  const last = mode.steps.length - 1;
  const current = mode.steps[step];
  const done = step === last;

  const selectMode = (next: number) => {
    if (next === modeIndex) return;
    setModeIndex(next);
    setStep(0);
    track('challenge_toggle', { demo: 'kickoff', mode: KICKOFF.modes[next].key });
  };
  const go = (next: number) => {
    setStep(next);
    track('demo_step', { demo: 'kickoff', mode: mode.key, step: next + 1 });
  };

  return (
    <div className="da-panel relative overflow-hidden rounded-[24px]">
      <div className="flex flex-col gap-4 border-b border-[#9a88fc]/15 bg-[#120f1b] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div role="tablist" aria-label="Compare" className="grid grid-cols-2 gap-1 rounded-xl border border-[#9a88fc]/25 bg-[#0b0a11] p-1">
          {KICKOFF.modes.map((item, i) => (
            <button
              key={item.key}
              id={`${base}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === modeIndex}
              aria-controls={`${base}-panel`}
              tabIndex={i === modeIndex ? 0 : -1}
              onClick={() => selectMode(i)}
              onKeyDown={(event) => onTabKeys(event, i, KICKOFF.modes.length, selectMode)}
              className={cn('min-h-11 rounded-lg px-4 text-[15px] font-medium transition-colors sm:px-6', focusRing, i === modeIndex ? 'bg-[#5a23fc] text-white' : 'text-white/70 hover:text-white')}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="da-mono text-[13px] text-[#c3b6fe]">{KICKOFF.label}</p>
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${modeIndex}`} className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <ol className="p-4 sm:p-6 lg:p-8">
          {mode.steps.map((item, i) => {
            const active = i === step;
            return (
              <li key={item.title} aria-current={active ? 'step' : undefined} className="relative lg:pb-7 lg:last:pb-0">
                {i < last ? <span aria-hidden className={cn('absolute top-[52px] -bottom-3 left-[27px] w-px sm:left-[31px]', i < step ? 'bg-[#9a88fc]' : 'bg-[#9a88fc]/20')} /> : null}
                <button
                  type="button"
                  onClick={() => go(i)}
                  className={cn('grid w-full grid-cols-[32px_minmax(0,1fr)] gap-4 rounded-2xl p-3 text-left transition-colors sm:p-4', focusRing, active ? 'bg-[#211c33]' : 'hover:bg-[#1a1725]')}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'relative z-[1] flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                      active ? 'bg-white text-[#2a0f8a]' : i < step ? 'bg-[#5a23fc] text-white' : 'bg-[#272236] text-white/80',
                    )}
                  >
                    {i < step ? <Check className="size-4" /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-[17px] font-medium text-white">{item.title}</span>
                      <span className="text-sm text-[#c3b6fe]">Owner: {item.owner}</span>
                    </span>
                    <span className={cn('mt-1 block text-[15px] leading-relaxed', active ? 'text-white/90' : 'text-white/65')}>{item.body}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-col border-t border-[#9a88fc]/15 bg-[#0f0d16] p-5 sm:p-6 lg:border-t-0 lg:border-l lg:p-8">
          <h3 className="da-display text-xl font-medium text-white">Kitchen renovation</h3>
          <p className="mt-1 text-sm text-white/65">The project record after step {step + 1}</p>
          <dl className="mt-5">
            <div className="flex items-center justify-between gap-4 border-t border-[#9a88fc]/12 py-3.5">
              <dt className="text-sm text-white/65">Plans</dt>
              <dd className="flex items-center gap-2 text-[15px] font-medium text-[#a7f3d0]">
                <FileImage className="size-4" aria-hidden />
                Attached
              </dd>
            </div>
            <Field name="Start date" value={current.record.startDate[0]} state={current.record.startDate[1]} />
            <Field name="Project details" value={current.record.project[0]} state={current.record.project[1]} />
            <Field name="Kickoff" value={current.record.kickoff[0]} state={current.record.kickoff[1]} />
          </dl>
          <div
            className={cn(
              'mt-4 flex min-h-[6.5rem] flex-col justify-center gap-1 rounded-xl lg:min-h-[4.75rem] border p-4 text-[15px] leading-snug transition-colors',
              done ? (mode.key === 'system' ? 'border-[#52d6a4]/35 bg-[#52d6a4]/10 text-[#d3fbe9]' : 'border-[#f0b45c]/35 bg-[#f0b45c]/10 text-[#fde6c4]') : 'border-[#9a88fc]/12 text-white/65',
            )}
          >
            {done ? (
              <p>{mode.end}</p>
            ) : (
              <>
                <p>{`Step ${step + 1} of ${mode.steps.length} · Owner: ${current.owner}`}</p>
                <p className="text-white/90 lg:hidden">{current.body}</p>
              </>
            )}
          </div>
          <p role="status" className="sr-only">
            {`${mode.label}, step ${step + 1} of ${mode.steps.length}: ${current.body}${done ? ` ${mode.end}` : ''}`}
          </p>
          <div role="group" aria-label="Walkthrough controls" className="mt-5 grid grid-cols-3 gap-2 lg:mt-auto lg:pt-5">
            <button type="button" className={control} onClick={() => go(step - 1)} disabled={step === 0}>
              <ArrowLeft className="size-4" aria-hidden /> Back
            </button>
            <button type="button" className={cn(control, !done && 'border-transparent bg-[#5a23fc] hover:border-white/40')} onClick={() => go(step + 1)} disabled={done}>
              Next <ArrowRight className="size-4" aria-hidden />
            </button>
            <button type="button" className={control} onClick={() => go(0)} disabled={step === 0}>
              <RotateCcw className="size-4" aria-hidden /> Replay
            </button>
          </div>
        </div>
      </div>
      <EdgeRing />
    </div>
  );
}

/** Both versions as plain text, for anyone who would rather read than step through. Works without JavaScript. */
export function KickoffText() {
  return (
    <details className="group mt-5 rounded-xl">
      <summary className={cn('inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-[15px] text-[#c3b6fe] underline decoration-[#9a88fc]/50 underline-offset-4 hover:text-white [&::-webkit-details-marker]:hidden', focusRing)}>
        Read both versions as text
      </summary>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        {KICKOFF.modes.map((mode) => (
          <div key={mode.key}>
            <h3 className="text-lg font-medium text-white">{mode.label}</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-[#b9b3d2] marker:text-[#9a88fc]">
              {mode.steps.map((step) => (
                <li key={step.title}>
                  {step.body} <span className="text-white">Owner: {step.owner}.</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[15px] leading-relaxed text-white/90">{mode.end}</p>
          </div>
        ))}
      </div>
    </details>
  );
}
