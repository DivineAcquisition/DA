'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Faq = { q: string; a: string };

/** Questions in one bordered card, one open at a time. */
export function FaqList({ items, defaultOpen = 0 }: { items: Faq[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const id = useId();
  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-c-line bg-c-card px-6 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.7)] sm:px-8">
      <ul className="divide-y divide-c-line">
        {items.map((item, index) => {
          const isOpen = open === index;
          const panelId = `${id}-panel-${index}`;
          return (
            <li key={item.q}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 rounded-md py-5 text-left text-base font-medium tracking-tight text-c-ink outline-none focus-visible:ring-2 focus-visible:ring-[#c3b6fe] sm:text-[17px]"
                >
                  {item.q}
                  <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-c-muted transition-transform motion-reduce:transition-none', isOpen && 'rotate-180')} />
                </button>
              </h3>
              <div id={panelId} hidden={!isOpen}>
                <p className="live-enter pb-5 text-[length:15px] leading-relaxed text-c-muted">{item.a}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
