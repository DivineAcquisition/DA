'use client';

import { AlertCircle } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * A single choice as radio cards. Native radios (visually hidden) inside a
 * fieldset, so arrow keys, Tab and screen readers work as they do for any
 * radio group.
 */
export function ChoiceCards({
  id,
  legend,
  options,
  value,
  onChange,
  error,
  columns = 'one',
}: {
  id: string;
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Layout on wider screens; phones get a compact grid that suits short labels. */
  columns?: 'one' | 'two' | 'sizes';
}) {
  const selectedIndex = options.indexOf(value);
  return (
    <fieldset
      data-field={id}
      role="radiogroup"
      aria-labelledby={`${id}-legend`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend id={`${id}-legend`} className="text-sm leading-snug font-medium text-white/90">{legend}</legend>
      <div
        className={cn(
          'mt-3 grid gap-2',
          columns === 'sizes' ? 'grid-cols-3 sm:grid-cols-5' : columns === 'two' ? 'grid-cols-1 min-[420px]:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2',
        )}
      >
        {options.map((option, index) => {
          const checked = value === option;
          const focusTarget = selectedIndex === -1 ? index === 0 : checked;
          return (
            <label
              key={option}
              className={cn(
                'relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm leading-snug transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#9a88fc]',
                columns === 'sizes' && 'justify-center px-2 text-center',
                checked
                  ? 'border-[#b59aff]/70 bg-[#221c36] text-white'
                  : error
                    ? 'border-[#f87171]/45 bg-[#0f0d17] text-white/75'
                    : 'border-[#9a88fc]/20 bg-[#0f0d17] text-white/75 hover:border-[#9a88fc]/45',
              )}
            >
              <input
                type="radio"
                name={id}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="sr-only"
                {...(focusTarget ? { 'data-focus-target': true } : {})}
              />
              {columns === 'sizes' ? null : (
                <span
                  aria-hidden
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded-full border',
                    checked ? 'border-[#c3b6fe] bg-[#5a23fc]' : 'border-[#9a88fc]/40',
                  )}
                >
                  {checked ? <span className="size-1.5 rounded-full bg-white" /> : null}
                </span>
              )}
              <span className={cn(columns === 'sizes' && 'da-mono text-[13px]')}>{option}</span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-[13px] text-[#fca5a5]">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
