'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ARCHITECTURE, type RoleSlug } from '@/lib/careers/architecture';

type RoleChip = { slug: string; number: string; title: string };

const ROLE_HUE: Record<RoleSlug, { dot: string; text: string; ring: string; fill: string }> = {
  'ai-solutions-consultant': { dot: 'bg-[#ece7ff]', text: 'text-[#f3f0ff]', ring: 'border-[#ece7ff]/45', fill: 'bg-[#ece7ff]/10' },
  'applied-ai-engineer': { dot: 'bg-[#9a88fc]', text: 'text-[#c3b6fe]', ring: 'border-[#9a88fc]/60', fill: 'bg-[#9a88fc]/12' },
  'full-stack-engineer': { dot: 'bg-[#7446ff]', text: 'text-[#b59aff]', ring: 'border-[#7446ff]/70', fill: 'bg-[#5a23fc]/15' },
};

const isRoleSlug = (slug: string): slug is RoleSlug => slug in ROLE_HUE;

function prefersStill() {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.getAttribute('data-calm') === 'true';
}

/**
 * The organisational architecture: six stages from commercial discovery to
 * implementation, and which of the three positions leads or supports each.
 * Choose a stage to read every role's part in it, or a role to see where it
 * works. It steps through the stages on its own until someone interacts, and
 * holds still under reduced motion.
 */
