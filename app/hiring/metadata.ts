import type { Metadata } from 'next';
import { CAREERS_ORIGIN } from '@/lib/careers/content';

/** The careers homepage's metadata, shared by / on the careers host and /hiring. */
export const CAREERS_DESCRIPTION =
  'Careers at Divine Acquisition, a custom AI engineering and implementation firm. We seek thinkers who build: AI Solutions Consultant, Applied AI Engineer and Full-Stack Software Engineer. Remote.';

export function careersHomeMetadata(path: '/' | '/hiring'): Metadata {
  const url = `${CAREERS_ORIGIN}${path === '/' ? '/' : '/hiring'}`;
  return {
    title: { absolute: 'Careers · Divine Acquisition', template: '%s · Divine Acquisition Careers' },
    description: CAREERS_DESCRIPTION,
    alternates: { canonical: `${CAREERS_ORIGIN}/` },
    openGraph: {
      title: 'The pursuit of intelligence requires exceptional minds.',
      description: CAREERS_DESCRIPTION,
      url,
      siteName: 'Divine Acquisition Careers',
      type: 'website',
      images: [{ url: '/careers/og.png', width: 1200, height: 630, alt: 'Divine Acquisition Careers: the pursuit of intelligence requires exceptional minds.' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Careers · Divine Acquisition',
      description: CAREERS_DESCRIPTION,
      images: ['/careers/og.png'],
    },
  };
}
