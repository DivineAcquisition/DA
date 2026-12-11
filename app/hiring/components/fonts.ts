import { Geist_Mono } from 'next/font/google';

/** Geist Mono for technical labels, as on the company site (app/site/layout.tsx). */
export const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});
