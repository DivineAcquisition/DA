import type { Metadata } from 'next';

import { homeHref } from '../components/form-shell';
import { AiEngineeringView } from '../components/ai-engineering/page-view';
import { AI_ENGINEERING_URL, AI_HERO, AI_META } from '@/lib/site/ai-engineering';
import { aiProjectCalendarUrl } from '@/lib/site/inquiry';

export const metadata: Metadata = {
  title: { absolute: AI_META.title },
  description: AI_META.description,
  alternates: { canonical: AI_ENGINEERING_URL },
  openGraph: {
    type: 'website',
    url: AI_ENGINEERING_URL,
    title: AI_META.title,
    description: AI_META.description,
    images: [{ url: '/site/og.png', width: 1200, height: 630, alt: AI_HERO.headline }],
  },
  twitter: { card: 'summary_large_image', title: AI_META.title, description: AI_META.description, images: ['/site/og.png'] },
};

/** divineacquisition.io/ai-engineering: the AI engineering offer on the company site. */
export default async function AiEngineeringPage() {
  return (
    <AiEngineeringView
      calendarUrl={aiProjectCalendarUrl()}
      videoUrl={process.env.AI_ENGINEERING_VSL_URL?.trim() || null}
      homeHref={await homeHref()}
      canonical={AI_ENGINEERING_URL}
    />
  );
}
