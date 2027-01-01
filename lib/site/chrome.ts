/**
 * What every page of the company site shares: the call to action, the header
 * links, the footer links and the closing invitation. Keep these short. A page
 * that is not in the header or footer is reached from the page it belongs to.
 */

import type { Metadata } from 'next';

import { CAREERS_URL, FOUNDER_PATH, PHILOSOPHY_PATH, SITE } from './content';
import { ABOUT_PATH, APPLICATIONS_PATH, APPROACH_PATH, CAPABILITIES_PATH, DISCUSS_PATH, INSIGHTS_PATH } from './corporate';

/**
 * The one primary action. /discuss is a two-step application, and a calendar
 * is offered only after it, so the label asks to request a call, not to book one.
 */
export const SITE_CTA = {
  label: 'Request a Discovery Call',
  href: DISCUSS_PATH,
  note: 'Starts with a short application. We review it and follow up with the next step.',
} as const;

/** The first three are homepage sections; other pages link back to them. */
export const SITE_NAV = [
  { label: 'Solutions', href: '#solutions', section: 'solutions' },
  { label: 'Industries', href: '#industries', section: 'industries' },
  { label: 'Our Process', href: '#process', section: 'process' },
  { label: 'About', href: ABOUT_PATH },
] as const;

export const SITE_FOOTER = [
  { label: 'About', href: ABOUT_PATH },
  { label: 'Founder', href: FOUNDER_PATH },
  { label: 'Philosophy', href: PHILOSOPHY_PATH },
  { label: 'Approach', href: APPROACH_PATH },
  { label: 'Capabilities', href: CAPABILITIES_PATH },
  { label: 'Applications', href: APPLICATIONS_PATH },
  { label: 'Insights', href: INSIGHTS_PATH },
  { label: 'Careers', href: CAREERS_URL },
] as const;

export const INVITATION = {
  id: 'engage',
  headline: 'What’s one process you’d like to improve?',
  body: 'Bring a recent example to the call. We’ll walk through how your team handles it today and identify where AI could help, what it would take and how to measure the result.',
} as const;

export const SHARE_IMAGE = {
  url: '/site/og-home.jpg',
  width: 1200,
  height: 630,
  alt: 'Divine Acquisition™: Custom AI Systems for Customer Acquisition & Business Operations',
} as const;

/** Title, description, canonical address and share card for one page. A page's own Open Graph block replaces the layout's whole, so it has to be complete. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const url = `${SITE.origin}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, siteName: SITE.legalName, title, description, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, creator: '@maliksannie', images: [SHARE_IMAGE.url] },
  };
}
