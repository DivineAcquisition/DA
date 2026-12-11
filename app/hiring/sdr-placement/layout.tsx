import type { Metadata } from 'next';
import { SDR_PLACEMENT_DESCRIPTION } from '@/lib/careers/legacy';

/*
 * The Sales Operator placement program, listed on the careers homepage beside
 * the three positions.
 */

export const metadata: Metadata = {
  title: "SDR Placement Role - We're Hiring Operators, Not Virtual Assistants",
  description: SDR_PLACEMENT_DESCRIPTION,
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
