import { cn } from '@/lib/utils';

/** Class tokens for the careers site. Plain strings, safe to import anywhere. */

export const gutter = 'px-5 sm:px-6 lg:px-8';
export const shell = 'mx-auto max-w-6xl';

export const displayTitle =
  'font-careers text-[2.6rem] font-medium leading-[1.04] tracking-[-0.035em] text-c-ink sm:text-6xl md:text-[4.25rem] md:leading-[1.02]';
export const heroTitle =
  'font-careers text-[2.25rem] font-medium leading-[1.08] tracking-[-0.03em] text-c-ink sm:text-5xl md:text-[3.25rem] md:leading-[1.05]';
export const sectionTitle =
  'font-careers max-w-3xl text-[1.85rem] font-medium leading-[1.1] tracking-[-0.03em] text-c-ink sm:text-[2.6rem] sm:leading-[1.08]';
export const subhead = 'text-[length:15px] leading-relaxed text-c-muted sm:text-lg';
export const lead = 'max-w-2xl text-[length:15px] leading-relaxed text-c-muted sm:text-base';
export const body = 'text-sm leading-relaxed text-c-muted sm:text-[length:15px]';
export const eyebrow = 'c-mono text-[11px] font-medium uppercase tracking-[0.2em] text-c-violet';
export const mono = 'c-mono';

/** Solid surfaces: a hairline and a soft lift keep them off the page. */
export const panel = 'rounded-xl border border-c-line bg-c-card shadow-[0_16px_40px_-24px_rgba(0,0,0,0.7)]';
export const inset = 'rounded-lg border border-c-line bg-c-soft';

const btn =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] border text-[length:15px] font-medium tracking-tight transition-[background-image,box-shadow,transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a11] disabled:pointer-events-none disabled:opacity-60';
/** The company site's primary: deep violet with a lavender edge and a violet lift. */
export const btnPrimary = cn(
  btn,
  'h-12 px-5 border-[#7446ff]/70 bg-gradient-to-b from-[#7446ff] via-[#5a23fc] to-[#4b16e3] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_34px_-12px_rgba(90,35,252,0.9)] hover:brightness-110 active:translate-y-px',
);
export const btnSecondary = cn(btn, 'h-12 px-5 border-c-tint-line bg-c-card text-c-ink hover:bg-c-soft');
export const btnSm = '!h-10 !px-4 !text-sm';

