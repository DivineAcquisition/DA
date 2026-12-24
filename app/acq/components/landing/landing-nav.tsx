'use client';

import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { LANDING_CTA, LANDING_NAV, LANDING_SCHEDULE_ANCHOR } from '@/lib/acq/landing-content';
import { cn } from '@/lib/utils';

const focus = 'outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]';

export function LandingNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto max-w-[1200px] rounded-2xl border border-[#9a88fc]/15 bg-[#12101a]/92 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between gap-3 pr-2 pl-4 sm:pl-5">
          <a href="#top" aria-label="Divine Acquisition, back to top" className={cn('flex shrink-0 items-center rounded-md', focus)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/brand/da-wordmark.png" alt="" width={900} height={138} className="h-5 w-auto sm:h-6" />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {LANDING_NAV.map((item) => (
              <a key={item.href} href={item.href} className={cn('rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/75 transition-colors hover:text-white', focus)}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <a
              href={LANDING_SCHEDULE_ANCHOR}
              aria-label={LANDING_CTA}
              data-cta="discovery_call"
              data-placement="nav"
              className={cn('da-btn-primary inline-flex h-10 items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap text-white', focus)}
            >
              <span className="relative z-[1]">Schedule a Call</span>
            </a>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="landing-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
              className={cn('flex size-11 items-center justify-center rounded-xl text-white/85 md:hidden', focus)}
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
        <nav id="landing-menu" aria-label="Menu" hidden={!open} className="border-t border-[#9a88fc]/12 p-2 md:hidden">
          {LANDING_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn('block rounded-xl px-3 py-3 text-[15px] font-medium text-white/85 hover:bg-[#9a88fc]/10', focus)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