export function OrganizationArchitecture({ roles: chips }: { roles: RoleChip[] }) {
  const roles = chips.filter((role): role is RoleChip & { slug: RoleSlug } => isRoleSlug(role.slug));
  const [active, setActive] = useState(0);
  const [focusRole, setFocusRole] = useState<RoleSlug | null>(null);
  const [touched, setTouched] = useState(false);
  const [paused, setPaused] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const base = useId();
  const stage = ARCHITECTURE[active];
  const byRole = new Map(roles.map((role) => [role.slug, role]));

  useEffect(() => {
    if (touched || paused || prefersStill()) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % ARCHITECTURE.length), 4200);
    return () => window.clearInterval(timer);
  }, [touched, paused]);

  const choose = (index: number, focus = false) => {
    setTouched(true);
    setActive(index);
    if (focus) tabs.current[index]?.focus();
  };

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = ARCHITECTURE.length - 1;
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? (index + 1) % ARCHITECTURE.length
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? (index - 1 + ARCHITECTURE.length) % ARCHITECTURE.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
  };

  const involves = (index: number, role: RoleSlug | null) => !role || ARCHITECTURE[index].duties.some((duty) => duty.role === role);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      {/* Role lens */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show where a position works">
        <span className="c-mono mr-1 text-[11px] uppercase tracking-[0.18em] text-c-muted">View by role</span>
        <button
          type="button"
          aria-pressed={focusRole === null}
          onClick={() => {
            setTouched(true);
            setFocusRole(null);
          }}
          className={cn(
            'rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe]',
            focusRole === null ? 'border-c-tint-line bg-c-tint text-c-ink' : 'border-c-line bg-c-card text-c-muted hover:text-c-ink',
          )}
        >
          All three
        </button>
        {roles.map((role) => {
          const on = focusRole === role.slug;
          const hue = ROLE_HUE[role.slug];
          return (
            <button
              key={role.slug}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setTouched(true);
                setFocusRole(on ? null : role.slug);
                if (!on && !involves(active, role.slug)) {
                  const first = ARCHITECTURE.findIndex((_, index) => involves(index, role.slug));
                  if (first >= 0) setActive(first);
                }
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe]',
                on ? cn(hue.ring, hue.fill, 'text-c-ink') : 'border-c-line bg-c-card text-c-muted hover:text-c-ink',
              )}
            >
              <span aria-hidden className={cn('size-2 rounded-full', hue.dot)} />
              <span className="c-mono text-[11px] text-c-muted">{role.number}</span>
              {role.title}
            </button>
          );
        })}
      </div>

      {/* The six stages */}
      <div className="relative mt-8">
        <svg aria-hidden className="pointer-events-none absolute inset-x-[8%] top-[34px] hidden h-px w-[84%] overflow-visible lg:block" preserveAspectRatio="none" viewBox="0 0 100 1">
          <line x1="0" y1="0.5" x2="100" y2="0.5" stroke="rgba(154,136,252,0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <line
            x1="0"
            y1="0.5"
            x2={(active / (ARCHITECTURE.length - 1)) * 100}
            y2="0.5"
            stroke="#9a88fc"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            className="c-flow transition-all duration-700 motion-reduce:transition-none"
          />
        </svg>

        <div role="tablist" aria-label="Stages of an engagement" aria-orientation="horizontal" className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {ARCHITECTURE.map((item, index) => {
            const selected = index === active;
            const dim = !involves(index, focusRole);
            return (
              <button
                key={item.key}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${item.key}`}
                aria-selected={selected}
                aria-controls={`${base}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(index)}
                onKeyDown={(event) => onKey(event, index)}
                className={cn(
                  'group relative flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-[border-color,background-color,box-shadow,opacity] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe] lg:items-center lg:text-center',
                  selected
                    ? 'border-[#9a88fc]/60 bg-c-elevated shadow-[0_0_48px_-18px_rgba(90,35,252,0.9)]'
                    : 'border-c-line bg-c-card hover:border-c-tint-line',
                  dim && !selected && 'opacity-40',
                )}
              >
                <span
                  className={cn(
                    'c-mono flex size-9 items-center justify-center rounded-full border text-[11px] transition-colors',
                    selected ? 'border-[#9a88fc] bg-[#5a23fc] text-white' : 'border-c-tint-line bg-c-page text-c-violet',
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-[14px] font-medium leading-snug tracking-tight text-c-ink">{item.label}</span>
                <span className="flex items-center gap-1.5" aria-hidden>
                  {item.duties.map((duty) => (
                    <span
                      key={duty.role}
                      className={cn('size-2 rounded-full', duty.lead ? ROLE_HUE[duty.role].dot : cn('border bg-transparent', ROLE_HUE[duty.role].ring))}
                    />
                  ))}
                </span>
                <span className="sr-only">
                  {item.duties.map((duty) => `${byRole.get(duty.role)?.title ?? duty.role} ${duty.lead ? 'leads' : 'supports'}`).join('; ')}
                </span>
              </button>
            );
          })}
        </div>

        {/* The selected stage */}
        <div
          role="tabpanel"
          id={`${base}-panel`}
          aria-labelledby={`${base}-tab-${stage.key}`}
          aria-live={touched ? 'polite' : 'off'}
          className="relative mt-4 grid gap-4 rounded-2xl border border-c-line bg-c-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8"
        >
          <div className="min-w-0">
            <p className="c-mono text-[11px] uppercase tracking-[0.2em] text-c-violet">
              Stage {String(active + 1).padStart(2, '0')} of {String(ARCHITECTURE.length).padStart(2, '0')}
            </p>
            <h3 className="mt-2 text-2xl font-medium tracking-tight text-c-ink">{stage.label}</h3>
            <p className="mt-2 text-[15px] italic leading-relaxed text-c-muted">{stage.question}</p>
            <ul className="mt-6 grid gap-3">
              {stage.duties.map((duty) => {
                const role = byRole.get(duty.role);
                const hue = ROLE_HUE[duty.role];
                const faded = focusRole !== null && focusRole !== duty.role;
                return (
                  <li
                    key={duty.role}
                    className={cn('rounded-xl border bg-c-soft p-4 transition-opacity', faded ? 'border-c-line opacity-45' : cn(hue.ring))}
                  >
                    <p className="flex flex-wrap items-center gap-2 text-[13px]">
                      <span aria-hidden className={cn('size-2 rounded-full', hue.dot)} />
                      <span className="c-mono text-[11px] text-c-muted">{role?.number}</span>
                      <span className={cn('font-medium', hue.text)}>{role?.title ?? duty.role}</span>
                      <span className="c-mono rounded-full border border-c-line px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-c-muted">
                        {duty.lead ? 'Leads' : 'Supports'}
                      </span>
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-c-ink/90">{duty.duty}</p>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-c-tint-line bg-[radial-gradient(120%_80%_at_50%_0%,rgba(90,35,252,0.16),transparent_70%)] p-5">
            <div>
              <p className="c-mono text-[11px] uppercase tracking-[0.2em] text-c-violet">Hands forward</p>
              <p className="mt-3 text-[15px] leading-relaxed text-c-ink">{stage.output}</p>
            </div>
            {active < ARCHITECTURE.length - 1 ? (
              <button
                type="button"
                onClick={() => choose(active + 1)}
                className="inline-flex items-center gap-2 self-start rounded-md text-sm font-medium text-c-violet outline-none hover:text-c-ink focus-visible:ring-2 focus-visible:ring-[#c3b6fe]"
              >
                Next: {ARCHITECTURE[active + 1].label}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => choose(0)}
                className="inline-flex items-center gap-2 self-start rounded-md text-sm font-medium text-c-violet outline-none hover:text-c-ink focus-visible:ring-2 focus-visible:ring-[#c3b6fe]"
              >
                Back to the beginning
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="c-mono mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-c-muted">
        <span className="rounded border border-c-line px-1.5 py-0.5 text-c-violet">Illustration</span>
        An organizational and engineering model of how the three positions collaborate. It does not show live client activity.
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-4 text-[12px] text-c-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-c-violet" /> Leads
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full border border-c-violet" /> Supports
        </span>
      </p>
    </div>
  );
}
