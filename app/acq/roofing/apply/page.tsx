import type { Metadata } from 'next';

import { shell } from '@/app/site/components/primitives';
import { ROOFING } from '@/lib/acq/niche-content';
import { nicheTrackingFromSearch } from '@/lib/acq/niche-tracking';
import { ROOFING_FORM } from '@/lib/acq/roofing-form';

import { RoofingBackdrop, RoofingFooter, RoofingFormHeader, roofingPaths } from '../chrome';
import { RoofingApplyForm } from './RoofingApplyForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: ROOFING.apply.meta.title },
  description: ROOFING.apply.meta.description,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: 'https://acq.divineacquisition.io/roofing/apply' },
};

export default async function RoofingApplyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const content = ROOFING;
  const tracking = nicheTrackingFromSearch(await searchParams);
  const { landing } = await roofingPaths(tracking);

  return (
    <>
      <div className="relative min-h-screen overflow-hidden">
        <RoofingBackdrop />
        <RoofingFormHeader home={landing} back={content.apply.back} />
        <main className={`${shell} relative pt-1 pb-24 sm:pt-10`}>
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 text-center sm:mb-10">
              <p className="text-[15px] text-[#c3b6fe]">{ROOFING_FORM.offer}</p>
              <h1 className="da-display da-gradient-text mt-2 text-[2.1rem] leading-[1.08] font-semibold text-balance sm:text-5xl">{ROOFING_FORM.title}</h1>
              <p className="mt-3 text-base text-white/80 sm:mt-4 sm:text-lg">{ROOFING_FORM.lead}</p>
            </div>
            <RoofingApplyForm tracking={tracking} />
          </div>
        </main>
      </div>
      <RoofingFooter links={[{ href: landing, label: content.apply.back }]} />
    </>
  );
}
