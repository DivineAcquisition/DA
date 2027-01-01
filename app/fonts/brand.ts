import { EB_Garamond, Geist_Mono } from 'next/font/google';

/** The two supporting faces of the company and careers sites, beside Inter Display. */

/** Short labels, step numbers, and pay and status details (.da-mono). */
export const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

/** Roman numerals and quotations (.da-serif), the same on every device. */
export const garamond = EB_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-garamond',
  display: 'swap',
});
