import { Geist_Mono } from 'next/font/google';

/**
 * The one typeface of the company and careers sites (.da-type in
 * app/site/site.css). The campaign pages keep their own pairing.
 */
export const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});
