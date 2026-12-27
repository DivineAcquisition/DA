import { Geist_Mono } from 'next/font/google';

import { interDisplay } from '@/app/fonts/inter-display';
import { shell } from '@/app/site/components/primitives';
import { LEGAL_PRIVACY_URL, LEGAL_TERMS_URL } from '@/lib/acq/copy';
import '@/app/site/site.css';

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
const HOME = 'https://acq.divineacquisition.io/';

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${interDisplay.variable} ${geistMono.variable} da-site relative flex min-h-screen flex-col overflow-x-clip antialiased`}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="da-grid absolute inset-x-0 top-0 h-[900px]" />
        <div className="absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(50%_55%_at_50%_0%,rgba(90,35,252,0.42)_0%,rgba(90,35,252,0.1)_55%,transparent_85%)]" />
      </div>
      <header className="relative">
        <div className={`${shell} flex h-16 items-center sm:h-20`}>
          <a href={HOME} aria-label="Divine Acquisition" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9a88fc]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/brand/da-wordmark.png" alt="" width={900} height={138} className="h-[22px] w-auto sm:h-6" />
          </a>
        </div>
      </header>
      <main className="relative flex-1">{children}</main>
      <footer className="relative mt-20 border-t border-[#9a88fc]/15 bg-[#09080e]">
        <div className={`${shell} flex flex-col gap-4 py-8 text-sm text-[#b8b1d0] sm:flex-row sm:items-center sm:justify-between`}>
          <p>© {new Date().getFullYear()} Divine Acquisition LLC. All rights reserved.</p>
          <div className="flex gap-6">
            <a href={LEGAL_PRIVACY_URL} className="hover:text-white">Privacy Policy</a>
            <a href={LEGAL_TERMS_URL} className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
