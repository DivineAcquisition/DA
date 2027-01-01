import { cn } from '@/lib/utils';

/** Class strings for the careers forms and their buttons. Links that look like buttons use the site's ButtonLink. */

const btn =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border text-[length:15px] font-medium tracking-tight transition-[background-image,box-shadow,transform,background-color] outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0a11] disabled:pointer-events-none disabled:opacity-60';
/** The company site's primary: deep violet with a lavender edge and a violet lift. */
export const btnPrimary = cn(
  btn,
  'h-12 px-5 border-[#7446ff]/70 bg-gradient-to-b from-[#7446ff] via-[#5a23fc] to-[#4b16e3] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_34px_-12px_rgba(90,35,252,0.9)] hover:brightness-110 active:translate-y-px',
);
