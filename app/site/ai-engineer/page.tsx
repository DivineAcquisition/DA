import type { Metadata } from 'next';

import { FormShell } from '../components/form-shell';
import { Eyebrow } from '../components/primitives';
import { AiDiscoveryForm } from '../components/ai-engineer/application-form';
import { AI_ENGINEER_PATH } from '@/lib/site/ai-discovery';
import { SITE } from '@/lib/site/content';

const title = 'AI Solution Discovery | Divine Acquisition™';
const description =
  'Tell us what you want AI to do for your business. Answer a few questions and book a 30-minute discovery call. Custom AI apps, agentic systems and integrations are scoped after discovery.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE.origin}${AI_ENGINEER_PATH}` },
  // A campaign funnel kept for existing links: not part of the corporate site's index.
  robots: { index: false, follow: false },
  openGraph: {
    type: 'website',
    url: `${SITE.origin}${AI_ENGINEER_PATH}`,
    title,
    description,
    images: [{ url: '/site/og.png', width: 1200, height: 630, alt: 'Tell us what you want AI to do for your business.' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/site/og.png'] },
};

export default function AiEngineerPage() {
  return (
    <FormShell>
      <div className="mx-auto max-w-3xl">
        <Eyebrow>AI Solution Discovery</Eyebrow>
        <h1 className="da-display da-gradient-text mt-5 text-[2.1rem] leading-[1.05] font-semibold text-balance sm:text-5xl">
          Tell us what you want AI to do for your business.
        </h1>
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#aaa4c4] sm:text-lg">
          Answer a few quick questions and book a 30-minute discovery call. We’ll talk through your goals, what you have
          today, and whether a custom AI build is a fit.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/50">
          Custom AI apps, agentic systems and AI integrations. Projects are scoped after discovery.
        </p>
        <div className="mt-10">
          <AiDiscoveryForm />
        </div>
      </div>
    </FormShell>
  );
}
