import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';

import { AssessmentLanding } from '@/app/acq/components/AssessmentLanding';
import { interDisplay } from '@/app/fonts/inter-display';
import { assessmentCalendarUrl } from '@/lib/acq/assessment-calendar';
import { assessmentVslEmbedUrl } from '@/lib/acq/assessment-vsl';
import { ACQ_ASSESSMENT_META } from '@/lib/acq/assessment-landing';
import { AI_ENGINEERING_ACQ_URL } from '@/lib/site/ai-engineering';
import '@/app/site/site.css';

/*
 * acq.divineacquisition.io: the Acquisition Assessment landing. A short page
 * (hero with VSL, what we do, the live Assessment calendar, footer) in the company
 * site's design. The longer Custom AI Engineering page stays at
 * divineacquisition.io/ai-engineering; docs/acq-pages.md lists every acq page.
 */

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { absolute: ACQ_ASSESSMENT_META.title },
  description: ACQ_ASSESSMENT_META.description,
  alternates: { canonical: AI_ENGINEERING_ACQ_URL },
  openGraph: {
    type: 'website',
    url: AI_ENGINEERING_ACQ_URL,
    siteName: 'Divine Acquisition',
    title: ACQ_ASSESSMENT_META.title,
    description: ACQ_ASSESSMENT_META.description,
    images: [{ url: '/site/og.png', width: 1200, height: 630, alt: ACQ_ASSESSMENT_META.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: ACQ_ASSESSMENT_META.title,
    description: ACQ_ASSESSMENT_META.description,
    images: ['/site/og.png'],
  },
};

export default function AcqHomePage() {
  return (
    <div className={`${interDisplay.variable} ${geistMono.variable} da-site min-h-screen antialiased`}>
      <AssessmentLanding calendarUrl={assessmentCalendarUrl()} vslUrl={assessmentVslEmbedUrl()} canonical={AI_ENGINEERING_ACQ_URL} />
    </div>
  );
}
