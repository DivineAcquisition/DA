import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';

import { AiEngineeringView } from '@/app/site/components/ai-engineering/page-view';
import { interDisplay } from '@/app/fonts/inter-display';
import { AI_ENGINEERING_ACQ_URL, AI_HERO, AI_META } from '@/lib/site/ai-engineering';
import { aiProjectCalendarUrl } from '@/lib/site/inquiry';
import '@/app/site/site.css';

/*
 * acq.divineacquisition.io: Custom AI Engineering & Implementation, in the
 * company site's design. The offers that used to live here moved to their own
 * paths; docs/acq-pages.md lists every one and what it was.
 */

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { absolute: AI_META.title },
  description: AI_META.description,
  alternates: { canonical: AI_ENGINEERING_ACQ_URL },
  openGraph: {
    type: 'website',
    url: AI_ENGINEERING_ACQ_URL,
    siteName: 'Divine Acquisition',
    title: AI_META.title,
    description: AI_META.description,
    images: [{ url: '/site/og.png', width: 1200, height: 630, alt: AI_HERO.headline }],
  },
  twitter: { card: 'summary_large_image', title: AI_META.title, description: AI_META.description, images: ['/site/og.png'] },
};

export default function AcqHomePage() {
  return (
    <div className={`${interDisplay.variable} ${geistMono.variable} da-site min-h-screen antialiased`}>
      <AiEngineeringView
        calendarUrl={aiProjectCalendarUrl()}
        videoUrl={process.env.AI_ENGINEERING_VSL_URL?.trim() || null}
        homeHref="/"
        canonical={AI_ENGINEERING_ACQ_URL}
      />
    </div>
  );
}
