import type { Metadata } from 'next';

import { shell } from '@/app/site/components/primitives';
import { LANDING_META } from '@/lib/acq/landing-content';
import { planIndustry } from '@/lib/acq/plan';
import { PLAN_URL } from '@/lib/acq/plan-email';

import { PlanForm } from './plan-form';

const title = 'Build, Buy or Skip: Your Free AI Plan | Divine Acquisition';
const description = 'Answer eight quick questions and see where AI could pay off in your business, what to buy instead of building, and what to leave alone.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: PLAN_URL },
  openGraph: { type: 'website', url: PLAN_URL, siteName: 'Divine Acquisition', title, description, images: [{ url: LANDING_META.ogImage, width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image', title, description, images: [LANDING_META.ogImage] },
};

/** `?industry=roofing` opens the form with that industry already picked. */
export default async function PlanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { industry } = await searchParams;
  const preset = planIndustry(typeof industry === 'string' ? industry : undefined);
  return (
    <div className={`${shell} pt-4 sm:pt-8`}>
      <PlanForm preset={preset?.id} />
    </div>
  );
}
