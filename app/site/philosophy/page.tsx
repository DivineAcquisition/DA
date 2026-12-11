import type { Metadata } from 'next';

import { PHILOSOPHY_PATH, SITE } from '@/lib/site/content';
import { PHILOSOPHY_SECTION } from '@/lib/site/corporate';

import { PhilosophyFull, SitePage } from '../components/sections';

export const metadata: Metadata = {
  title: { absolute: 'Our Philosophy | Divine Acquisition™' },
  description: `${PHILOSOPHY_SECTION.headline} ${PHILOSOPHY_SECTION.lead}`,
  alternates: { canonical: `${SITE.origin}${PHILOSOPHY_PATH}` },
};

/** The philosophy in full: the central belief, the statement, and the four principles. */
export default function PhilosophyPage() {
  return (
    <SitePage>
      <PhilosophyFull standalone />
    </SitePage>
  );
}
