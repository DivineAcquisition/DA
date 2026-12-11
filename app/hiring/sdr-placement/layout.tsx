import type { Metadata } from 'next';
import { SDR_PLACEMENT_DESCRIPTION } from '@/lib/careers/legacy';

/*
 * The Sales Operator placement program. It is not part of the careers site's
 * published positions, so it is kept out of search results; the page stays
 * live for the program's existing links and applicants.
 */

export const metadata: Metadata = {
  title: "SDR Placement Role - We're Hiring Operators, Not Virtual Assistants",
  description: SDR_PLACEMENT_DESCRIPTION,
  robots: { index: false, follow: false },
  alternates: {
    canonical: 'https://hiring.divineacquisition.io/hiring/sdr-placement',
  },
  openGraph: {
    title: "We're Hiring Operators. Not Virtual Assistants.",
    description: SDR_PLACEMENT_DESCRIPTION,
    url: 'https://hiring.divineacquisition.io/hiring/sdr-placement',
    type: 'website',
    images: [
      {
        url: '/icon-512.png',
        width: 512,
        height: 512,
        alt: 'DivineAcquisition SDR Placement Role',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "We're Hiring Operators. Not Virtual Assistants.",
    description: SDR_PLACEMENT_DESCRIPTION,
  },
};

export default function SdrPlacementLayout({ children }: { children: React.ReactNode }) {
  return children;
}
