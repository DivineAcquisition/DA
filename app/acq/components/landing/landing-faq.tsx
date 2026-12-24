'use client';

import { Accordion } from '@base-ui/react/accordion';
import { Plus } from 'lucide-react';

import { LANDING_FAQ } from '@/lib/acq/landing-content';

export function LandingFaq() {
  return (
    <Accordion.Root className="border-t border-[#9a88fc]/18">
      {LANDING_FAQ.items.map((item) => (
        <Accordion.Item key={item.q} value={item.q} className="border-b border-[#9a88fc]/18">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-6 rounded-lg py-5 text-left text-[17px] font-medium text-white outline-none hover:text-[#d9d0ff] focus-visible:ring-2 focus-visible:ring-[#9a88fc] sm:py-6 sm:text-lg">
              {item.q}
              <Plus className="size-5 shrink-0 text-[#9a88fc] transition-transform duration-300 group-data-[panel-open]:rotate-45" aria-hidden />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel
            keepMounted
            className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-ending-style:h-0 data-starting-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden"
          >
            <p className="max-w-[62ch] pb-6 text-base leading-relaxed text-[#c9c3de]">{item.a}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
