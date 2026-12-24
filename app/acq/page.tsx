import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';

import { LandingPage } from '@/app/acq/components/landing/landing-page';
import { interDisplay } from '@/app/fonts/inter-display';
import { assessmentCalendarUrl } from '@/lib/acq/assessment-calendar';
import { LANDING_META } from '@/lib/acq/landing-content';
import { AI_ENGINEERING_ACQ_URL } from '@/lib/site/ai-engineering';
import '@/app/site/site.css';
import '@/app/acq/components/landing/landing.css';

/*
 * acq.divineacquisition.io: the discovery call landing page, in the company
 * site's design. The longer Custom AI Engineering page stays at
 * divineacquisition.io/ai-engineering; docs/acq-pages.md lists every acq page.
 */

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { absolute: LANDING_META.title },
  description: LANDING_META.description,
  alternates: { canonical: AI_ENGINEERING_ACQ_URL },
  openGraph: {
    type: 'website',
    url: AI_ENGINEERING_ACQ_URL,
    siteName: 'Divine Acquisition',
    title: LANDING_META.title,
    description: LANDING_META.description,
    images: [{ url: LANDING_META.ogImage, width: 1200, height: 630, alt: LANDING_META.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: LANDING_META.title,
    description: LANDING_META.description,
    images: [LANDING_META.ogImage],
  },
};

export default function AcqHomePage() {
  return (
    <div className={`${interDisplay.variable} ${geistMono.variable} da-site min-h-screen antialiased`}>
      <LandingPage calendarUrl={assessmentCalendarUrl()} canonical={AI_ENGINEERING_ACQ_URL} />
    </div>
  );
}
