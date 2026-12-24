'use client';

import { Tabs } from '@base-ui/react/tabs';
import type { ComponentType } from 'react';

import { LANDING_CAPABILITIES, type CapabilityId } from '@/lib/acq/landing-content';

import { AcquisitionDemo, ConversionDemo, OperationsDemo, RetentionDemo } from './capability-demos';

const DEMOS: Record<CapabilityId, ComponentType> = {
  acquisition: AcquisitionDemo,
  conversion: ConversionDemo,
  retention: RetentionDemo,
  operations: OperationsDemo,
};

/** Four tabs beside their demonstration. A demonstration replays when its tab is opened. */
export function CapabilityTabs() {
  return (
    <Tabs.Root defaultValue="conversion" orientation="vertical" className="grid gap-5 lg:grid-cols-[22rem_1fr] lg:gap-10">
      <Tabs.List className="grid grid-cols-2 gap-2 lg:flex lg:flex-col lg:justify-center lg:gap-3" activateOnFocus>
        {LANDING_CAPABILITIES.items.map((item) => (
          <Tabs.Tab
            key={item.id}
            value={item.id}
            className="group cursor-pointer rounded-2xl px-4 py-3.5 text-left transition-[background-color,box-shadow] duration-300 outline-none hover:bg-[#1a1726] focus-visible:ring-2 focus-visible:ring-[#9a88fc] data-[active]:bg-[#211a3d] data-[active]:shadow-[inset_0_0_0_1.5px_rgba(138,108,255,0.7)] lg:px-6 lg:py-5"
          >
            <span className="da-display block text-[17px] font-semibold text-[#c9c3de] transition-colors group-data-[active]:text-white lg:text-2xl">{item.name}</span>
            <span className="mt-1.5 hidden text-[15px] leading-relaxed text-[#aaa4c4] transition-colors group-data-[active]:text-[#d6d0ea] lg:block">{item.body}</span>
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {LANDING_CAPABILITIES.items.map((item) => {
        const Demo = DEMOS[item.id];
        return (
          <Tabs.Panel key={item.id} value={item.id} className="min-w-0 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
            <p className="mb-5 text-base leading-relaxed text-[#c9c3de] lg:hidden">{item.body}</p>
            <Demo />
          </Tabs.Panel>
        );
      })}
    </Tabs.Root>
  );
}
